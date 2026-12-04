import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Cover from './Cover.jsx'
import { ArtistLinks, LikeButton } from './TrackList.jsx'
import { ChevronDown, Next, Pause, Play, Prev, Repeat, Shuffle, Volume } from './Icons.jsx'
import { fmtTime, trackArtists, trackCover } from '../data/api.js'
import { usePlayer, useTime } from '../player/PlayerContext.jsx'

function SeekRange({ className = '' }) {
  const { seek, current } = usePlayer()
  const { time, duration } = useTime()
  const pct = duration ? (time / duration) * 100 : 0
  return (
    <input
      type="range" className={`range ${className}`} min={0} max={duration || 1} step={0.5}
      value={time} disabled={!current} aria-label="Ijro vaqti"
      style={{ '--val': `${pct}%` }}
      onChange={(e) => seek(Number(e.target.value))}
    />
  )
}

function Controls({ big }) {
  const p = usePlayer()
  return (
    <div className={big ? 'fp-controls' : 'pl-controls'}>
      <button className={`ctrl${p.shuffle ? ' on' : ''}`} onClick={p.toggleShuffle} aria-label="Aralash" aria-pressed={p.shuffle} title="Aralash"><Shuffle /></button>
      <button className="ctrl" onClick={p.prev} disabled={!p.current} aria-label="Oldingi" title="Oldingi"><Prev /></button>
      <button className="play-btn" onClick={p.toggle} disabled={!p.current} aria-label={p.playing ? 'Pauza' : 'Ijro'}>
        {p.playing ? <Pause /> : <Play />}
      </button>
      <button className="ctrl" onClick={p.next} disabled={!p.current} aria-label="Keyingi" title="Keyingi"><Next /></button>
      <button className={`ctrl${p.repeat !== 'off' ? ' on' : ''}`} onClick={p.cycleRepeat} aria-label={`Takrorlash: ${p.repeat}`} title={p.repeat === 'one' ? 'Bitta trekni takrorlash' : p.repeat === 'all' ? 'Hammasini takrorlash' : 'Takrorlash'}>
        <Repeat />{p.repeat === 'one' && <span className="badge1">1</span>}
      </button>
    </div>
  )
}

export default function PlayerBar() {
  const p = usePlayer()
  const { time, duration } = useTime()
  const t = p.current
  const pct = duration ? (time / duration) * 100 : 0
  const volLevel = p.muted ? 0 : p.volume
  return (
    <footer className="player panel" style={{ '--progress': `${pct}%` }}>
      <div className="seek"><SeekRange /></div>
      <div className="pl-left">
        {t ? (
          <>
            <Link to={`/album/${t.albumId}`}><Cover art={trackCover(t)} /></Link>
            <div className="t-info">
              <b><Link to={`/album/${t.albumId}`}>{t.title}</Link></b>
              <span className="t-artists">{t.audio ? <ArtistLinks track={t} /> : 'Demo trek — audio yo\x27q'}</span>
            </div>
            <LikeButton id={t.id} />
          </>
        ) : (
          <div className="t-info"><b>Hech narsa ijro etilmayapti</b><span className="t-artists">Istalgan qo'shiqni tanlang</span></div>
        )}
      </div>
      <div className="pl-center">
        <Controls />
      </div>
      <div className="pl-right">
        <span className="pl-time hide-sm" style={{ width: 'auto', marginRight: 8 }}>{fmtTime(time)} / {fmtTime(duration)}</span>
        <button className="ctrl" onClick={p.toggleMute} aria-label={p.muted ? 'Ovozni yoqish' : "Ovozni o'chirish"}><Volume level={volLevel} /></button>
        <div className="vol">
          <input
            type="range" className="range" min={0} max={1} step={0.01} value={volLevel} aria-label="Ovoz balandligi"
            style={{ '--val': `${volLevel * 100}%` }}
            onChange={(e) => p.setVolume(Number(e.target.value))}
          />
        </div>
      </div>
    </footer>
  )
}

export function MobilePlayer() {
  const p = usePlayer()
  const { time, duration } = useTime()
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => setOpen(false), [pathname])
  const t = p.current
  if (!t) return null
  const art = trackCover(t)
  const pct = duration ? (time / duration) * 100 : 0
  return (
    <>
      <div className="mini" role="button" tabIndex={0} onClick={() => setOpen(true)} onKeyDown={(e) => e.key === 'Enter' && setOpen(true)}>
        <Cover art={art} />
        <div className="mini-info">
          <b>{t.title}</b>
          <small>{trackArtists(t).map((a) => a.name).join(', ')}</small>
        </div>
        <LikeButton id={t.id} />
        <button className="ctrl" onClick={(e) => { e.stopPropagation(); p.toggle() }} aria-label={p.playing ? 'Pauza' : 'Ijro'} style={{ color: 'var(--text)' }}>
          {p.playing ? <Pause /> : <Play />}
        </button>
        <span className="mini-bar"><i style={{ width: `${pct}%` }} /></span>
      </div>

      <div className={`fullplayer${open ? ' open' : ''}`} style={{ '--h1': art.h1 }} aria-hidden={!open}>
        <div className="fp-top">
          <button className="round-btn" onClick={() => setOpen(false)} aria-label="Yopish"><ChevronDown /></button>
          <small>Hozir ijroda</small>
          <span style={{ width: 36 }} />
        </div>
        <Cover art={art} className="fp-cover" />
        <div className="fp-meta">
          <div>
            <h3>{t.title}</h3>
            <p><ArtistLinks track={t} /></p>
          </div>
          <LikeButton id={t.id} />
        </div>
        <SeekRange />
        <div className="fp-time"><span>{fmtTime(time)}</span><span>{fmtTime(duration)}</span></div>
        <Controls big />
      </div>
    </>
  )
}
