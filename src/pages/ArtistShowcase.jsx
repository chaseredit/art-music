import { useEffect, useRef, useState } from 'react'
import { ArtistCard, Section, VerifiedName } from '../components/Cards.jsx'
import { Instagram, Play, YouTube } from '../components/Icons.jsx'
import { ShareButton } from '../components/share.jsx'
import TrackList from '../components/TrackList.jsx'
import { artistTopTracks, fmtNum, fmtShort, fmtTime, getGenre, topArtists } from '../data/api.js'
import { MIN_LISTENERS, MIN_SUBS } from '../data/catalog.js'
import { usePlayer } from '../player/PlayerContext.jsx'
import '../styles/showcase.css'

const thumb = (id, size) => `https://i.ytimg.com/vi/${id}/${size}.jpg`

// Klipli ijodkor sahifasi (ma'lumoti: data/showcase.js)
export default function ArtistShowcase({ artist }) {
  const { playing, toggle } = usePlayer()
  const [n, setN] = useState(0)
  const [on, setOn] = useState(false)
  const stage = useRef(null)
  const { videos, art } = artist
  const v = videos[n]
  const tracks = artistTopTracks(artist.id, 20)

  // Sayt pleyeri va klip bir vaqtda chalinmasin
  useEffect(() => { if (playing) setOn(false) }, [playing])
  const play = (i) => {
    if (playing) toggle()
    setN(i)
    setOn(true)
    stage.current?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }

  return (
    <div className="page sc">
      <header className="sc-hero">
        <img className="sc-word" src={art.word} alt="" />
        <img className="sc-cut" src={art.cut} alt={artist.name} />
        <div className="sc-info">
          <h1><VerifiedName artist={artist} /></h1>
          <p>{artist.bio}</p>
          <div className="coll-meta">
            {artist.listeners >= MIN_LISTENERS && <span>{fmtNum(artist.listeners)} oylik tinglovchi</span>}
            {artist.youtube >= MIN_SUBS && <span className="dot">{fmtShort(artist.youtube)} YouTube obunachi</span>}
            <span className="dot">{getGenre(artist.genre).name}</span>
            <span className="dot">{`${videos.length} ta qo'shiq`}</span>
          </div>
          <div className="sc-acts">
            <button className="btn sc-btn" onClick={() => play(0)}><Play /> Tomosha qilish</button>
            <a className="social-btn" href={artist.links.youtube} target="_blank" rel="noreferrer" aria-label="YouTube" title="YouTube"><YouTube /></a>
            <a className="social-btn" href={artist.links.instagram} target="_blank" rel="noreferrer" aria-label="Instagram" title="Instagram"><Instagram /></a>
            <ShareButton title={artist.name} />
          </div>
        </div>
      </header>

      <section className="sc-stage" ref={stage}>
        <div className="sc-screen">
          {on ? (
            <iframe
              key={v.id} title={`${artist.name} — ${v.title}`}
              src={`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0&playsinline=1`}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"
            />
          ) : (
            <button onClick={() => play(n)} aria-label={`${v.title} — ijro etish`}>
              <img src={thumb(v.id, 'maxresdefault')} alt="" />
              <i><Play /></i>
            </button>
          )}
        </div>
      </section>

      <Section title="Kliplar">
        <div className="sc-grid">
          {videos.map((x, i) => (
            <button key={x.id} className={`sc-clip${on && i === n ? ' on' : ''}`} onClick={() => play(i)}>
              <span className="sc-thumb">
                <img src={thumb(x.id, 'sddefault')} alt="" loading="lazy" />
                <i><Play /></i>
                <em>{fmtTime(x.duration)}</em>
              </span>
              <b data-no-i18n>{x.title}</b>
              <small data-no-i18n>{x.with ? `${artist.name}, ${x.with}` : artist.name}</small>
            </button>
          ))}
        </div>
      </Section>

      {tracks.length > 0 && (
        <Section title="Tinglash"><TrackList tracks={tracks} head={false} showAlbum={false} /></Section>
      )}

      <Section title="Mashhur ijodkorlar" carousel col="150px">
        {topArtists(13).filter((a) => a.id !== artist.id).map((a) => <ArtistCard key={a.id} artist={a} />)}
      </Section>
    </div>
  )
}
