import { NavLink, useNavigate } from 'react-router-dom'
import Logo from './Logo.jsx'
import Cover from './Cover.jsx'
import { Disc, Grid, Heart, Home, Library, Mic, Note, Play, Plus, Search, Share, Star, Users } from './Icons.jsx'
import { createMyPlaylist, useMyPlaylists } from '../data/myPlaylists.js'
import { getTrack, playlistsByKind, toTracks, trackCover, STATS, fmtNum } from '../data/api.js'
import { useLibrary } from '../player/PlayerContext.jsx'

// mobile: pastki menyuda ko'rinadimi (5 tadan oshmasin)
export const NAV = [
  { to: '/', label: 'Bosh sahifa', short: 'Bosh', icon: Home, end: true, mobile: true },
  { to: '/music', label: 'Tinglash', icon: Play, mobile: true },
  { to: '/search', label: 'Qidiruv', icon: Search },
  { to: '/releases', label: 'Relizlar', icon: Disc, mobile: true },
  { to: '/artists', label: 'Ijodkorlar', icon: Users, mobile: true },
  { to: '/genres', label: 'Janrlar', icon: Grid },
  { to: '/library', label: 'Kutubxonam', short: 'Kutubxona', icon: Library, mobile: true },
]

export const LABEL_NAV = [
  { to: '/studio', label: 'Ijodkor kabineti', icon: Note },
  { to: '/distribution', label: 'Distributsiya', icon: Share },
  { to: '/label', label: 'Leybl haqida', icon: Star },
  { to: '/demo', label: 'Demo yuborish', icon: Mic },
]

export default function Sidebar() {
  const { liked, recent } = useLibrary()
  const mine = useMyPlaylists()
  const navigate = useNavigate()
  const newPlaylist = () => {
    const name = prompt('Yangi pleylist nomi', 'Mening pleylistim')
    if (name !== null) navigate(`/my/${createMyPlaylist(name).id}`)
  }
  const charts = playlistsByKind('chart')
  const lastTrack = recent[0] && getTrack(recent[0])
  return (
    <aside className="sidebar panel">
      <Logo />
      <nav className="nav" aria-label="Asosiy menyu">
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className="nav-link" title={label}>
            <Icon /><span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="side-title"><span>Leybl</span></div>
      <nav className="nav" aria-label="Leybl" style={{ marginTop: -10 }}>
        {LABEL_NAV.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} className="nav-link" title={label}>
            <Icon /><span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="side-title"><span>Mening musiqam</span><button className="side-add" onClick={newPlaylist} title="Yangi pleylist" aria-label="Yangi pleylist"><Plus /></button></div>
      <div className="side-list scrollbar">
        <NavLink to="/library" className="side-item" title="Sevimli qo'shiqlar">
          <span className="cover liked-cover"><Heart filled /></span>
          <div><b>Sevimli qo'shiqlar</b><small>{liked.size} ta trek</small></div>
        </NavLink>
        {mine.map((p) => {
          const first = toTracks(p.trackIds)[0]
          return (
            <NavLink key={p.id} to={`/my/${p.id}`} className="side-item" title={p.title}>
              <Cover art={first ? trackCover(first) : { h1: 280, h2: 320, h3: 220, pattern: 2 }} />
              <div><b>{p.title}</b><small>Pleylist · {p.trackIds.length} ta trek</small></div>
            </NavLink>
          )
        })}
        {lastTrack && (
          <NavLink to="/library?tab=recent" className="side-item" title="Yaqinda tinglangan">
            <Cover art={trackCover(lastTrack)} />
            <div><b>Yaqinda tinglangan</b><small>{recent.length} ta trek</small></div>
          </NavLink>
        )}
        {charts.map((p) => (
          <NavLink key={p.id} to={`/playlist/${p.id}`} className="side-item" title={p.title}>
            <Cover art={p.cover} />
            <div><b>{p.title}</b><small>Pleylist · Art Music</small></div>
          </NavLink>
        ))}
      </div>

      <NavLink to="/label" className="side-promo">
        <b>Art Music leybli</b>
        <p>{fmtNum(STATS.tracks)} qo'shiq va {STATS.artists} ijodkor bir joyda.</p>
      </NavLink>
    </aside>
  )
}
