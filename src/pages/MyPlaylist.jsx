import { useNavigate, useParams } from 'react-router-dom'
import TrackList from '../components/TrackList.jsx'
import { Close } from '../components/Icons.jsx'
import { CollectionHeader, PlayActions } from './Collection.jsx'
import { plural, toTracks, totalDuration, trackCover } from '../data/api.js'
import { deleteMyPlaylist, renameMyPlaylist, useMyPlaylists } from '../data/myPlaylists.js'
import NotFound from './NotFound.jsx'

// Tinglovchining o'z pleylisti
export default function MyPlaylistPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const p = useMyPlaylists().find((x) => x.id === id)
  if (!p) return <NotFound />
  const tracks = toTracks(p.trackIds)
  const art = tracks[0] ? trackCover(tracks[0]) : { h1: 280, h2: 320, h3: 220, pattern: 2 }

  const rename = () => {
    const name = prompt('Pleylist nomi', p.title)
    if (name !== null) renameMyPlaylist(p.id, name)
  }
  const remove = () => {
    if (!confirm(`«${p.title}» pleylisti o'chirilsinmi? Qo'shiqlar o'chmaydi.`)) return
    deleteMyPlaylist(p.id)
    navigate('/library')
  }

  return (
    <div className="page">
      <CollectionHeader
        art={art}
        type="Mening pleylistim"
        title={p.title}
        meta={tracks.length ? <><span>{plural(tracks.length, 'trek')}</span><span className="dot">{totalDuration(tracks)}</span></> : <span>Hali bo'sh</span>}
      />
      <PlayActions tracks={tracks}>
        <button className="btn btn-ghost btn-sm" onClick={rename}>Nomini o'zgartirish</button>
        <button className="btn btn-ghost btn-sm a-danger" onClick={remove}><Close /> O'chirish</button>
      </PlayActions>
      {tracks.length
        ? <TrackList tracks={tracks} playlistId={p.id} />
        : <div className="empty"><b>Pleylist bo'sh</b><p>Istalgan qo'shiq yonidagi «…» tugmasini bosing → «Pleylistga qo'shish».</p></div>}
    </div>
  )
}
