import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, NavLink, Route, Routes, useNavigate } from 'react-router-dom'
import Cover, { initialsOf } from '../components/Cover.jsx'
import Contract from '../components/Contract.jsx'
import { useImageCropper } from '../components/ImageCropper.jsx'
import { downloadContractPdf } from '../components/contractPdf.js'
import { Check, Close, Heart, Mic, Note, Pause, Play, Plus, Share, Star, Users } from '../components/Icons.jsx'
import { GENRES, fmtNum, fmtTime, getGenre, rebuildIndex, registerUpload, trackArtists, trackCover, unregisterUpload, userUploads } from '../data/api.js'
import { LABEL } from '../data/label.js'
import { useLibrary, usePlayer } from '../player/PlayerContext.jsx'
import { audioDuration, deleteUpload, listUploads, loadDist, saveUpload } from '../admin/store.js'
import { timeAgo, useNotifs } from './notifications.js'
import { logOut, registerAccountInCatalog, updateAccount, useAccount } from './session.js'

const TABS = [
  ['/studio', 'Umumiy', Star, true],
  ['/studio/tracks', "Qo'shiqlarim", Note],
  ['/studio/upload', 'Yuklash', Plus],
  ['/studio/profile', 'Profil', Users],
  ['/studio/distribution', 'Distributsiya', Share],
]

function Modal({ title, onClose, children, wide }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])
  return (
    <div className="a-modal-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="a-modal panel" style={wide ? { width: 'min(720px, 100%)' } : undefined} role="dialog" aria-modal="true" aria-label={title}>
        <div className="a-modal-head"><h3>{title}</h3><button className="round-btn" onClick={onClose} aria-label="Yopish"><Close /></button></div>
        {children}
      </div>
    </div>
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

// ---------------- Umumiy ----------------
function Overview({ acc, mine }) {
  const { liked } = useLibrary()
  const plays = mine.reduce((s, t) => s + (t.plays || 0), 0)
  const likes = mine.filter((t) => liked.has(t.id)).length
  const apps = loadDist().filter((d) => d.accountId === acc.id)
  const top = [...mine].sort((a, b) => b.plays - a.plays).slice(0, 5)
  const todo = [
    [mine.length > 0, "Birinchi qo'shiqni yuklang", '/studio/upload'],
    [!!acc.avatar, 'Profil rasmini qo\'ying', '/studio/profile'],
    [!!acc.bio, "O'zingiz haqingizda yozing", '/studio/profile'],
    [apps.length > 0, 'Distributsiyaga ariza bering', '/distribution'],
  ]
  return (
    <>
      <div className="a-stats">
        {[["Qo'shiqlar", mine.length, Note], ['Tinglashlar', fmtNum(plays), Play], ['Sevimlilarda', likes, Heart], ['Distributsiya', apps.length, Share]].map(([l, v, Icon]) => (
          <div key={l} className="a-stat"><span className="a-stat-icon"><Icon /></span><b>{v}</b><small>{l}</small></div>
        ))}
      </div>
      <div className="a-grid2">
        <section className="a-card">
          <div className="a-card-head"><h3>Eng ko'p tinglangan</h3><Link to="/studio/tracks">Barchasi</Link></div>
          {top.length ? (
            <table className="a-table compact"><tbody>
              {top.map((t, i) => (
                <tr key={t.id}>
                  <td className="a-num">{i + 1}</td>
                  <td><PlayCell track={t} list={top} /></td>
                  <td><b>{t.title}</b><small>{getGenre(t.genre)?.name}</small></td>
                  <td className="a-right">{fmtNum(t.plays)} marta</td>
                </tr>
              ))}
            </tbody></table>
          ) : <p className="a-empty">Hali qo'shiq yo'q. <Link to="/studio/upload">Birinchisini yuklang</Link></p>}
        </section>
        {todo.every((x) => x[0]) ? <RecentNotifs acc={acc} /> : (
          <section className="a-card">
            <div className="a-card-head"><h3>Boshlash uchun</h3><small>{todo.filter((x) => x[0]).length}/{todo.length}</small></div>
            <ul className="studio-todo">
              {todo.map(([done, text, to]) => (
                <li key={text} className={done ? 'done' : ''}><span>{done ? <Check /> : null}</span>{done ? text : <Link to={to}>{text}</Link>}</li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  )
}

function RecentNotifs({ acc }) {
  const list = useNotifs(acc.id).slice(0, 5)
  return (
    <section className="a-card">
      <div className="a-card-head"><h3>So'nggi bildirishnomalar</h3></div>
      {list.length ? (
        <ul className="notif-list">
          {list.map((n) => (
            <li key={n.id} className={n.read ? '' : 'unread'}>
              <Link to={n.link || '/studio'}><b>{n.title}</b>{n.text && <small>{n.text}</small>}<em>{timeAgo(n.at)}</em></Link>
            </li>
          ))}
        </ul>
      ) : <p className="a-empty">Hozircha xabar yo'q</p>}
    </section>
  )
}

// ---------------- Qo'shiqlarim ----------------
function TrackEdit({ track, onClose }) {
  const [f, setF] = useState({ title: track.title, genre: track.genre, lyrics: track.lyrics ?? '', explicit: !!track.explicit })
  const [cover, setCover] = useState(null)
  const [cropper, crop] = useImageCropper()
  const save = async () => {
    const rec = (await listUploads()).find((r) => r.id === track.id)
    if (rec) {
      const next = { ...rec, ...f, ...(cover && { cover }) }
      await saveUpload(next)
      registerUpload(next, null, track.plays)
      rebuildIndex()
    }
    onClose(true)
  }
  return (
    <Modal title="Qo'shiqni tahrirlash" onClose={() => onClose(false)}>
      <div className="a-edit-top">
        <label className="studio-cover-pick">
          <Cover art={cover ? { ...trackCover(track), src: cover } : trackCover(track)} />
          <input type="file" accept="image/*" onChange={(e) => { const file = e.target.files[0]; e.target.value = ''; crop(file, { aspect: 1, width: 600, title: 'Muqovani kesish' }, setCover) }} />
          <small>Muqovani almashtirish</small>
        </label>
      </div>
      <label className="field"><span>Nomi</span><input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></label>
      <label className="field"><span>Janr</span><select value={f.genre} onChange={(e) => setF({ ...f, genre: e.target.value })}>{GENRES.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select></label>
      <label className="field"><span>Qo'shiq matni</span><textarea rows={5} value={f.lyrics} onChange={(e) => setF({ ...f, lyrics: e.target.value })} /></label>
      <label className="a-check"><input type="checkbox" checked={f.explicit} onChange={(e) => setF({ ...f, explicit: e.target.checked })} /> 18+ (nomaqbul so'zlar bor)</label>
      <div className="a-modal-foot"><button className="btn btn-ghost" onClick={() => onClose(false)}>Bekor qilish</button><button className="btn btn-primary" onClick={save}>Saqlash</button></div>
      {cropper}
    </Modal>
  )
}

function MyTracks({ mine, bump }) {
  const { liked } = useLibrary()
  const [editing, setEditing] = useState(null)
  const remove = async (t) => {
    if (!confirm(`"${t.title}" o'chirilsinmi? Bu qaytarib bo'lmaydi.`)) return
    await deleteUpload(t.id)
    unregisterUpload(t.id)
    rebuildIndex()
    bump()
  }
  if (!mine.length) return <div className="a-card"><p className="a-empty">Hali qo'shiq yuklamagansiz. <Link to="/studio/upload">Yuklash</Link></p></div>
  return (
    <>
      <div className="a-card a-table-wrap">
        <table className="a-table">
          <thead><tr><th /><th>Nomi</th><th>Janr</th><th className="a-right">Vaqt</th><th className="a-right">Tinglash</th><th className="a-right">♡</th><th>Yuklangan</th><th /></tr></thead>
          <tbody>
            {mine.map((t) => (
              <tr key={t.id}>
                <td><PlayCell track={t} list={mine} /></td>
                <td><b>{t.title}{t.explicit && <span className="a-badge">18+</span>}</b><small>{trackArtists(t).map((a) => a.name).join(', ')}</small></td>
                <td>{getGenre(t.genre)?.name}</td>
                <td className="a-right">{fmtTime(t.duration)}</td>
                <td className="a-right">{fmtNum(t.plays)}</td>
                <td className="a-right">{liked.has(t.id) ? 1 : 0}</td>
                <td>{t.createdAt ? new Date(t.createdAt).toLocaleDateString('uz') : '—'}</td>
                <td className="a-actions">
                  <button className="btn btn-ghost btn-sm" onClick={() => setEditing(t)}>Tahrirlash</button>
                  <button className="btn btn-ghost btn-sm a-danger" onClick={() => remove(t)}>O'chirish</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="studio-note">Tinglash va sevimlilar soni — demo rejimda faqat shu brauzerdagi hisob.</p>
      {editing && <TrackEdit track={editing} onClose={(changed) => { setEditing(null); if (changed) bump() }} />}
    </>
  )
}

// ---------------- Yuklash ----------------
function Upload({ acc, bump }) {
  const navigate = useNavigate()
  const empty = { file: null, duration: 0, title: '', genre: acc.genre, feat: '', lyrics: '', explicit: false, cover: '', rights: false }
  const [f, setF] = useState(empty)
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [cropper, crop] = useImageCropper()
  const set = (k, v) => { setF((x) => ({ ...x, [k]: v })); setErrors((x) => ({ ...x, [k]: undefined })) }

  const pickAudio = async (file) => {
    if (!file) return
    if (!file.type.startsWith('audio/') && !/\.(mp3|m4a|wav|ogg|flac|aac)$/i.test(file.name)) { setErrors({ file: 'Bu audio fayl emas' }); return }
    const duration = await audioDuration(file)
    setF((x) => ({ ...x, file, duration, title: x.title || file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim() }))
    setErrors((x) => ({ ...x, file: undefined }))
  }

  const save = async (e) => {
    e.preventDefault()
    const er = {}
    if (!f.file) er.file = 'Audio faylni tanlang'
    if (!f.title.trim()) er.title = "Qo'shiq nomini yozing"
    if (!f.rights) er.rights = 'Huquqlarni tasdiqlang'
    setErrors(er)
    if (Object.keys(er).length) return
    setBusy(true)
    const rec = {
      id: `u${Date.now().toString(36)}`, ownerId: acc.id, artist: acc.alias || acc.name,
      title: f.title.trim(), genre: f.genre, feat: f.feat, lyrics: f.lyrics, explicit: f.explicit,
      cover: f.cover, duration: f.duration, blob: f.file, fileName: f.file.name, createdAt: new Date().toISOString(),
    }
    await saveUpload(rec)
    registerUpload(rec, URL.createObjectURL(f.file), 0)
    rebuildIndex()
    bump()
    setBusy(false)
    navigate('/studio/tracks')
  }

  return (
    <form className="studio-upload" onSubmit={save} noValidate>
      <div className="studio-upload-side">
        <label className={`studio-cover-pick big${f.cover ? ' has' : ''}`}>
          <Cover art={{ h1: 270, h2: 320, h3: 210, pattern: 3, ...(f.cover && { src: f.cover }) }} />
          <input type="file" accept="image/*" onChange={(e) => { const file = e.target.files[0]; e.target.value = ''; crop(file, { aspect: 1, width: 600, title: 'Muqovani kesish' }, (url) => set('cover', url)) }} />
          <small>{f.cover ? 'Muqovani almashtirish' : 'Muqova yuklash (kvadrat rasm)'}</small>
        </label>
      </div>
      <div className="studio-upload-main">
        <label className={`a-drop${errors.file ? ' err' : ''}${f.file ? ' has' : ''}`} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); pickAudio(e.dataTransfer.files[0]) }}>
          <input type="file" accept="audio/*" onChange={(e) => pickAudio(e.target.files[0])} />
          {f.file ? <><Check /><b>{f.file.name}</b><small>{fmtTime(f.duration)} · {(f.file.size / 1048576).toFixed(1)} MB — almashtirish uchun bosing</small></>
            : <><Plus /><b>Audio faylni tanlang yoki shu yerga tashlang</b><small>MP3, M4A, WAV, OGG</small></>}
        </label>
        {errors.file && <em className="studio-err">{errors.file}</em>}
        <div className="field-row">
          <label className={`field${errors.title ? ' has-error' : ''}`}><span>Qo'shiq nomi *</span><input value={f.title} onChange={(e) => set('title', e.target.value)} />{errors.title && <em>{errors.title}</em>}</label>
          <label className="field"><span>Janr</span><select value={f.genre} onChange={(e) => set('genre', e.target.value)}>{GENRES.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select></label>
        </div>
        <label className="field"><span>Feat. (boshqa ijodkorlar, vergul bilan)</span><input value={f.feat} onChange={(e) => set('feat', e.target.value)} placeholder="masalan: Aziz Karimov, Navo" /></label>
        <label className="field"><span>Qo'shiq matni</span><textarea rows={5} value={f.lyrics} onChange={(e) => set('lyrics', e.target.value)} placeholder="Ixtiyoriy — tinglovchilar o'ng panelda ko'radi" /></label>
        <label className="a-check"><input type="checkbox" checked={f.explicit} onChange={(e) => set('explicit', e.target.checked)} /> 18+ (nomaqbul so'zlar bor)</label>
        <label className={`a-check${errors.rights ? ' err' : ''}`}><input type="checkbox" checked={f.rights} onChange={(e) => set('rights', e.target.checked)} /> Qo'shiq, matn va muqova huquqlari menga tegishli</label>
        <button className="btn btn-primary" type="submit" disabled={busy}><Check /> {busy ? 'Yuklanmoqda…' : "Qo'shiqni chiqarish"}</button>
      </div>
      {cropper}
    </form>
  )
}

// ---------------- Profil ----------------
function Profile({ acc }) {
  const [f, setF] = useState({ name: acc.name, alias: acc.alias, phone: acc.phone, genre: acc.genre, bio: acc.bio, avatar: acc.avatar, banner: acc.banner ?? '', ...acc.links })
  const [saved, setSaved] = useState(false)
  const [cropper, crop] = useImageCropper()
  const set = (k, v) => { setF((x) => ({ ...x, [k]: v })); setSaved(false) }
  const save = (e) => {
    e.preventDefault()
    const patch = { name: f.name.trim(), alias: f.alias.trim(), phone: f.phone, genre: f.genre, bio: f.bio, avatar: f.avatar, banner: f.banner, links: { instagram: f.instagram, telegram: f.telegram, youtube: f.youtube } }
    updateAccount(acc.id, patch)
    registerAccountInCatalog({ ...acc, ...patch })
    setSaved(true)
  }
  return (
    <form className="a-card studio-profile" onSubmit={save}>
      <div className="studio-banner-pick" style={f.banner ? { backgroundImage: `url("${f.banner}")` } : undefined}>
        <label>
          <input type="file" accept="image/*" onChange={(e) => { const file = e.target.files[0]; e.target.value = ''; crop(file, { aspect: 16 / 5, width: 1600, title: 'Bannerni kesish' }, (url) => set('banner', url)) }} />
          <span className="btn btn-ghost btn-sm">{f.banner ? 'Bannerni almashtirish' : 'Banner yuklash'}</span>
        </label>
        {f.banner ? <button type="button" className="btn btn-ghost btn-sm a-danger" onClick={() => set('banner', '')}>Olib tashlash</button>
          : <small>Sahifangiz tepasidagi keng rasm · tavsiya: 1600×500 yoki kattaroq</small>}
      </div>
      <label className="studio-avatar-pick">
        <Cover art={{ h1: 275, h2: 320, h3: 210, pattern: 0, ...(f.avatar && { src: f.avatar }) }} round initials={initialsOf(f.alias || f.name)} initialsSize="34px" />
        <input type="file" accept="image/*" onChange={(e) => { const file = e.target.files[0]; e.target.value = ''; crop(file, { aspect: 1, round: true, width: 400, title: 'Profil rasmini kesish' }, (url) => set('avatar', url)) }} />
        <small>Rasmni almashtirish</small>
      </label>
      <div className="studio-profile-fields">
        <div className="field-row">
          <label className="field"><span>Ism va familiya</span><input value={f.name} onChange={(e) => set('name', e.target.value)} /></label>
          <label className="field"><span>Sahna nomi</span><input value={f.alias} onChange={(e) => set('alias', e.target.value)} /></label>
          <label className="field"><span>Telefon</span><input value={f.phone} onChange={(e) => set('phone', e.target.value)} type="tel" /></label>
          <label className="field"><span>Asosiy janr</span><select value={f.genre} onChange={(e) => set('genre', e.target.value)}>{GENRES.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select></label>
        </div>
        <label className="field"><span>O'zingiz haqingizda</span><textarea rows={4} value={f.bio} onChange={(e) => set('bio', e.target.value)} placeholder="Tinglovchilar sahifangizda ko'radi" /></label>
        <div className="field-row">
          <label className="field"><span>Instagram</span><input value={f.instagram} onChange={(e) => set('instagram', e.target.value)} placeholder="https://instagram.com/..." /></label>
          <label className="field"><span>Telegram</span><input value={f.telegram} onChange={(e) => set('telegram', e.target.value)} placeholder="https://t.me/..." /></label>
          <label className="field"><span>YouTube</span><input value={f.youtube} onChange={(e) => set('youtube', e.target.value)} placeholder="https://youtube.com/..." /></label>
          <label className="field"><span>Email (o'zgarmaydi)</span><input value={acc.email} disabled /></label>
        </div>
        <div className="a-modal-foot" style={{ justifyContent: 'flex-start' }}>
          <button className="btn btn-primary" type="submit"><Check /> Saqlash</button>
          {saved && <span className="a-saved">Saqlandi — sahifangizda ko'rinadi</span>}
        </div>
      </div>
      {cropper}
    </form>
  )
}

// ---------------- Distributsiya ----------------
const DSTATUS = { new: ["Ko'rib chiqilmoqda", 's-new'], approved: ['Shartnoma tasdiqlandi', 'ok'], sent: ['Platformalarga yuborildi', 's-seen'], released: ['Chiqdi', 'ok'], rejected: ['Rad etildi', 's-rejected'] }

function MyDistribution({ acc }) {
  const apps = loadDist().filter((d) => d.accountId === acc.id)
  const [open, setOpen] = useState(null)
  return (
    <>
      <div className="studio-dist-head">
        <p>Relizingizni {LABEL.distribution.platforms.length} ta platformaga chiqaring. Daromadning {LABEL.distribution.artistShare}% — sizniki.</p>
        <Link to="/distribution" className="btn btn-primary btn-sm"><Plus /> Yangi ariza</Link>
      </div>
      {apps.length ? (
        <div className="a-card a-table-wrap">
          <table className="a-table">
            <thead><tr><th>Raqam</th><th>Reliz</th><th>Platformalar</th><th>Holat</th><th /></tr></thead>
            <tbody>
              {apps.map((d) => (
                <tr key={d.id}>
                  <td><b>{d.id}</b><small>{new Date(d.createdAt).toLocaleDateString('uz')}</small></td>
                  <td><b>{d.releaseTitle}</b><small>{d.releaseType}</small></td>
                  <td>{d.platforms.length} ta</td>
                  <td><span className={`a-badge ${DSTATUS[d.status]?.[1]}`}>{DSTATUS[d.status]?.[0]}</span></td>
                  <td className="a-actions"><button className="btn btn-ghost btn-sm" onClick={() => setOpen(d)}>Shartnoma</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <div className="a-card"><p className="a-empty">Hali ariza yo'q. <Link to="/distribution">Birinchi relizingizni chiqaring</Link></p></div>}
      {open && (
        <Modal title={`Shartnoma ${open.id}`} onClose={() => setOpen(null)} wide>
          <div className="contract-box scrollbar" id="studio-contract" style={{ maxHeight: 360 }}>
            <Contract app={open} date={new Date(open.signedAt)} approved={['approved', 'sent', 'released'].includes(open.status)} />
          </div>
          <div className="a-modal-foot">
            <button className="btn btn-primary btn-sm" onClick={() => downloadContractPdf(document.querySelector('#studio-contract .contract'), `Shartnoma-${open.id}.pdf`)}>PDF yuklab olish</button>
          </div>
        </Modal>
      )}
    </>
  )
}

// ---------------- Kabinet ----------------
export default function Studio() {
  const acc = useAccount()
  const [rev, setRev] = useState(0)
  const bump = () => setRev((r) => r + 1)
  const mine = useMemo(() => (acc ? userUploads(acc.id) : []), [acc, rev]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!acc) return <Navigate to="/login" replace />
  const name = acc.alias || acc.name

  return (
    <div className="page studio">
      <header className="studio-head">
        <Cover art={{ h1: 275, h2: 320, h3: 210, pattern: 0, ...(acc.avatar && { src: acc.avatar }) }} round initials={initialsOf(name)} initialsSize="26px" />
        <div>
          <span className="hero-eyebrow">Ijodkor kabineti</span>
          <h1>{name}</h1>
          <p>{getGenre(acc.genre)?.name} · {mine.length} ta qo'shiq · <Link to={`/artist/${acc.id}`}>Ommaviy sahifam ↗</Link></p>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={logOut}><Close /> Chiqish</button>
      </header>
      <nav className="chips studio-tabs">
        {TABS.map(([to, label, Icon, end]) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => `chip${isActive ? ' active' : ''}`}><Icon />{label}</NavLink>
        ))}
      </nav>
      <Routes>
        <Route index element={<Overview acc={acc} mine={mine} />} />
        <Route path="tracks" element={<MyTracks mine={mine} bump={bump} />} />
        <Route path="upload" element={<Upload acc={acc} bump={bump} />} />
        <Route path="profile" element={<Profile acc={acc} />} />
        <Route path="distribution" element={<MyDistribution acc={acc} />} />
        <Route path="*" element={<Navigate to="/studio" replace />} />
      </Routes>
      <p className="studio-note"><Mic /> Demo rejim: akkaunt va qo'shiqlar shu brauzerda saqlanadi. Boshqa qurilmada ko'rinmaydi.</p>
    </div>
  )
}
