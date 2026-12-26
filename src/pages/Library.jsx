import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import TrackList from '../components/TrackList.jsx'
import Cover from '../components/Cover.jsx'
import { Heart, Plus } from '../components/Icons.jsx'
import { CollectionHeader, PlayActions } from './Collection.jsx'
import { plural, toTracks, totalDuration, trackCover } from '../data/api.js'
import { createMyPlaylist, useMyPlaylists } from '../data/myPlaylists.js'
import { useLibrary } from '../player/PlayerContext.jsx'

const TABS = { liked: "Sevimli qo'shiqlar", recent: 'Yaqinda tinglangan', playlists: 'Pleylistlarim' }

export default function LibraryPage() {
  const [params, setParams] = useSearchParams()
  const tab = TABS[params.get('tab')] ? params.get('tab') : 'liked'
  const { liked, recent } = useLibrary()
  const mine = useMyPlaylists()
  const navigate = useNavigate()
  const likedTracks = toTracks([...liked].reverse())
  const recentTracks = toTracks(recent)
  const list = tab === 'liked' ? likedTracks : recentTracks

  const newPlaylist = () => {
    const name = prompt('Yangi pleylist nomi', 'Mening pleylistim')
    if (name !== null) navigate(`/my/${createMyPlaylist(name).id}`)
  }

  return (
    <div className="page">
      <CollectionHeader
        art={{ h1: 268, h2: 300, h3: 230, pattern: 0 }}
        type="Kutubxonam"
        title={TABS[tab]}
        meta={tab === 'playlists' ? <span>{mine.length} ta pleylist</span> : list.length ? <><span>{plural(list.length, 'trek')}</span><span className="dot">{totalDuration(list)}</span></> : null}
      />
      <div className="chips">
        <button className={`chip${tab === 'liked' ? ' active' : ''}`} onClick={() => setParams({})}>Sevimlilar · {liked.size}</button>
        <button className={`chip${tab === 'recent' ? ' active' : ''}`} onClick={() => setParams({ tab: 'recent' })}>Yaqinda · {recent.length}</button>
        <button className={`chip${tab === 'playlists' ? ' active' : ''}`} onClick={() => setParams({ tab: 'playlists' })}>Pleylistlarim · {mine.length}</button>
      </div>

      {tab === 'playlists' ? (
        <div className="grid-cards">
          <button type="button" className="card my-new" onClick={newPlaylist}>
            <span className="my-new-art"><Plus /></span>
            <span className="card-title">Yangi pleylist</span>
          </button>
          {mine.map((p) => {
            const first = toTracks(p.trackIds)[0]
            return (
              <Link key={p.id} to={`/my/${p.id}`} className="card">
                <span className="card-art"><Cover art={first ? trackCover(first) : { h1: 280, h2: 320, h3: 220, pattern: 2 }} /></span>
                <span className="card-title">{p.title}</span>
                <span className="card-sub">{p.trackIds.length} ta trek</span>
              </Link>
            )
          })}
        </div>
      ) : list.length ? (
        <>
          <PlayActions tracks={list} />
          <TrackList tracks={list} />
        </>
      ) : (
        <div className="empty">
          <Heart />
          <b>{tab === 'liked' ? "Hali sevimli qo'shiqlar yo'q" : "Hali hech narsa tinglamadingiz"}</b>
          <p>{tab === 'liked' ? "Qo'shiq yonidagi ♡ belgisini bosing — u shu yerda saqlanadi." : "Tinglagan qo'shiqlaringiz shu yerda paydo bo'ladi."}</p>
          <Link to="/music" className="btn btn-primary" style={{ marginTop: 8 }}>Musiqa topish</Link>
        </div>
      )}
    </div>
  )
}
