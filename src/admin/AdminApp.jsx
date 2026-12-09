import { useEffect, useMemo, useState } from 'react'
import { Link, NavLink, Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import Logo from '../components/Logo.jsx'
import Cover, { initialsOf } from '../components/Cover.jsx'
import PlayerBar from '../components/PlayerBar.jsx'
import { Check, Close, Disc, Grid, Home, Mic, Note, Pause, Play, Plus, Search, Share, Star, Users } from '../components/Icons.jsx'
import {
  GENRES, STATS, allTracks, unregisterUpload, rebuildIndex, fmtNum, fmtTime, getAlbum, getGenre, normalize, registerUpload, topArtists, trackArtists, trackCover,
} from '../data/api.js'
import { LABEL } from '../data/label.js'
import { useLibrary, usePlayer } from '../player/PlayerContext.jsx'
import {
  DEMO_PASSWORD, audioDuration, deleteUpload, isAuthed, listUploads, loadDemos, login, logout,
  removeDemo, resetOverrides, saveOverride, saveUpload, updateDemo, loadDist,
} from './store.js'
import './admin.css'
import { DistPage, MoneyPage } from './AdminDistribution.jsx'
import { AlbumsPage, ImagePick, PublishBadge, PublishPage, SitePage } from './AdminSite.jsx'
import { hiddenArtistList, hiddenTracks, imgUrl } from '../data/catalog.js'
import { loadOverrides } from './store.js'

// ---------------- Kirish ----------------
function Login({ onDone }) {
  const [pw, setPw] = useState('')
  const [err, setErr] = useState(false)
  return (
    <div className="a-login" data-no-i18n>
      <form className="a-login-card panel" onSubmit={(e) => { e.preventDefault(); login(pw) ? onDone() : setErr(true) }}>
        <Logo />
        <h1>Admin panel</h1>
        <p>Art Music boshqaruv paneliga kirish</p>
        <label className={`field${err ? ' has-error' : ''}`}>
          <span>Parol</span>
          <input type="password" value={pw} autoFocus onChange={(e) => { setPw(e.target.value); setErr(false) }} />
          {err && <em>Parol noto'g'ri</em>}
        </label>
        <button className="btn btn-primary" type="submit">Kirish</button>
        <small className="a-hint">Demo rejim · parol: <code>{DEMO_PASSWORD}</code></small>
        <Link to="/" className="a-back">← Saytga qaytish</Link>
      </form>
    </div>
  )
}

// ---------------- Umumiy ----------------
const NAV = [
  { to: '/admin', label: 'Boshqaruv', icon: Home, end: true },
  { to: '/admin/tracks', label: "Qo'shiqlar", icon: Note },
  { to: '/admin/artists', label: 'Ijodkorlar', icon: Users },
  { to: '/admin/albums', label: 'Relizlar', icon: Disc },
  { to: '/admin/site', label: 'Sayt', icon: Home },
  { to: '/admin/distribution', label: 'Distributsiya', icon: Share },
  { to: '/admin/money', label: "Daromad va to'lovlar", icon: Disc },
  { to: '/admin/demos', label: 'Demo arizalar', icon: Mic },
  { to: '/admin/settings', label: 'Leybl', icon: Grid },
  { to: '/admin/publish', label: "E'lon qilish", icon: Check },
]

function Modal({ title, onClose, children }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])
  return (
    <div className="a-modal-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="a-modal panel" role="dialog" aria-modal="true" aria-label={title}>
        <div className="a-modal-head"><h3>{title}</h3><button className="round-btn" onClick={onClose} aria-label="Yopish"><Close /></button></div>
        {children}
      </div>
    </div>
  )
}

function GenreSelect({ value, onChange }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)}>
      {GENRES.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
    </select>
  )
}

function PlayCell({ track, list }) {
  const { current, playing, playList, toggle } = usePlayer()
  const on = current?.id === track.id
  return (
    <button className="a-play" onClick={() => (on ? toggle() : playList(list, list.indexOf(track)))} aria-label={on && playing ? 'Pauza' : 'Tinglash'}>
      <Cover art={trackCover(track)} />
      <span>{on && playing ? <Pause /> : <Play />}</span>
    </button>
  )
}

const PageHead = ({ title, sub, children }) => (
  <div className="a-head">
    <div><h1>{title}</h1>{sub && <p>{sub}</p>}</div>
    {children}
  </div>
)

// ---------------- Boshqaruv ----------------
function Dashboard({ uploads }) {
  const { liked } = useLibrary()
  const demos = loadDemos()
  const top = useMemo(() => allTracks({ sort: 'popular' }).slice(0, 8), [])
  const stats = [
    ["Qo'shiqlar", fmtNum(STATS.tracks + uploads.length), Note],
    ['Ijodkorlar', fmtNum(STATS.artists), Users],
    ['Relizlar', fmtNum(STATS.albums), Disc],
    ['Yuklangan', uploads.length, Plus],
    ['Yangi arizalar', demos.filter((d) => d.status === 'new').length, Mic],
    ['Distributsiya', loadDist().filter((d) => d.status === 'new').length + ' yangi', Share],
    ['Sevimlilar', liked.size, Star],
  ]
  return (
    <>
      <PageHead title="Boshqaruv" sub={`${LABEL.name} — umumiy ko'rinish`}>
        <Link to="/admin/tracks" className="btn btn-primary btn-sm"><Plus /> Qo'shiq yuklash</Link>
      </PageHead>
      <div className="a-stats">
        {stats.map(([label, value, Icon]) => (
          <div key={label} className="a-stat"><span className="a-stat-icon"><Icon /></span><b>{value}</b><small>{label}</small></div>
        ))}
      </div>
      <div className="a-grid2">
        <section className="a-card">
          <div className="a-card-head"><h3>Eng ko'p tinglangan</h3><Link to="/admin/tracks">Barchasi</Link></div>
          <table className="a-table compact"><tbody>
            {top.map((t, i) => (
              <tr key={t.id}>
                <td className="a-num">{i + 1}</td>
                <td><PlayCell track={t} list={top} /></td>
                <td><b>{t.title}</b><small>{trackArtists(t).map((a) => a.name).join(', ')}</small></td>
                <td className="a-right">{fmtNum(t.plays)}</td>
              </tr>
            ))}
          </tbody></table>
        </section>
        <section className="a-card">
          <div className="a-card-head"><h3>So'nggi demo arizalar</h3><Link to="/admin/demos">Barchasi</Link></div>
          {demos.length ? (
            <ul className="a-list">
              {demos.slice(0, 6).map((d) => (
                <li key={d.id}>
                  <div><b>{d.alias || d.name}</b><small>{getGenre(d.genre)?.name ?? d.genre} · {new Date(d.createdAt).toLocaleDateString('uz')}</small></div>
                  <StatusBadge status={d.status} />
                </li>
              ))}
            </ul>
          ) : <p className="a-empty">Hali ariza yo'q. Saytdagi <Link to="/demo">Demo yuborish</Link> formasidan kelgan arizalar shu yerda chiqadi.</p>}
        </section>
      </div>
    </>
  )
}

// ---------------- Qo'shiqlar ----------------
function UploadCard({ onUploaded }) {
  const [items, setItems] = useState([])
  const [busy, setBusy] = useState(false)
  const pick = async (files) => {
    const list = await Promise.all([...files].map(async (file) => ({
      file,
      title: file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim(),
      artist: 'Art Music',
      genre: 'uzpop',
      duration: await audioDuration(file),
    })))
    setItems((x) => [...x, ...list])
  }
  const set = (i, k, v) => setItems((x) => x.map((it, j) => (j === i ? { ...it, [k]: v } : it)))
  const save = async () => {
    setBusy(true)
    for (const it of items) {
      const rec = { id: `u${Date.now()}${Math.floor(Math.random() * 1000)}`, title: it.title || 'Nomsiz', artist: it.artist || 'Art Music', genre: it.genre, duration: it.duration, createdAt: new Date().toISOString(), blob: it.file, fileName: it.file.name }
      await saveUpload(rec)
    }
    setItems([])
    setBusy(false)
    onUploaded()
  }
  return (
    <section className="a-card a-upload">
      <div className="a-card-head"><h3>Yangi qo'shiq yuklash</h3><small>mp3, m4a, wav, ogg</small></div>
      <label className="a-drop" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); pick(e.dataTransfer.files) }}>
        <input type="file" accept="audio/*" multiple onChange={(e) => { pick(e.target.files); e.target.value = '' }} />
        <Plus /><b>Fayllarni tanlang yoki shu yerga tashlang</b><small>Bir nechta faylni birdan yuklash mumkin</small>
      </label>
      {items.length > 0 && (
        <>
          <div className="a-upload-list">
            {items.map((it, i) => (
              <div key={i} className="a-upload-row">
                <label className="field"><span>Nomi</span><input value={it.title} onChange={(e) => set(i, 'title', e.target.value)} /></label>
                <label className="field"><span>Ijodkor</span><input value={it.artist} onChange={(e) => set(i, 'artist', e.target.value)} /></label>
                <label className="field"><span>Janr</span><GenreSelect value={it.genre} onChange={(v) => set(i, 'genre', v)} /></label>
                <span className="a-dur">{fmtTime(it.duration)}</span>
                <button className="round-btn" onClick={() => setItems((x) => x.filter((_, j) => j !== i))} aria-label="Olib tashlash"><Close /></button>
              </div>
            ))}
          </div>
          <button className="btn btn-primary" onClick={save} disabled={busy}><Check /> {busy ? 'Saqlanmoqda…' : `${items.length} ta qo'shiqni saqlash`}</button>
        </>
      )}
    </section>
  )
}

function TrackEdit({ track, onClose }) {
  const [title, setTitle] = useState(track.title)
  const [genre, setGenre] = useState(track.genre)
  const [cover, setCover] = useState(loadOverrides().tracks?.[track.id]?.cover ?? '')
  const [hidden, setHidden] = useState(false)
  const save = async () => {
    Object.assign(track, { title, genre })
    if (track.uploaded) {
      const rec = (await listUploads()).find((r) => r.id === track.id)
      if (rec) await saveUpload({ ...rec, title, genre })
    } else {
      saveOverride('tracks', track.id, { title, genre, cover, ...(hidden && { hidden: true }) })
      if (cover) track.cover = { ...(track.cover ?? {}), src: imgUrl(cover) }
      if (hidden && !confirm("Qo'shiq saytdan yashiriladi (fayl o'chmaydi, keyin qaytarish mumkin). Davom etilsinmi?")) return
    }
    onClose(true)
  }
  return (
    <Modal title="Qo'shiqni tahrirlash" onClose={() => onClose(false)}>
      <div className="a-edit-top"><Cover art={trackCover(track)} /><div><b>{track.title}</b><small>{trackArtists(track).map((a) => a.name).join(', ')} · {getAlbum(track.albumId)?.title}</small></div></div>
      <label className="field"><span>Nomi</span><input value={title} onChange={(e) => setTitle(e.target.value)} /></label>
      <label className="field"><span>Janr</span><GenreSelect value={genre} onChange={setGenre} /></label>
      {!track.uploaded && <ImagePick label="Muqova (bo'sh — reliz muqovasi)" value={cover} onChange={setCover} max={800} />}
      {!track.uploaded && <label className="a-check"><input type="checkbox" checked={hidden} onChange={(e) => setHidden(e.target.checked)} /> Saytdan yashirish</label>}
      <div className="a-modal-foot"><button className="btn btn-ghost" onClick={() => onClose(false)}>Bekor qilish</button><button className="btn btn-primary" onClick={save}>Saqlash</button></div>
    </Modal>
  )
}

function HiddenList() {
  const [, bump] = useState(0)
  const restore = (t) => { saveOverride('tracks', t.id, { hidden: false }); t.restored = true; bump((x) => x + 1) }
  if (!hiddenTracks.length) return <div className="a-card"><p className="a-empty">Yashirilgan qo'shiq yo'q</p></div>
  return (
    <div className="a-card a-table-wrap">
      <table className="a-table">
        <thead><tr><th>Nomi</th><th /></tr></thead>
        <tbody>
          {hiddenTracks.map((t) => (
            <tr key={t.id}><td><b>{t.title}</b><small>{t.artist}</small></td>
              <td className="a-actions">{t.restored ? <span className="a-saved">Qaytarildi — sahifani yangilang</span> : <button className="btn btn-ghost btn-sm" onClick={() => restore(t)}>Saytga qaytarish</button>}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function TracksPage({ uploads, reloadUploads }) {
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState('all')
  const [limit, setLimit] = useState(50)
  const [editing, setEditing] = useState(null)
  const [, bump] = useState(0)
  const uploadedTracks = uploads
  const list = useMemo(() => {
    let base = filter === 'uploaded' ? uploadedTracks : filter === 'real' ? allTracks({ sort: 'popular' }).filter((t) => t.real) : [...uploadedTracks, ...allTracks({ sort: 'popular' })]
    const n = normalize(q)
    if (n) base = base.filter((t) => normalize(`${t.title} ${trackArtists(t).map((a) => a.name).join(' ')}`).includes(n))
    return base
  }, [q, filter, uploadedTracks, editing]) // eslint-disable-line react-hooks/exhaustive-deps

  const remove = async (t) => {
    if (!confirm(`"${t.title}" o'chirilsinmi?`)) return
    await deleteUpload(t.id)
    unregisterUpload(t.id)
    rebuildIndex()
    reloadUploads()
  }

  return (
    <>
      <PageHead title="Qo'shiqlar" sub={`${fmtNum(list.length)} ta`} />
      <UploadCard onUploaded={reloadUploads} />
      <div className="a-toolbar">
        <label className="search-box"><Search /><input value={q} onChange={(e) => { setQ(e.target.value); setLimit(50) }} placeholder="Nomi yoki ijodkor bo'yicha qidirish" /></label>
        <div className="chips" style={{ margin: 0 }}>
          {[['all', 'Hammasi'], ['real', 'Leybl fayllari'], ['uploaded', `Yuklangan · ${uploads.length}`], ['hidden', `Yashirilgan · ${hiddenTracks.length}`]].map(([id, label]) => (
            <button key={id} className={`chip${filter === id ? ' active' : ''}`} onClick={() => { setFilter(id); setLimit(50) }}>{label}</button>
          ))}
        </div>
      </div>
      {filter === 'hidden' ? <HiddenList /> : <>
      <div className="a-card a-table-wrap">
        <table className="a-table">
          <thead><tr><th /><th>Nomi</th><th>Janr</th><th className="a-right">Vaqt</th><th className="a-right">Tinglash</th><th /></tr></thead>
          <tbody>
            {list.slice(0, limit).map((t) => (
              <tr key={t.id}>
                <td><PlayCell track={t} list={list} /></td>
                <td>
                  <b>{t.title}{t.uploaded && <span className="a-badge new">yuklangan</span>}{t.real && <span className="a-badge">fayl</span>}</b>
                  <small>{trackArtists(t).map((a) => a.name).join(', ')}</small>
                </td>
                <td>{getGenre(t.genre)?.name}</td>
                <td className="a-right">{fmtTime(t.duration)}</td>
                <td className="a-right">{fmtNum(t.plays)}</td>
                <td className="a-actions">
                  <button className="btn btn-ghost btn-sm" onClick={() => setEditing(t)}>Tahrirlash</button>
                  {t.uploaded && <button className="btn btn-ghost btn-sm a-danger" onClick={() => remove(t)}>O'chirish</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!list.length && <p className="a-empty">Hech narsa topilmadi</p>}
      </div>
      {limit < list.length && <div className="more-row"><button className="btn btn-ghost" onClick={() => setLimit((l) => l + 50)}>Yana 50 ta</button></div>}
      </>}
      {editing && <TrackEdit track={editing} onClose={(changed) => { setEditing(null); if (changed) bump((x) => x + 1) }} />}
    </>
  )
}

// ---------------- Ijodkorlar ----------------
function ArtistEdit({ artist, onClose }) {
  const ov = loadOverrides().artists?.[artist.id] ?? {}
  const [name, setName] = useState(artist.name)
  const [bio, setBio] = useState(artist.bio)
  const [verified, setVerified] = useState(artist.verified)
  const [photo, setPhoto] = useState(ov.photo ?? '')
  const [banner, setBanner] = useState(ov.banner ?? '')
  const [links, setLinks] = useState({ instagram: '', telegram: '', youtube: '', ...(artist.links ?? {}) })
  const [hidden, setHidden] = useState(false)
  const save = () => {
    if (hidden && !confirm("Ijodkor va uning barcha qo'shiqlari saytdan yashiriladi. Davom etilsinmi?")) return
    const clean = Object.fromEntries(Object.entries(links).map(([k, v]) => [k, v.trim()]))
    Object.assign(artist, { name, bio, verified, links: clean })
    if (photo) artist.cover = { ...artist.cover, src: imgUrl(photo) }
    if (banner) artist.banner = imgUrl(banner)
    saveOverride('artists', artist.id, { name, bio, verified, links: clean, photo, banner, ...(hidden && { hidden: true }) })
    onClose(true)
  }
  return (
    <Modal title="Ijodkorni tahrirlash" onClose={() => onClose(false)}>
      <label className="field"><span>Ism / taxallus</span><input value={name} onChange={(e) => setName(e.target.value)} /></label>
      <label className="field"><span>Bio</span><textarea rows={4} value={bio} onChange={(e) => setBio(e.target.value)} /></label>
      <div className="a-img-row">
        <ImagePick label="Rasm" value={photo} onChange={setPhoto} max={600} />
        <ImagePick label="Banner (sahifa tepasi)" value={banner} onChange={setBanner} wide max={1600} />
      </div>
      <div className="field-row">
        <label className="field"><span>Instagram</span><input value={links.instagram} onChange={(e) => setLinks({ ...links, instagram: e.target.value })} placeholder="https://instagram.com/…" /></label>
        <label className="field"><span>Telegram</span><input value={links.telegram} onChange={(e) => setLinks({ ...links, telegram: e.target.value })} placeholder="https://t.me/…" /></label>
      </div>
      <label className="field"><span>YouTube</span><input value={links.youtube} onChange={(e) => setLinks({ ...links, youtube: e.target.value })} placeholder="https://youtube.com/@…" /></label>
      <label className="a-check"><input type="checkbox" checked={verified} onChange={(e) => setVerified(e.target.checked)} /> Tasdiqlangan ijodkor belgisi</label>
      <label className="a-check"><input type="checkbox" checked={hidden} onChange={(e) => setHidden(e.target.checked)} /> Saytdan yashirish</label>
      <div className="a-modal-foot"><button className="btn btn-ghost" onClick={() => onClose(false)}>Bekor qilish</button><button className="btn btn-primary" onClick={save}>Saqlash</button></div>
    </Modal>
  )
}

function ArtistsPage() {
  const [, bumpA] = useState(0)
  const [q, setQ] = useState('')
  const [limit, setLimit] = useState(50)
  const [editing, setEditing] = useState(null)
  const all = useMemo(() => topArtists(10000), [editing]) // eslint-disable-line react-hooks/exhaustive-deps
  const list = useMemo(() => { const n = normalize(q); return n ? all.filter((a) => normalize(a.name).includes(n)) : all }, [q, all])
  return (
    <>
      <PageHead title="Ijodkorlar" sub={`${fmtNum(list.length)} ta`} />
      <div className="a-toolbar"><label className="search-box"><Search /><input value={q} onChange={(e) => { setQ(e.target.value); setLimit(50) }} placeholder="Ijodkor ismi" /></label></div>
      <div className="a-card a-table-wrap">
        <table className="a-table">
          <thead><tr><th /><th>Ism</th><th>Janr</th><th className="a-right">Tinglovchi</th><th>Holat</th><th /></tr></thead>
          <tbody>
            {list.slice(0, limit).map((a) => (
              <tr key={a.id}>
                <td><Cover art={a.cover} round initials={initialsOf(a.name)} initialsSize="13px" className="a-avatar" /></td>
                <td><b>{a.name}</b><small><Link to={`/artist/${a.id}`}>Sahifani ochish ↗</Link></small></td>
                <td>{getGenre(a.genre)?.name}</td>
                <td className="a-right">{fmtNum(a.listeners)}</td>
                <td>{a.verified ? <span className="a-badge ok">tasdiqlangan</span> : <span className="a-badge">oddiy</span>}</td>
                <td className="a-actions"><button className="btn btn-ghost btn-sm" onClick={() => setEditing(a)}>Tahrirlash</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {limit < list.length && <div className="more-row"><button className="btn btn-ghost" onClick={() => setLimit((l) => l + 50)}>Yana 50 ta</button></div>}
      {hiddenArtistList.length > 0 && (
        <div className="a-card" style={{ marginTop: 14 }}>
          <div className="a-card-head"><h3>Yashirilgan ijodkorlar</h3></div>
          <ul className="a-list">{hiddenArtistList.map((a) => <li key={a.id}><div><b>{a.name}</b></div>{a.restored ? <span className="a-saved">Qaytarildi — sahifani yangilang</span> : <button className="btn btn-ghost btn-sm" onClick={() => { saveOverride('artists', a.id, { hidden: false }); a.restored = true; bumpA((x) => x + 1) }}>Saytga qaytarish</button>}</li>)}</ul>
        </div>
      )}
      {editing && <ArtistEdit artist={editing} onClose={() => setEditing(null)} />}
    </>
  )
}

// ---------------- Demo arizalar ----------------
const STATUS = { new: 'Yangi', seen: "Ko'rildi", accepted: 'Qabul qilindi', rejected: 'Rad etildi' }
const StatusBadge = ({ status }) => <span className={`a-badge s-${status}`}>{STATUS[status] ?? status}</span>

function DemosPage() {
  const [demos, setDemos] = useState(loadDemos)
  const refresh = () => setDemos(loadDemos())
  return (
    <>
      <PageHead title="Demo arizalar" sub={`${demos.length} ta · ${demos.filter((d) => d.status === 'new').length} ta yangi`} />
      {demos.length ? (
        <div className="a-demos">
          {demos.map((d) => (
            <article key={d.id} className="a-card a-demo">
              <div className="a-demo-top">
                <div><b>{d.alias || d.name}</b><small>{d.name} · {getGenre(d.genre)?.name ?? d.genre} · {new Date(d.createdAt).toLocaleString('uz')}</small></div>
                <StatusBadge status={d.status} />
              </div>
              {d.message && <p>{d.message}</p>}
              <div className="a-demo-meta">
                <a href={`tel:${d.phone.replace(/\s/g, '')}`}>{d.phone}</a>
                <a href={d.link} target="_blank" rel="noreferrer">Qo'shiqni ochish ↗</a>
              </div>
              <div className="a-demo-actions">
                <select value={d.status} onChange={(e) => { updateDemo(d.id, { status: e.target.value }); refresh() }}>
                  {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
                <button className="btn btn-ghost btn-sm a-danger" onClick={() => { if (confirm("Ariza o'chirilsinmi?")) { removeDemo(d.id); refresh() } }}>O'chirish</button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="a-card"><p className="a-empty">Hali ariza yo'q. Saytdagi <Link to="/demo">Demo yuborish</Link> formasini to'ldirib ko'ring — ariza shu yerda paydo bo'ladi.</p></div>
      )}
    </>
  )
}

// ---------------- Sozlamalar ----------------
const CONTACT_FIELDS = [
  ['email', 'Email'], ['demoEmail', 'Demo qabul qilish emaili'], ['phone', 'Telefon'],
  ['address', 'Manzil'], ['telegram', 'Telegram havola'], ['instagram', 'Instagram havola'], ['youtube', 'YouTube havola'],
]

function SettingsPage() {
  const [form, setForm] = useState(() => ({ tagline: LABEL.tagline, about: LABEL.about, founded: LABEL.founded, ...LABEL.contacts }))
  const [saved, setSaved] = useState(false)
  const set = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); setSaved(false) }
  const save = (e) => {
    e.preventDefault()
    const contacts = Object.fromEntries(CONTACT_FIELDS.map(([k]) => [k, form[k].trim()]))
    saveOverride('label', null, { tagline: form.tagline, about: form.about, founded: form.founded, contacts })
    Object.assign(LABEL, { tagline: form.tagline, about: form.about, founded: form.founded })
    Object.assign(LABEL.contacts, contacts)
    setSaved(true)
  }
  return (
    <>
      <PageHead title="Sozlamalar" sub="Leybl ma'lumotlari va kontaktlar" />
      <form className="a-card a-settings" onSubmit={save}>
        <label className="field"><span>Shior</span><input value={form.tagline} onChange={set('tagline')} /></label>
        <label className="field"><span>Biz haqimizda</span><textarea rows={4} value={form.about} onChange={set('about')} /></label>
        <label className="field"><span>Tashkil topgan yil</span><input value={form.founded} onChange={set('founded')} inputMode="numeric" placeholder="masalan: 2015" /></label>
        <div className="field-row">
          {CONTACT_FIELDS.map(([k, label]) => (
            <label key={k} className="field"><span>{label}</span><input value={form[k]} onChange={set(k)} /></label>
          ))}
        </div>
        <div className="a-modal-foot" style={{ justifyContent: 'flex-start' }}>
          <button className="btn btn-primary" type="submit"><Check /> Saqlash</button>
          {saved && <span className="a-saved">Saqlandi — saytda ko'rinadi</span>}
        </div>
      </form>
      <section className="a-card a-danger-zone">
        <div><b>Barcha tahrirlarni bekor qilish</b><small>Qo'shiq, ijodkor va leybl tahrirlari asl holatiga qaytadi. Yuklangan fayllar va arizalar qoladi.</small></div>
        <button className="btn btn-ghost btn-sm a-danger" onClick={() => { if (confirm('Barcha tahrirlar bekor qilinsinmi?')) { resetOverrides(); location.reload() } }}>Bekor qilish</button>
      </section>
    </>
  )
}

// ---------------- Layout ----------------
export default function AdminApp() {
  const [authed, setAuthed] = useState(isAuthed)
  const [uploads, setUploads] = useState([])
  const navigate = useNavigate()

  const reloadUploads = async () => {
    try {
      const recs = await listUploads()
      setUploads(recs.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((r) => registerUpload(r, URL.createObjectURL(r.blob))))
    } catch { setUploads([]) }
  }
  useEffect(() => { if (authed) reloadUploads() }, [authed])

  if (!authed) return <Login onDone={() => setAuthed(true)} />

  return (
    <div className="admin" data-no-i18n>
      <aside className="a-side panel">
        <div className="a-brand"><Logo /><span className="a-tag">Admin</span></div>
        <nav className="nav">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className="nav-link"><Icon /><span>{label}</span></NavLink>
          ))}
        </nav>
        <div className="a-side-foot">
          <Link to="/" className="nav-link"><Star /><span>Saytni ochish</span></Link>
          <button className="nav-link" onClick={() => { logout(); setAuthed(false); navigate('/admin') }}><Close /><span>Chiqish</span></button>
          <PublishBadge />
        </div>
      </aside>
      <main className="a-main panel scrollbar">
        <Routes>
          <Route index element={<Dashboard uploads={uploads} />} />
          <Route path="tracks" element={<TracksPage uploads={uploads} reloadUploads={reloadUploads} />} />
          <Route path="artists" element={<ArtistsPage />} />
          <Route path="demos" element={<DemosPage />} />
          <Route path="distribution" element={<DistPage />} />
          <Route path="money" element={<MoneyPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="albums" element={<AlbumsPage />} />
          <Route path="site" element={<SitePage />} />
          <Route path="publish" element={<PublishPage />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </main>
      <PlayerBar />
    </div>
  )
}
