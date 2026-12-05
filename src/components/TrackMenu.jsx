import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { More, Plus } from './Icons.jsx'
import { shareLink, toast } from './share.jsx'
import { getAlbum, trackArtists } from '../data/api.js'
import { addToMyPlaylist, createMyPlaylist, removeFromMyPlaylist, useMyPlaylists } from '../data/myPlaylists.js'
import { usePlayer } from '../player/PlayerContext.jsx'

// Trek qatoridagi "…" menyusi. Sahifa ustida (portal) ochiladi — aylantiriladigan ro'yxatlarda kesilmaydi.
export default function TrackMenu({ track, playlistId }) {
  const [open, setOpen] = useState(false)
  const [sub, setSub] = useState(false)
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const btn = useRef(null)
  const menu = useRef(null)
  const navigate = useNavigate()
  const { addNext } = usePlayer()
  const mine = useMyPlaylists()

  const close = () => { setOpen(false); setSub(false) }

  useLayoutEffect(() => {
    if (!open || !menu.current) return
    const b = btn.current.getBoundingClientRect()
    const m = menu.current.getBoundingClientRect()
    const x = Math.max(8, Math.min(b.right - m.width, innerWidth - m.width - 8))
    const y = b.bottom + m.height + 8 > innerHeight ? Math.max(8, b.top - m.height - 6) : b.bottom + 6
    setPos({ x, y })
  }, [open, sub, mine.length])

  useEffect(() => {
    if (!open) return
    const onDown = (e) => { if (!menu.current?.contains(e.target) && !btn.current?.contains(e.target)) close() }
    const onKey = (e) => e.key === 'Escape' && close()
    const onScroll = () => close()
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    document.addEventListener('scroll', onScroll, true)
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); document.removeEventListener('scroll', onScroll, true) }
  }, [open])

  const act = (fn) => (e) => { e.stopPropagation(); fn(); close() }
  const album = getAlbum(track.albumId)
  const artist = trackArtists(track)[0]

  const addTo = (p) => toast(addToMyPlaylist(p.id, track.id) ? `«${p.title}» ga qo'shildi ✓` : `Bu qo'shiq «${p.title}» da bor`)
  const createAndAdd = () => {
    const name = prompt('Yangi pleylist nomi', 'Mening pleylistim')
    if (name === null) return
    const p = createMyPlaylist(name, [track.id])
    toast(`«${p.title}» yaratildi ✓`)
  }

  return (
    <>
      <button ref={btn} className="like-btn more-btn" aria-label="Qo'shimcha amallar" aria-expanded={open}
        onClick={(e) => { e.stopPropagation(); setOpen((o) => !o); setSub(false) }}>
        <More />
      </button>
      {open && createPortal(
        <div ref={menu} className="tmenu panel" role="menu" style={{ left: pos.x, top: pos.y }} onMouseDown={(e) => e.stopPropagation()}>
          {!sub ? (
            <>
              <button role="menuitem" disabled={!track.audio} onClick={act(() => { addNext(track); toast('Keyingi bo\'lib chalinadi ✓') })}>Keyingi o'ringa qo'shish</button>
              <button role="menuitem" onClick={(e) => { e.stopPropagation(); setSub(true) }}>Pleylistga qo'shish ›</button>
              {playlistId && <button role="menuitem" className="danger" onClick={act(() => { removeFromMyPlaylist(playlistId, track.id); toast("Pleylistdan olib tashlandi") })}>Pleylistdan olib tashlash</button>}
              <hr />
              {album && <button role="menuitem" onClick={act(() => navigate(`/album/${album.id}`))}>Albomga o'tish</button>}
              {artist && <button role="menuitem" onClick={act(() => navigate(`/artist/${artist.id}`))}>Ijodkorga o'tish</button>}
              <button role="menuitem" onClick={act(() => shareLink({ title: `${track.title} — ${trackArtists(track).map((a) => a.name).join(', ')}`, path: album ? `/album/${album.id}` : undefined }))}>Ulashish</button>
            </>
          ) : (
            <>
              <button role="menuitem" className="back" onClick={(e) => { e.stopPropagation(); setSub(false) }}>‹ Orqaga</button>
              <button role="menuitem" onClick={act(createAndAdd)}><Plus /> Yangi pleylist</button>
              {mine.length > 0 && <hr />}
              {mine.map((p) => <button key={p.id} role="menuitem" onClick={act(() => addTo(p))}>{p.title} <small>{p.trackIds.length}</small></button>)}
            </>
          )}
        </div>,
        document.body,
      )}
    </>
  )
}
