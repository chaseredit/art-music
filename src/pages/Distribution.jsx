import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Contract from '../components/Contract.jsx'
import SignaturePad from '../components/SignaturePad.jsx'
import { downloadContractPdf } from '../components/contractPdf.js'
import { Check, ChevronLeft, ChevronRight, Close, Disc, Plus } from '../components/Icons.jsx'
import { GENRES, fmtTime } from '../data/api.js'
import PlatformLogo from '../components/PlatformLogo.jsx'
import { LABEL } from '../data/label.js'
import { addDist, loadDist, resubmitDist } from '../admin/store.js'
import { currentAccount, useAccount } from '../artist/accounts.js'
import { notify } from '../artist/notifications.js'
import { inspectAudio, inspectImage, newFileKey, normalizeApp, putFile, qcRelease, useFileUrl } from '../dist/model.js'

const STEPS = ['Ijodkor', 'Reliz', 'Treklar', 'Ulush va platformalar', 'Shartnoma', 'Tekshiruv']
const TYPES = ['Singl', 'EP', 'Albom']
const ROLES = ['Ijrochi', 'Feat ijrochi', 'Prodyuser', 'Kompozitor', 'Matn muallifi', 'Boshqa']
const TERRITORIES = ['Butun dunyo', "Faqat O'zbekiston", 'MDH davlatlari']
const draftKey = (accId) => `am.distdraft.${accId}`
const tomorrow = () => new Date(Date.now() + 86400000).toISOString().slice(0, 10)
const D = LABEL.distribution

const emptyTrack = () => ({ uid: newFileKey('t'), title: '', fileKey: '', fileName: '', info: null, feat: '', isrc: '', explicit: false, instrumental: false, lyrics: '', credits: { composer: '', lyricist: '', producer: '' } })

function blank() {
  const acc = currentAccount()
  const alias = acc?.alias || acc?.name || ''
  const year = new Date().getFullYear()
  return {
    name: acc?.name ?? '', alias: acc?.alias ?? '', phone: acc?.phone ?? '', email: acc?.email ?? '',
    release: { title: '', type: 'Singl', genre: acc?.genre ?? GENRES[0].id, language: D.languages[0], releaseDate: '', upc: '', territory: TERRITORIES[0], labelName: LABEL.name, pLine: `${year} ${LABEL.name}`, cLine: `${year} ${LABEL.name}` },
    coverKey: '', coverInfo: null, coverRules: false,
    tracks: [emptyTrack()],
    splits: [{ name: alias, role: 'Ijrochi', share: 100 }],
    platforms: [...D.platforms], contentId: true,
    agreeTerms: false, agreeRights: false, signatureImg: '',
  }
}

function Field({ label, error, children, wide, hint }) {
  return (
    <label className={`field${error ? ' has-error' : ''}`} style={wide ? { gridColumn: '1 / -1' } : undefined}>
      <span>{label}</span>
      {children}
      {error ? <em>{error}</em> : hint && <small className="field-hint">{hint}</small>}
    </label>
  )
}

function stepErrors(step, f) {
  const e = {}
  const r = f.release
  if (step === 0) {
    if (f.name.trim().length < 3) e.name = "Ism va familiyani to'liq yozing"
    if (f.phone.replace(/\D/g, '').length < 9) e.phone = "Telefon raqamini to'liq yozing"
    if (f.email && !/^\S+@\S+\.\S+$/.test(f.email)) e.email = "Email noto'g'ri"
  }
  if (step === 1) {
    if (!r.title.trim()) e.title = 'Reliz nomini yozing'
    if (!r.releaseDate) e.releaseDate = 'Chiqish sanasini tanlang'
    if (!f.coverKey) e.cover = 'Muqovani yuklang'
    if (!f.coverRules) e.coverRules = 'Muqova qoidalarini tasdiqlang'
  }
  if (step === 2) {
    f.tracks.forEach((t, i) => {
      if (!t.fileKey) e[`t${i}file`] = 'Audio faylni yuklang'
      if (!t.title.trim()) e[`t${i}title`] = 'Trek nomini yozing'
      if (!t.credits.composer.trim()) e[`t${i}composer`] = 'Kompozitorni yozing'
    })
  }
  if (step === 3) {
    const total = f.splits.reduce((s, x) => s + (Number(x.share) || 0), 0)
    if (Math.round(total) !== 100) e.splits = `Jami ${total}% — 100% bo'lishi kerak`
    if (f.splits.some((x) => !x.name.trim())) e.splits = 'Har bir qatorga ism yozing'
    if (!f.platforms.length) e.platforms = 'Kamida bitta platformani tanlang'
  }
  if (step === 4) {
    if (!f.agreeTerms) e.agreeTerms = 'Shartnoma shartlariga rozilik kerak'
    if (!f.agreeRights) e.agreeRights = 'Huquqlarni tasdiqlash kerak'
    if (!f.signatureImg) e.signature = 'Imzo chizing'
  }
  return e
}

// ---------- 2-qadam: bitta trek ----------
function TrackEditor({ t, i, count, errors, onChange, onRemove, onMove }) {
  const [busy, setBusy] = useState(false)
  const preview = useFileUrl(t.fileKey)
  const set = (k, v) => onChange({ ...t, [k]: v })
  const setCredit = (k, v) => onChange({ ...t, credits: { ...t.credits, [k]: v } })
  const pick = async (file) => {
    if (!file) return
    setBusy(true)
    const key = t.fileKey || newFileKey('audio')
    await putFile(key, file)
    const info = await inspectAudio(file)
    onChange({ ...t, fileKey: key, fileName: file.name, info, title: t.title || file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim() })
    setBusy(false)
  }
  const a = t.info
  return (
    <div className="dt-track">
      <div className="dt-track-head">
        <b>{i + 1}-trek</b>
        <div>
          <button type="button" className="round-btn" disabled={i === 0} onClick={() => onMove(-1)} aria-label="Yuqoriga">↑</button>
          <button type="button" className="round-btn" disabled={i === count - 1} onClick={() => onMove(1)} aria-label="Pastga">↓</button>
          {count > 1 && <button type="button" className="round-btn" onClick={onRemove} aria-label="O'chirish"><Close /></button>}
        </div>
      </div>
      <label className={`a-drop dt-drop${t.fileKey ? ' has' : ''}${errors[`t${i}file`] ? ' err' : ''}`}>
        <input type="file" accept="audio/*,.wav,.flac" onChange={(e) => { pick(e.target.files[0]); e.target.value = '' }} />
        {busy ? <b>Yuklanmoqda…</b> : t.fileKey ? (
          <><Check /><b>{t.fileName}</b>
            <small>{a?.format?.toUpperCase()}{a?.sampleRate ? ` · ${a.sampleRate / 1000} kHz` : ''}{a?.bitDepth ? ` · ${a.bitDepth}-bit` : ''}{a?.duration ? ` · ${fmtTime(a.duration)}` : ''} — almashtirish uchun bosing</small></>
        ) : <><Plus /><b>Audio faylni tanlang</b><small>WAV 16/24-bit, 44.1 kHz tavsiya etiladi</small></>}
      </label>
      {errors[`t${i}file`] && <em className="studio-err">{errors[`t${i}file`]}</em>}
      {preview && <audio className="dt-preview" controls preload="none" src={preview} key={preview} />}
      <div className="dist-grid">
        <Field label="Trek nomi *" error={errors[`t${i}title`]}><input value={t.title} onChange={(e) => set('title', e.target.value)} /></Field>
        <Field label="Feat. ijrochilar" hint="Vergul bilan"><input value={t.feat} onChange={(e) => set('feat', e.target.value)} /></Field>
        <Field label="Kompozitor *" error={errors[`t${i}composer`]}><input value={t.credits.composer} onChange={(e) => setCredit('composer', e.target.value)} placeholder="Ism Familiya" /></Field>
        <Field label="Matn muallifi"><input value={t.credits.lyricist} onChange={(e) => setCredit('lyricist', e.target.value)} disabled={t.instrumental} /></Field>
        <Field label="Prodyuser"><input value={t.credits.producer} onChange={(e) => setCredit('producer', e.target.value)} /></Field>
        <Field label="ISRC" hint="Bo'lmasa bo'sh qoldiring — leybl beradi"><input value={t.isrc} onChange={(e) => set('isrc', e.target.value.toUpperCase())} placeholder="UZABC2600001" /></Field>
      </div>
      {!t.instrumental && (
        <Field label="Qo'shiq matni" hint="Ixtiyoriy — platformalarda (Apple Music, Spotify) matn sifatida chiqadi" wide>
          <textarea rows={3} value={t.lyrics ?? ''} onChange={(e) => set('lyrics', e.target.value)} />
        </Field>
      )}
      <div className="dt-checks">
        <label className="a-check"><input type="checkbox" checked={t.explicit} onChange={(e) => set('explicit', e.target.checked)} /> 18+ (nomaqbul so'zlar)</label>
        <label className="a-check"><input type="checkbox" checked={t.instrumental} onChange={(e) => onChange({ ...t, instrumental: e.target.checked, credits: { ...t.credits, lyricist: e.target.checked ? '' : t.credits.lyricist } })} /> Instrumental (so'zsiz)</label>
      </div>
    </div>
  )
}

function CoverPicker({ f, setF, error }) {
  const url = useFileUrl(f.coverKey)
  const [busy, setBusy] = useState(false)
  const pick = async (file) => {
    if (!file) return
    setBusy(true)
    const key = newFileKey('cover')
    await putFile(key, file)
    const info = await inspectImage(file)
    setF((x) => ({ ...x, coverKey: key, coverInfo: info }))
    setBusy(false)
  }
  const c = f.coverInfo
  return (
    <div className="dt-cover">
      <label className={`dt-cover-box${error ? ' err' : ''}`}>
        {url ? <img src={url} alt="Muqova" /> : <span><Plus />{busy ? 'Yuklanmoqda…' : 'Muqova yuklash'}</span>}
        <input type="file" accept="image/jpeg,image/png" onChange={(e) => { pick(e.target.files[0]); e.target.value = '' }} />
      </label>
      <small>{c ? `${c.w}×${c.h} px${c.w >= 3000 && c.w === c.h ? ' ✓' : ''}` : '3000×3000, JPG yoki PNG'}</small>
      {error && <em className="studio-err">{error}</em>}
    </div>
  )
}

export default function DistributionPage() {
  const [params] = useSearchParams()
  const editId = params.get('edit')
  const editing = useMemo(() => {
    const a = editId && loadDist().find((d) => d.id === editId)
    return a && ['new', 'needs_changes'].includes(a.status) ? normalizeApp(a) : null
  }, [editId])

  const account = useAccount()
  const [step, setStep] = useState(() => {
    if (editing || !account) return 0
    try { return JSON.parse(localStorage.getItem(draftKey(account.id)))?.step ?? 0 } catch { return 0 }
  })
  const [draftRestored, setDraftRestored] = useState(false)
  const [f, setF] = useState(() => {
    if (editing) return { ...blank(), ...editing, agreeTerms: false, agreeRights: false, signatureImg: '' }
    const acc = currentAccount()
    try {
      const d = acc && JSON.parse(localStorage.getItem(draftKey(acc.id)))
      if (d?.f) { setTimeout(() => setDraftRestored(true)); return { ...blank(), ...d.f, release: { ...blank().release, ...d.f.release }, agreeTerms: false, agreeRights: false, signatureImg: '' } }
    } catch { /* buzilgan qoralama */ }
    return blank()
  })
  const [errors, setErrors] = useState({})
  const [done, setDone] = useState(null)
  const [busy, setBusy] = useState(false)
  const doneRef = useRef(null)
  const qc = useMemo(() => qcRelease(f), [f])
  const qcErrors = qc.filter((x) => x.level === 'error')

  useEffect(() => { document.querySelector('.main-scroll')?.scrollTo({ top: 0, behavior: 'smooth' }) }, [step])

  // Qoralama: har o'zgarishda saqlanadi (imzo va roziliklarsiz) — keyin shu joydan davom etiladi
  useEffect(() => {
    if (editing || !account || done) return
    const t = setTimeout(() => {
      const { agreeTerms, agreeRights, signatureImg, ...rest } = f // eslint-disable-line no-unused-vars
      try { localStorage.setItem(draftKey(account.id), JSON.stringify({ f: rest, step, savedAt: new Date().toISOString() })) } catch { /* */ }
    }, 400)
    return () => clearTimeout(t)
  }, [f, step, editing, account, done])

  const resetDraft = () => {
    if (!confirm("Qoralama o'chirilsinmi? Kiritilgan ma'lumotlar yo'qoladi.")) return
    try { localStorage.removeItem(draftKey(account.id)) } catch { /* */ }
    setF(blank()); setStep(0); setErrors({}); setDraftRestored(false)
  }

  const set = (k) => (e) => { const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value; setF((x) => ({ ...x, [k]: v })); setErrors((x) => ({ ...x, [k]: undefined })) }
  const setRel = (k) => (e) => { const v = e.target.value; setF((x) => ({ ...x, release: { ...x.release, [k]: v } })); setErrors((x) => ({ ...x, [k]: undefined })) }
  const setTrack = (i, t) => setF((x) => ({ ...x, tracks: x.tracks.map((o, j) => (j === i ? t : o)) }))
  const moveTrack = (i, d) => setF((x) => { const a = [...x.tracks]; [a[i], a[i + d]] = [a[i + d], a[i]]; return { ...x, tracks: a } })
  const setSplit = (i, k, v) => { setF((x) => ({ ...x, splits: x.splits.map((s, j) => (j === i ? { ...s, [k]: v } : s)) })); setErrors((x) => ({ ...x, splits: undefined })) }
  const togglePlatform = (p) => setF((x) => ({ ...x, platforms: x.platforms.includes(p) ? x.platforms.filter((q) => q !== p) : [...x.platforms, p] }))

  const next = () => {
    const e = stepErrors(step, f)
    setErrors(e)
    if (!Object.keys(e).length) setStep(step + 1)
  }

  const submit = () => {
    if (qcErrors.length) return
    setBusy(true)
    const data = { ...f, accountId: currentAccount()?.id ?? editing?.accountId ?? null, signedAt: new Date().toISOString(), releaseTitle: f.release.title }
    const rec = editing ? resubmitDist(editing.id, data) : addDist(data)
    if (rec.accountId) notify(rec.accountId, { type: 'dist', title: editing ? 'Ariza qayta yuborildi' : 'Ariza qabul qilindi 📨', text: `«${f.release.title}» — leybl ${D.reviewDays} ish kunida ko'rib chiqadi.`, link: '/studio/distribution' })
    if (!editing && account) { try { localStorage.removeItem(draftKey(account.id)) } catch { /* */ } }
    setDone(rec)
    setBusy(false)
  }

  const download = async () => downloadContractPdf(doneRef.current.querySelector('.contract'), `Shartnoma-${done.id}.pdf`)

  if (!account) {
    return (
      <div className="page">
        <div className="empty dt-gate">
          <Disc />
          <b>Distributsiya uchun ijodkor akkaunti kerak</b>
          <p>Akkaunt orqali arizangiz holatini kuzatasiz, shartnomani yuklab olasiz va daromadingizni ko'rasiz.</p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center', marginTop: 6 }}>
            <Link to="/signup?next=/distribution" className="btn btn-primary">Ro'yxatdan o'tish</Link>
            <Link to="/login?next=/distribution" className="btn btn-ghost">Kirish</Link>
          </div>
          <p className="dt-gate-links"><Link to="/faq">Ko'p beriladigan savollar</Link> · <Link to="/terms">Foydalanish shartlari</Link></p>
        </div>
      </div>
    )
  }

  if (done) {
    return (
      <div className="page">
        <div className="empty" style={{ paddingTop: 60 }}>
          <Check />
          <b>{editing ? 'Ariza qayta yuborildi!' : 'Ariza va shartnoma qabul qilindi!'}</b>
          <p>Ariza raqami: <strong className="dist-id">{done.id}</strong></p>
          <p>Leybl {D.reviewDays} ish kuni ichida ko'rib chiqadi. Holatni kabinetdagi «Distributsiya» bo'limida kuzating.</p>
          <div style={{ display: 'flex', gap: 10, marginTop: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
            <button className="btn btn-primary" onClick={download}><Disc /> Shartnoma (PDF)</button>
            <Link to={`/r/${done.id}`} className="btn btn-ghost">Reliz sahifasi</Link>
            {done.accountId && <Link to="/studio/distribution" className="btn btn-ghost">Kabinet</Link>}
          </div>
        </div>
        <div className="contract-box scrollbar dist-done-contract" ref={doneRef}><Contract app={done} date={new Date(done.signedAt)} /></div>
      </div>
    )
  }

  const r = f.release
  return (
    <div className="page" data-no-i18n>
      <div className="dist-head">
        <span className="hero-eyebrow">{LABEL.name} distributsiyasi</span>
        <h1 className="page-title" style={{ margin: '6px 0 6px' }}>{editing ? `${editing.id} — tuzatish` : 'Relizingizni platformalarga chiqaring'}</h1>
        {editing?.adminNote ? <p className="dt-note">Leybl izohi: {editing.adminNote}</p> : <p>Ariza to'ldiring, fayllarni yuklang, shartnomani imzolang — qolganini leybl qiladi. <Link to="/faq" className="dt-faq-link">Savollar bormi?</Link></p>}
        {draftRestored && !editing && <p className="dt-draft">Saqlangan qoralama tiklandi. <button type="button" onClick={resetDraft}>Yangidan boshlash</button></p>}
      </div>

      <ol className="dist-steps">
        {STEPS.map((s, i) => (
          <li key={s} className={i === step ? 'on' : i < step ? 'done' : ''}>
            <button type="button" disabled={i > step} onClick={() => setStep(i)}><span>{i < step ? <Check /> : i + 1}</span>{s}</button>
          </li>
        ))}
      </ol>

      <div className="dist-card panel">
        {step === 0 && (
          <div className="dist-grid">
            <Field label="Ism va familiya *" error={errors.name}><input value={f.name} onChange={set('name')} autoComplete="name" /></Field>
            <Field label="Sahna nomi (platformalarda shunday chiqadi)"><input value={f.alias} onChange={set('alias')} /></Field>
            <Field label="Telefon *" error={errors.phone}><input value={f.phone} onChange={set('phone')} type="tel" inputMode="tel" placeholder="+998 90 123 45 67" /></Field>
            <Field label="Email" error={errors.email}><input value={f.email} onChange={set('email')} type="email" inputMode="email" /></Field>
          </div>
        )}

        {step === 1 && (
          <div className="dt-release">
            <CoverPicker f={f} setF={setF} error={errors.cover} />
            <div className="dist-grid">
              <Field label="Reliz nomi *" error={errors.title}><input value={r.title} onChange={setRel('title')} /></Field>
              <Field label="Turi"><select value={r.type} onChange={setRel('type')}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select></Field>
              <Field label="Janr"><select value={r.genre} onChange={setRel('genre')}>{GENRES.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select></Field>
              <Field label="Til"><select value={r.language} onChange={setRel('language')}>{D.languages.map((l) => <option key={l}>{l}</option>)}</select></Field>
              <Field label="Chiqish sanasi *" error={errors.releaseDate} hint={`Kamida ${D.minLeadDays} kun keyin tavsiya etiladi`}><input value={r.releaseDate} onChange={setRel('releaseDate')} type="date" min={tomorrow()} /></Field>
              <Field label="UPC" hint="Bo'lmasa bo'sh qoldiring — leybl beradi"><input value={r.upc} onChange={setRel('upc')} inputMode="numeric" /></Field>
              <Field label="Tarqatish hududi"><select value={r.territory ?? TERRITORIES[0]} onChange={setRel('territory')}>{TERRITORIES.map((t) => <option key={t}>{t}</option>)}</select></Field>
              <Field label="℗ (ovoz yozuvi huquqi)"><input value={r.pLine} onChange={setRel('pLine')} /></Field>
              <Field label="© (muqova va reliz huquqi)"><input value={r.cLine} onChange={setRel('cLine')} /></Field>
              <label className={`a-check${errors.coverRules ? ' err' : ''}`} style={{ gridColumn: '1 / -1' }}>
                <input type="checkbox" checked={!!f.coverRules} onChange={set('coverRules')} />
                Muqovada havola, QR kod, ijtimoiy tarmoq nomi, platforma logotipi va narx yo'q; rasm xira yoki cho'zilgan emas
              </label>
              {errors.coverRules && <em className="studio-err" style={{ gridColumn: '1 / -1' }}>{errors.coverRules}</em>}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="dt-tracks">
            {f.tracks.map((t, i) => (
              <TrackEditor key={t.uid ?? i} t={t} i={i} count={f.tracks.length} errors={errors}
                onChange={(nt) => setTrack(i, nt)} onMove={(d) => moveTrack(i, d)}
                onRemove={() => setF((x) => ({ ...x, tracks: x.tracks.filter((_, j) => j !== i) }))} />
            ))}
            <button type="button" className="btn btn-ghost" onClick={() => setF((x) => ({ ...x, tracks: [...x.tracks, emptyTrack()] }))}><Plus /> Yana trek qo'shish</button>
          </div>
        )}

        {step === 3 && (
          <>
            <div className="field">
              <span>Daromad bo'linishi (splits)</span>
              <small className="field-hint">Ijodkor ulushi ({D.artistShare}%) shu ro'yxat bo'yicha taqsimlanadi. Birinchi qator — sizning ulushingiz.</small>
              <div className="dt-splits">
                {f.splits.map((s, i) => (
                  <div key={i} className="dt-split">
                    <input value={s.name} onChange={(e) => setSplit(i, 'name', e.target.value)} placeholder="Ism" />
                    <select value={s.role} onChange={(e) => setSplit(i, 'role', e.target.value)}>{ROLES.map((x) => <option key={x}>{x}</option>)}</select>
                    <div className="dt-share"><input value={s.share} onChange={(e) => setSplit(i, 'share', e.target.value.replace(/[^\d.]/g, ''))} inputMode="decimal" /><span>%</span></div>
                    {i > 0 ? <button type="button" className="round-btn" onClick={() => setF((x) => ({ ...x, splits: x.splits.filter((_, j) => j !== i) }))} aria-label="O'chirish"><Close /></button> : <span style={{ width: 36 }} />}
                  </div>
                ))}
              </div>
              <div className="dt-split-foot">
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setF((x) => ({ ...x, splits: [...x.splits, { name: '', role: 'Prodyuser', share: 0 }] }))}><Plus /> Ishtirokchi qo'shish</button>
                <b className={Math.round(f.splits.reduce((s, x) => s + (Number(x.share) || 0), 0)) === 100 ? 'ok' : 'bad'}>Jami: {f.splits.reduce((s, x) => s + (Number(x.share) || 0), 0)}%</b>
              </div>
              {errors.splits && <em>{errors.splits}</em>}
            </div>
            <div className="field">
              <span>Platformalar * <button type="button" className="dist-all" onClick={() => setF((x) => ({ ...x, platforms: x.platforms.length === D.platforms.length ? [] : [...D.platforms] }))}>{f.platforms.length === D.platforms.length ? 'Hammasini olib tashlash' : 'Hammasini tanlash'}</button></span>
              <div className="dist-platforms">
                {D.platforms.map((p) => <button type="button" key={p} className={`chip${f.platforms.includes(p) ? ' active' : ''}`} onClick={() => togglePlatform(p)} aria-pressed={f.platforms.includes(p)}><PlatformLogo name={p} />{p}</button>)}
              </div>
              {errors.platforms && <em>{errors.platforms}</em>}
            </div>
            <label className="a-check"><input type="checkbox" checked={f.contentId} onChange={set('contentId')} /> YouTube Content ID — boshqalar qo'shiqni videosida ishlatsa, daromad sizga tushadi</label>
          </>
        )}

        {step === 4 && (
          <>
            <div className="contract-box scrollbar"><Contract app={f} /></div>
            <div className="dist-agree">
              <label className={`a-check${errors.agreeTerms ? ' err' : ''}`}><input type="checkbox" checked={f.agreeTerms} onChange={set('agreeTerms')} /> <span>Shartnoma va <Link to="/terms" target="_blank">Foydalanish shartlari</Link>ni o'qidim, roziman</span></label>
              <label className={`a-check${errors.agreeRights ? ' err' : ''}`}><input type="checkbox" checked={f.agreeRights} onChange={set('agreeRights')} /> Relizdagi musiqa, matn va muqova huquqlari menga tegishli (yoki ruxsatim bor)</label>
              <div className="field">
                <span>Elektron imzo *</span>
                <SignaturePad value={f.signatureImg} error={errors.signature} onChange={(v) => { setF((x) => ({ ...x, signatureImg: v })); setErrors((x) => ({ ...x, signature: undefined })) }} />
              </div>
            </div>
          </>
        )}

        {step === 5 && (
          <div className="dt-review">
            <div className={`dt-qc ${qcErrors.length ? 'bad' : 'ok'}`}>
              <b>{qcErrors.length ? `Yuborishdan oldin ${qcErrors.length} ta xatoni tuzating` : 'Sifat tekshiruvi o\'tdi ✓'}</b>
              {qc.length > 0 && <ul>{qc.map((q, i) => <li key={i} className={q.level}>{q.level === 'error' ? '✕' : '!'} {q.text}</li>)}</ul>}
            </div>
            <dl className="dist-summary-dl">
              <dt>Reliz</dt><dd>{r.title} · {r.type} · {GENRES.find((g) => g.id === r.genre)?.name} · {r.language}</dd>
              <dt>Ijodkor</dt><dd>{f.alias || f.name}</dd>
              <dt>Chiqish sanasi</dt><dd>{r.releaseDate} · {r.territory ?? TERRITORIES[0]}</dd>
              <dt>Treklar</dt><dd>{f.tracks.map((t, i) => `${i + 1}. ${t.title}${t.info?.duration ? ` (${fmtTime(t.info.duration)})` : ''}`).join(' · ')}</dd>
              <dt>Ulushlar</dt><dd>{f.splits.map((s) => `${s.name} ${s.share}%`).join(' · ')}</dd>
              <dt>Platformalar</dt><dd>{f.platforms.length} ta{f.contentId ? ' + YouTube Content ID' : ''}</dd>
            </dl>
          </div>
        )}

        <div className="dist-nav">
          {step > 0 ? <button className="btn btn-ghost" onClick={() => setStep(step - 1)}><ChevronLeft /> Orqaga</button> : <span />}
          {step < 5
            ? <button className="btn btn-primary" onClick={next}>{step === 4 ? 'Imzolash' : 'Davom etish'} <ChevronRight /></button>
            : <button className="btn btn-primary" onClick={submit} disabled={busy || qcErrors.length > 0}><Check /> {editing ? 'Qayta yuborish' : 'Arizani yuborish'}</button>}
        </div>
      </div>
    </div>
  )
}
