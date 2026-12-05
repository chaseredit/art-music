import { memo } from 'react'
import { Link } from 'react-router-dom'
import Cover from './Cover.jsx'
import TrackMenu from './TrackMenu.jsx'
import { Clock, Heart, Pause, Play } from './Icons.jsx'
import { fmtTime, getAlbum, trackArtists, trackCover } from '../data/api.js'
import { useLibrary, usePlayer } from '../player/PlayerContext.jsx'

export function ArtistLinks({ track }) {
  const list = trackArtists(track)
  return list.map((a, i) => (
    <span key={a.id}>
      {i > 0 && ', '}
      <Link to={`/artist/${a.id}`} onClick={(e) => e.stopPropagation()}>{a.name}</Link>
    </span>
  ))
}

export function LikeButton({ id, className = '' }) {
  const { liked, toggleLike } = useLibrary()
  const on = liked.has(id)
  return (
    <button
      className={`like-btn${on ? ' on' : ''} ${className}`}
      onClick={(e) => { e.stopPropagation(); toggleLike(id) }}
      aria-label={on ? "Sevimlilardan olib tashlash" : "Sevimlilarga qo'shish"}
      aria-pressed={on}
    >
      <Heart filled={on} />
    </button>
  )
}

export const Eq = ({ paused }) => <span className={`eq${paused ? ' paused' : ''}`}><i /><i /><i /><i /></span>

const TrackRow = memo(function TrackRow({ track, n, isCurrent, isPlaying, onPlay, showAlbum, showCover = true, playlistId }) {
  const album = getAlbum(track.albumId)
  return (
    <div className={`track${isCurrent ? ' current' : ''}`} onDoubleClick={onPlay} role="row">
      <div className="t-num">
        <span>{n}</span>
        <Eq paused={!isPlaying} />
        <button onClick={onPlay} aria-label={isPlaying ? 'Pauza' : `${track.title} — ijro etish`}>
          {isPlaying ? <Pause /> : <Play />}
        </button>
      </div>
      <div className="t-main">
        {showCover && <Cover art={trackCover(track)} />}
        <div className="t-info">
          <span className="t-title">{track.title}</span>
          <span className="t-artists"><ArtistLinks track={track} /></span>
        </div>
      </div>
      {showAlbum && <div className="t-album"><Link to={`/album/${album.id}`}>{album.title}</Link></div>}
      <div className="t-acts"><LikeButton id={track.id} /><TrackMenu track={track} playlistId={playlistId} /></div>
      <div className="t-dur">{fmtTime(track.duration)}</div>
    </div>
  )
})

// `list` — ijro navbati sifatida ishlatiladigan to'liq ro'yxat; `offset` — sahifalashda raqamlash uchun
export default function TrackList({ tracks, queue, showAlbum = true, showCover = true, head = true, offset = 0, className = '', playlistId }) {
  const { current, playing, playList, toggle } = usePlayer()
  const list = queue ?? tracks
  return (
    <div className={`tracklist${showAlbum ? '' : ' no-album'} ${className}`} role="table">
      {head && (
        <div className="tracklist-head" role="row">
          <span>#</span><span>Nomi</span>{showAlbum && <span className="t-album">Albom</span>}<span /><span style={{ display: 'flex', justifyContent: 'flex-end', width: '100%' }}><span style={{ width: 16, height: 16, display: 'block' }}><Clock /></span></span>
        </div>
      )}
      {tracks.map((t, i) => {
        const isCurrent = current?.id === t.id
        return (
          <TrackRow
            key={t.id}
            track={t}
            n={i + 1 + offset}
            isCurrent={isCurrent}
            isPlaying={isCurrent && playing}
            showAlbum={showAlbum}
            showCover={showCover}
            playlistId={playlistId}
            onPlay={() => (isCurrent ? toggle() : playList(list, list.indexOf(t)))}
          />
        )
      })}
    </div>
  )
}
