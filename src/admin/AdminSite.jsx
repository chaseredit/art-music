import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Cover from '../components/Cover.jsx'
import { Check } from '../components/Icons.jsx'
import { LABEL } from '../data/label.js'
import { albums, artistById, imgUrl } from '../data/catalog.js'
import { THEMES } from '../prefs.js'
import { checkGithub, draftCount, getPublished, loadDraft, loadGithub, publishSite, resetOverrides, saveGithub, saveOverride } from './store.js'

// ---------- Umumiy yordamchilar ----------
// Rasmni kichraytirib JPEG (data URL) qiladi — saytga tez yuklanadi
export function compressImage(file, max = 1000, quality = 0.85) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = Math.round(img.width * k)
      c.height = Math.round(img.height * k)
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
      URL.revokeObjectURL(img.src)
      resolve(c.toDataURL('image/jpeg', quality))
    }
    img.onerror = () => reject(new Error("Rasmni o'qib bo'lmadi"))
    img.src = URL.createObjectURL(file)
  })
}

export function ImagePick({ label, value, onChange, wide, max = 1000 }) {
  const pick = async (e) => {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (f) onChange(await compressImage(f, max))
  }
  return (
    <div className={`a-img-pick${wide ? ' wide' : ''}`}>
      <span>{label}</span>
      <label className="a-img-box">
        {value ? <img src={imgUrl(value)} alt="" /> : <em>Rasm tanlash</em>}
        <input type="file" accept="image/*" onChange={pick} />
      </label>
      {value && <button type="button" className="a-link" onClick={() => onChange('')}>Rasmni olib tashlash</button>}
    </div>
  )
}

export function useDraftCount() {
  const [n, setN] = useState(draftCount)
  useEffect(() => {
    const f = () => setN(draftCount())
    window.addEventListener('am-draft', f)
    window.addEventListener('storage', f)
    return () => { window.removeEventListener('am-draft', f); window.removeEventListener('storage', f) }
  }, [])
  return n
}

export function PublishBadge() {
  const n = useDraftCount()
  return (
    <Link to="/admin/publish" className={`a-publish-btn${n ? ' has' : ''}`}>
      {n ? <><b>{n}</b> ta o'zgarish e'lon qilinmagan</> : "Hammasi e'lon qilingan ✓"}
    </Link>
  )
}

const Saved = ({ on }) => on ? <span className="a-saved">Saqlandi — «E'lon qilish» bosilgach hamma ko'radi</span> : null

// ---------- Sayt: bosh sahifa, mavzu, distributsiya ----------
export function SitePage() {
  const S = LABEL.site
  const D = LABEL.distribution
  const [f, setF] = useState({
    heroEyebrow: S.heroEyebrow, heroTitle: S.heroTitle, heroText: S.heroText, announcement: S.announcement,
    defaultTheme: S.defaultTheme, snow: S.snow,
    artistShare: D.artistShare, reviewDays: D.reviewDays, termYears: D.termYears, minPayout: D.minPayout, minLeadDays: D.minLeadDays,
    platforms: D.platforms.join(', '),
  })
  const [saved, setSaved] = useState(false)
  const set = (k) => (e) => { setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }); setSaved(false) }
  const num = (v, min, max) => Math.min(max, Math.max(min, Math.round(Number(v) || 0)))

  const save = (e) => {
    e.preventDefault()
    const site = { heroEyebrow: f.heroEyebrow.trim(), heroTitle: f.heroTitle.trim(), heroText: f.heroText.trim(), announcement: f.announcement.trim(), defaultTheme: f.defaultTheme, snow: f.snow }
    const distribution = {
      artistShare: num(f.artistShare, 1, 100), reviewDays: num(f.reviewDays, 1, 60), termYears: num(f.termYears, 1, 10),
      minPayout: num(f.minPayout, 0, 1e9), minLeadDays: num(f.minLeadDays, 0, 90),
      platforms: f.platforms.split(',').map((s) => s.trim()).filter(Boolean),
    }
    saveOverride('site', null, site)
    saveOverride('label', null, { distribution })
    Object.assign(LABEL.site, site)
    Object.assign(LABEL.distribution, distribution)
    setSaved(true)
  }

  return (
    <>
      <div className="a-head"><div><h1>Sayt</h1><p>Bosh sahifa matnlari, mavzu va distributsiya shartlari</p></div></div>
      <form className="a-settings-grid" onSubmit={save}>
        <section className="a-card a-settings">
          <h3>Bosh sahifa</h3>
          <label className="field"><span>Kichik sarlavha</span><input value={f.heroEyebrow} onChange={set('heroEyebrow')} placeholder="Musiqa distributsiyasi va leybl" /></label>
          <label className="field"><span>Katta sarlavha</span><input value={f.heroTitle} onChange={set('heroTitle')} placeholder="Qo'shig'ingizni butun dunyoga chiqaring" /></label>
          <label className="field"><span>Matn</span><textarea rows={3} value={f.heroText} onChange={set('heroText')} placeholder="Spotify, Apple Music va boshqa platformalar. Daromadning 80% sizniki." /></label>
          <label className="field"><span>E'lon (sayt tepasida, bo'sh — ko'rinmaydi)</span><input value={f.announcement} onChange={set('announcement')} placeholder="Masalan: Yangi yil bilan! 🎄 Yangi relizlar har juma" /></label>
          <small className="a-hint">Bo'sh maydonlarda standart matn chiqadi va u rus/ingliz tiliga avtomatik tarjima qilinadi. O'zingiz yozgan matn tarjima qilinmaydi.</small>
        </section>
        <section className="a-card a-settings">
          <h3>Ko'rinish</h3>
          <div className="field"><span>Standart mavzu (foydalanuvchi o'zi tanlamaguncha)</span>
            <div className="prefs-themes">
              {THEMES.map((t) => (
                <button type="button" key={t.id} className={f.defaultTheme === t.id ? 'on' : ''} onClick={() => { setF({ ...f, defaultTheme: t.id }); setSaved(false) }}>
                  <span style={{ background: t.color }} />{t.name}
                </button>
              ))}
            </div>
          </div>
          <label className="a-check"><input type="checkbox" checked={f.snow} onChange={set('snow')} /> Yangi yil qori va chiroqlar (dekabr–fevral)</label>
          <h3 style={{ marginTop: 10 }}>Distributsiya shartlari</h3>
          <div className="field-row">
            <label className="field"><span>Ijodkor ulushi, %</span><input value={f.artistShare} onChange={set('artistShare')} inputMode="numeric" /></label>
            <label className="field"><span>Ko'rib chiqish, ish kuni</span><input value={f.reviewDays} onChange={set('reviewDays')} inputMode="numeric" /></label>
          </div>
          <div className="field-row">
            <label className="field"><span>Shartnoma muddati, yil</span><input value={f.termYears} onChange={set('termYears')} inputMode="numeric" /></label>
            <label className="field"><span>Eng kam yechish, so'm</span><input value={f.minPayout} onChange={set('minPayout')} inputMode="numeric" /></label>
          </div>
          <label className="field"><span>Chiqish sanasi kamida necha kun keyin</span><input value={f.minLeadDays} onChange={set('minLeadDays')} inputMode="numeric" /></label>
          <label className="field"><span>Platformalar (vergul bilan)</span><textarea rows={3} value={f.platforms} onChange={set('platforms')} /></label>
        </section>
        <div className="a-modal-foot a-settings-save"><button className="btn btn-primary" type="submit"><Check /> Saqlash</button><Saved on={saved} /></div>
      </form>
    </>
  )
}

// ---------- Albomlar (relizlar) ----------
function AlbumRow({ al }) {
  const [title, setTitle] = useState(al.title)
  const [cover, setCover] = useState(loadDraft().albums?.[al.id]?.cover ?? getPublished().albums?.[al.id]?.cover ?? '')
  const [saved, setSaved] = useState(false)
  const save = () => {
    saveOverride('albums', al.id, { title: title.trim() || al.title, cover })
    al.title = title.trim() || al.title
    setSaved(true)
  }
  return (
    <div className="a-card a-album-row">
      <ImagePick label="Muqova" value={cover} onChange={(v) => { setCover(v); setSaved(false) }} max={800} />
      <div className="a-album-fields">
        <label className="field"><span>Reliz nomi</span><input value={title} onChange={(e) => { setTitle(e.target.value); setSaved(false) }} /></label>
        <small>{artistById.get(al.artistId)?.name} · {al.trackIds.length} ta qo'shiq · <Link to={`/album/${al.id}`}>Ochish ↗</Link></small>
        <div className="a-modal-foot" style={{ justifyContent: 'flex-start' }}><button className="btn btn-primary btn-sm" onClick={save}>Saqlash</button>{saved && <span className="a-saved">Saqlandi</span>}</div>
      </div>
    </div>
  )
}

export function AlbumsPage() {
  return (
    <>
      <div className="a-head"><div><h1>Relizlar</h1><p>Har bir reliz nomi va muqovasi. Muqova o'sha relizdagi barcha qo'shiqlarga qo'yiladi.</p></div></div>
      <div className="a-albums">{albums.map((al) => <AlbumRow key={al.id} al={al} />)}</div>
    </>
  )
}

// ---------- E'lon qilish ----------
export function PublishPage() {
  const n = useDraftCount()
  const [cfg, setCfg] = useState(loadGithub)
  const [state, setState] = useState({ busy: false, msg: '', err: '', ok: false })
  const pub = getPublished()

  const saveCfg = async (e) => {
    e.preventDefault()
    const v = { ...cfg, token: cfg.token.trim(), repo: cfg.repo.trim(), branch: cfg.branch.trim() || 'main' }
    setState({ busy: true, msg: 'Tekshirilmoqda…', err: '', ok: false })
    try { await checkGithub(v); saveGithub(v); setCfg(v); setState({ busy: false, msg: 'Ulandi ✓ Endi e\'lon qilishingiz mumkin.', err: '', ok: false }) } catch (er) { setState({ busy: false, msg: '', err: er.message, ok: false }) }
  }
  const publish = async () => {
    setState({ busy: true, msg: 'Boshlanmoqda…', err: '', ok: false })
    try {
      await publishSite((m) => setState((s) => ({ ...s, msg: m })))
      setState({ busy: false, msg: '', err: '', ok: true })
    } catch (er) { setState({ busy: false, msg: '', err: er.message, ok: false }) }
  }
  const connected = !!loadGithub().token

  return (
    <>
      <div className="a-head"><div><h1>E'lon qilish</h1><p>Admin paneldagi o'zgarishlar avval faqat shu brauzerda saqlanadi. «E'lon qilish» bosilganda saytga kirgan hamma ko'radi.</p></div></div>
      <section className="a-card a-publish">
        <div className="a-publish-count"><b>{n}</b><span>ta o'zgarish e'lon qilinmagan</span></div>
        {pub.updatedAt && <small>Oxirgi e'lon: {new Date(pub.updatedAt).toLocaleString('uz')}</small>}
        <div className="a-modal-foot" style={{ justifyContent: 'flex-start', flexWrap: 'wrap' }}>
          <button className="btn btn-primary" disabled={!n || !connected || state.busy} onClick={publish}>{state.busy ? 'Kuting…' : "E'lon qilish"}</button>
          {n > 0 && <button className="btn btn-ghost a-danger" disabled={state.busy} onClick={() => { if (confirm("E'lon qilinmagan o'zgarishlar bekor qilinsinmi?")) { resetOverrides(); location.reload() } }}>Bekor qilish</button>}
        </div>
        {state.msg && <p className="a-hint">{state.msg}</p>}
        {state.err && <p className="auth-error">{state.err}</p>}
        {state.ok && <p className="a-saved">E'lon qilindi ✓ Sayt 1–2 daqiqada yangilanadi (sahifani yangilang).</p>}
        {!connected && <p className="a-hint">E'lon qilish uchun pastda GitHub'ni ulang (bir marta).</p>}
      </section>

      <section className="a-card a-settings">
        <h3>GitHub ulanishi {connected && <span className="a-badge ok">ulangan</span>}</h3>
        <ol className="a-steps">
          <li>github.com → Settings → Developer settings → Personal access tokens → <b>Fine-grained tokens</b> → Generate new token.</li>
          <li>Repository access: <b>Only select repositories</b> → <code>{cfg.repo}</code>.</li>
          <li>Permissions → Repository → <b>Contents: Read and write</b>. Muddatini tanlang va yarating.</li>
          <li>Tokenni shu yerga qo'ying. U faqat shu brauzerda saqlanadi — boshqa qurilmada qayta kiritasiz.</li>
        </ol>
        <form onSubmit={saveCfg} className="a-settings" style={{ padding: 0, border: 0, background: 'none' }}>
          <div className="field-row">
            <label className="field"><span>Repo</span><input value={cfg.repo} onChange={(e) => setCfg({ ...cfg, repo: e.target.value })} /></label>
            <label className="field"><span>Branch</span><input value={cfg.branch} onChange={(e) => setCfg({ ...cfg, branch: e.target.value })} /></label>
          </div>
          <label className="field"><span>Token</span><input type="password" value={cfg.token} onChange={(e) => setCfg({ ...cfg, token: e.target.value })} placeholder="github_pat_…" autoComplete="off" /></label>
          <div className="a-modal-foot" style={{ justifyContent: 'flex-start' }}>
            <button className="btn btn-ghost" type="submit" disabled={state.busy || !cfg.token.trim()}>Tekshirish va saqlash</button>
            {connected && <button type="button" className="btn btn-ghost a-danger" onClick={() => { saveGithub({ ...cfg, token: '' }); setCfg({ ...cfg, token: '' }) }}>Tokenni o'chirish</button>}
          </div>
        </form>
      </section>
    </>
  )
}
