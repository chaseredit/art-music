import { useRef } from 'react'
import { Link } from 'react-router-dom'
import Cover, { artVars, initialsOf } from './Cover.jsx'
import { ChevronLeft, ChevronRight, Pause, Play, Verified } from './Icons.jsx'
import { artistTrackCount, fmtShort, getArtist, toTracks } from '../data/api.js'
import { MIN_LISTENERS, MIN_SUBS } from '../data/catalog.js'
import { useIsListPlaying, usePlayer } from '../player/PlayerContext.jsx'

function CardPlay({ tracks, label }) {
  const { playList, toggle } = usePlayer()
  const { active, playing } = useIsListPlaying(tracks)
  return (
    <button
      className={`card-play${active ? ' is-on' : ''}`}
      aria-label={playing ? 'Pauza' : `${label} — ijro etish`}
      onClick={(e) => { e.preventDefault(); active ? toggle() : playList(tracks, 0) }}
    >
      {playing ? <Pause /> : <Play />}
    </button>
  )
}

export function AlbumCard({ album, showArtist = true }) {
  const artist = getArtist(album.artistId)
  return (
    <div className="card">
      <Link to={`/album/${album.id}`} className="card-art">
        <Cover art={album.cover} />
        <CardPlay tracks={toTracks(album.trackIds)} label={album.title} />
      </Link>
      <Link to={`/album/${album.id}`} className="card-title">{album.title}</Link>
      <div className="card-sub">
        {showArtist ? <Link to={`/artist/${artist.id}`}>{artist.name}</Link> : album.type}
        {' · '}{album.year}
      </div>
    </div>
  )
}

export function PlaylistCard({ playlist }) {
  return (
    <div className="card">
      <Link to={`/playlist/${playlist.id}`} className="card-art">
        <Cover art={playlist.cover} label={playlist.title} labelSize="19px" />
        <CardPlay tracks={toTracks(playlist.trackIds)} label={playlist.title} />
      </Link>
      <Link to={`/playlist/${playlist.id}`} className="card-title">{playlist.title}</Link>
      <div className="card-sub">{playlist.desc}</div>
    </div>
  )
}

export function ArtistCard({ artist }) {
  return (
    <Link to={`/artist/${artist.id}`} className="artist-card">
      <Cover art={artist.cover} round initials={initialsOf(artist.name)} />
      <b>{artist.name}</b>
      {artist.listeners >= MIN_LISTENERS ? <small>{fmtShort(artist.listeners)} tinglovchi</small> : artist.youtube >= MIN_SUBS ? <small>{fmtShort(artist.youtube)} YouTube obunachi</small> : <small>{`${artistTrackCount(artist.id)} ta qo'shiq`}</small>}
    </Link>
  )
}

export function Tile({ to, title, sub, arts, hue }) {
  return (
    <Link to={to} className="tile">
      <div>
        <b>{title}</b>
        {sub && <small style={{ display: 'block' }}>{sub}</small>}
      </div>
      <i className="tile-glow" style={{ background: `hsl(${hue} 90% 60%)` }} />
      <div className="tile-stack">
        {arts.slice(0, 3).map((a, i) => <Cover key={i} art={a} />)}
      </div>
    </Link>
  )
}

export function Section({ title, to, sub, children, carousel, col }) {
  const ref = useRef(null)
  const scroll = (dir) => {
    const el = ref.current
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: 'smooth' })
  }
  return (
    <section className="section">
      <div className="section-head">
        <div>
          <h2>{to ? <Link to={to} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>{title}<ChevronRight /></Link> : title}</h2>
          {sub && <p>{sub}</p>}
        </div>
        {carousel && (
          <div className="section-arrows">
            <button className="round-btn" onClick={() => scroll(-1)} aria-label="Orqaga"><ChevronLeft /></button>
            <button className="round-btn" onClick={() => scroll(1)} aria-label="Oldinga"><ChevronRight /></button>
          </div>
        )}
      </div>
      {carousel ? <div className="row-scroll" ref={ref} style={col ? { '--col': col } : undefined}>{children}</div> : children}
    </section>
  )
}

export function VerifiedName({ artist }) {
  return (
    <>
      {artist.name}
      {artist.verified && <span title="Tasdiqlangan ijodkor" style={{ display: 'inline-block', width: '0.38em', height: '0.38em', marginLeft: 6, verticalAlign: 'baseline', position: 'relative', top: '-0.36em' }}><Verified /></span>}
    </>
  )
}

export { artVars }
