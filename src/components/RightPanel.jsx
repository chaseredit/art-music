import { Link } from 'react-router-dom'
import Cover, { initialsOf } from './Cover.jsx'
import { ArtistLinks, LikeButton } from './TrackList.jsx'
import { Check } from './Icons.jsx'
import { artistTrackCount, fmtNum, fmtShort, fmtTime, getAlbum, getTrack, STATS, topArtists, trackArtists, trackCover } from '../data/api.js'
import { MIN_LISTENERS, MIN_SUBS } from '../data/catalog.js'
import { usePlayer } from '../player/PlayerContext.jsx'

function Welcome() {
  return (
    <>
      <div className="welcome-card">
        <h3>Art Music — sizning musiqa maydoningiz</h3>
        <p>Leyblimiz qo'shiqlarini tinglang — qo'shiq tanlang va boshlang.</p>
        <ul className="check-list">
          <li><Check />{fmtNum(STATS.tracks)} qo'shiq</li>
          <li><Check />{STATS.artists} o'zbek ijodkori</li>
          <li><Check />{fmtNum(STATS.albums)} ta reliz</li>
          <li><Check />Sevimlilar va kutubxona</li>
        </ul>
      </div>
      <div>
        <div className="rp-title" style={{ marginBottom: 10 }}>Mashhur ijodkorlar <Link to="/artists"><small>Barchasi</small></Link></div>
        {topArtists(6).map((a) => (
          <Link key={a.id} to={`/artist/${a.id}`} className="queue-item">
            <Cover art={a.cover} round initials={initialsOf(a.name)} initialsSize="14px" />
            <div><b>{a.name}</b>{a.listeners >= MIN_LISTENERS ? <small>{fmtShort(a.listeners)} tinglovchi</small> : a.youtube >= MIN_SUBS ? <small>{fmtShort(a.youtube)} YouTube obunachi</small> : <small>{`${artistTrackCount(a.id)} ta qo'shiq`}</small>}</div>
          </Link>
        ))}
      </div>
    </>
  )
}

export default function RightPanel() {
  const { current: t, queue, index, playAt } = usePlayer()
  if (!t) {
    return <aside className="rpanel panel"><div className="rpanel-scroll scrollbar"><Welcome /></div></aside>
  }
  const art = trackCover(t)
  const album = getAlbum(t.albumId)
  const artist = trackArtists(t)[0]
  const upcoming = queue.slice(index + 1, index + 16)
  return (
    <aside className="rpanel panel">
      <div className="rpanel-scroll scrollbar">
        <div className="rp-title">Hozir ijroda <small>{album.title}</small></div>
        <div className="np-cover">
          {!art.src && <i className="np-glow" style={{ background: `hsl(${art.h1} 85% 55%)` }} />}
          <Cover art={art} />
        </div>
        <div className="np-meta">
          <div>
            <h3><Link to={`/album/${album.id}`}>{t.title}</Link></h3>
            <p><ArtistLinks track={t} /></p>
          </div>
          <LikeButton id={t.id} />
        </div>

        <Link to={`/artist/${artist.id}`} className="np-card">
          <div className="np-artist">
            <Cover art={artist.cover} round initials={initialsOf(artist.name)} initialsSize="17px" />
            <div><b>{artist.name}</b>{artist.listeners >= MIN_LISTENERS ? <small>{fmtShort(artist.listeners)} oylik tinglovchi</small> : artist.youtube >= MIN_SUBS ? <small>{fmtShort(artist.youtube)} YouTube obunachi</small> : <small>{`${artistTrackCount(artist.id)} ta qo'shiq`}</small>}</div>
          </div>
          <p style={{ fontSize: 13 }}>{artist.bio}</p>
        </Link>

        {t.lyrics && (
          <div className="np-card">
            <div className="rp-title">Qo'shiq matni{t.explicit && <small>18+</small>}</div>
            <p className="lyrics scrollbar">{t.lyrics}</p>
          </div>
        )}

        {upcoming.length > 0 && (
          <div>
            <div className="rp-title" style={{ marginBottom: 8 }}>Navbatda <small>{queue.length - index - 1} ta</small></div>
            {upcoming.map((id, i) => {
              const q = getTrack(id)
              return (
                <button key={id} className="queue-item" onClick={() => playAt(index + 1 + i)}>
                  <Cover art={trackCover(q)} />
                  <div><b>{q.title}</b><small>{trackArtists(q).map((a) => a.name).join(', ')}</small></div>
                  <em>{fmtTime(q.duration)}</em>
                </button>
              )
            })}
          </div>
        )}
      </div>
    </aside>
  )
}
