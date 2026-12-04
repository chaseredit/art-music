import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Contract from '../components/Contract.jsx'
import SignaturePad from '../components/SignaturePad.jsx'
import { downloadContractPdf } from '../components/contractPdf.js'
import { Check, ChevronLeft, ChevronRight, Disc } from '../components/Icons.jsx'
import { GENRES } from '../data/api.js'
import { LABEL } from '../data/label.js'
import { addDist } from '../admin/store.js'
import { currentAccount } from '../artist/accounts.js'

const STEPS = ['Ijodkor', 'Reliz', 'Shartnoma', 'Tasdiqlash']
const TYPES = ['Singl', 'EP', 'Albom']

const EMPTY = {
  name: '', alias: '', phone: '', email: '',
  releaseTitle: '', releaseType: 'Singl', genre: GENRES[0].id, releaseDate: '', audioLink: '', coverLink: '',
  platforms: [...LABEL.distribution.platforms],
  agreeTerms: false, agreeRights: false, signatureImg: '',
}

const isUrl = (s) => /^https?:\/\/\S+\.\S+/.test(s.trim())

function validate(step, f) {
  const e = {}
  if (step === 0) {
    if (f.name.trim().length < 3) e.name = "Ism va familiyani to'liq yozing"
    if (f.phone.replace(/\D/g, '').length < 9) e.phone = "Telefon raqamini to'liq yozing"
    if (f.email && !/^\S+@\S+\.\S+$/.test(f.email)) e.email = "Email noto'g'ri"
  }
  if (step === 1) {
    if (!f.releaseTitle.trim()) e.releaseTitle = 'Reliz nomini yozing'
    if (!isUrl(f.audioLink)) e.audioLink = 'Audio havolasini kiriting (https://...)'
    if (f.coverLink && !isUrl(f.coverLink)) e.coverLink = "Havola noto'g'ri"
    if (!f.platforms.length) e.platforms = 'Kamida bitta platformani tanlang'
  }
  if (step === 2) {
    if (!f.agreeTerms) e.agreeTerms = 'Shartnoma shartlariga rozilik kerak'
    if (!f.agreeRights) e.agreeRights = 'Huquqlarni tasdiqlash kerak'
    if (!f.signatureImg) e.signature = 'Imzo chizing'
  }
  return e
}

function Field({ label, error, children, wide }) {
  return (
    <label className={`field${error ? ' has-error' : ''}`} style={wide ? { gridColumn: '1 / -1' } : undefined}>
      <span>{label}</span>
      {children}
      {error && <em>{error}</em>}
    </label>
  )
}

export default function DistributionPage() {
  const [step, setStep] = useState(0)
  const fromAccount = () => {
    const acc = currentAccount()
    return acc ? { ...EMPTY, name: acc.name, alias: acc.alias, phone: acc.phone, email: acc.email, genre: acc.genre } : EMPTY
  }
  const [f, setF] = useState(fromAccount)
  const [errors, setErrors] = useState({})
  const [done, setDone] = useState(null)
  const [busy, setBusy] = useState(false)
  const doneRef = useRef(null)
  const download = async () => {
    setBusy(true)
    try { await downloadContractPdf(doneRef.current.querySelector('.contract'), `Shartnoma-${done.id}.pdf`) } finally { setBusy(false) }
  }

  const set = (k) => (e) => {
    const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setF((x) => ({ ...x, [k]: v }))
    setErrors((x) => ({ ...x, [k]: undefined }))
  }
  const togglePlatform = (p) => {
    setF((x) => ({ ...x, platforms: x.platforms.includes(p) ? x.platforms.filter((q) => q !== p) : [...x.platforms, p] }))
    setErrors((x) => ({ ...x, platforms: undefined }))
  }
  const next = () => {
    const e = validate(step, f)
    setErrors(e)
    if (Object.keys(e).length) return
    if (step < 3) { setStep(step + 1); document.querySelector('.main-scroll')?.scrollTo({ top: 0, behavior: 'smooth' }) }
  }
  const submit = () => {
    const rec = addDist({ ...f, accountId: currentAccount()?.id ?? null, signedAt: new Date().toISOString() })
    setDone(rec)
  }

  if (done) {
    return (
      <div className="page">
        <div className="empty" style={{ paddingTop: 70 }}>
          <Check />
          <b>Ariza va shartnoma qabul qilindi!</b>
          <p>Ariza raqami: <strong className="dist-id">{done.id}</strong></p>
          <p>Leybl {LABEL.distribution.reviewDays} ish kuni ichida ko'rib chiqadi va shartnomani tasdiqlagach, relizingizni platformalarga yuboradi.</p>
          <div style={{ display: 'flex', gap: 10, marginTop: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
            <button className="btn btn-primary" onClick={download} disabled={busy}><Disc /> {busy ? 'Tayyorlanmoqda…' : 'Shartnomani yuklab olish (PDF)'}</button>
            <button className="btn btn-ghost" onClick={() => { setF(fromAccount()); setStep(0); setDone(null) }}>Yangi ariza</button>
            <Link to="/" className="btn btn-ghost">Bosh sahifa</Link>
          </div>
        </div>
        <div className="contract-box scrollbar dist-done-contract" ref={doneRef}><Contract app={done} date={new Date(done.signedAt)} /></div>
      </div>
    )
  }

  return (
    <div className="page">
      <div className="dist-head">
        <span className="hero-eyebrow">{LABEL.name} distributsiyasi</span>
        <h1 className="page-title" style={{ margin: '6px 0 6px' }}>Relizingizni platformalarga chiqaring</h1>
        <p>Ariza to'ldiring, shartnomani elektron imzolang — qolganini leybl qiladi.</p>
      </div>

      <ol className="dist-steps">
        {STEPS.map((s, i) => (
          <li key={s} className={i === step ? 'on' : i < step ? 'done' : ''}>
            <span>{i < step ? <Check /> : i + 1}</span>{s}
          </li>
        ))}
      </ol>

      <div className="dist-card panel">
        {step === 0 && (
          <div className="dist-grid">
            <Field label="Ism va familiya *" error={errors.name}><input value={f.name} onChange={set('name')} autoComplete="name" /></Field>
            <Field label="Taxallus (sahna nomi)"><input value={f.alias} onChange={set('alias')} /></Field>
            <Field label="Telefon *" error={errors.phone}><input value={f.phone} onChange={set('phone')} type="tel" inputMode="tel" placeholder="+998 90 123 45 67" /></Field>
            <Field label="Email" error={errors.email}><input value={f.email} onChange={set('email')} type="email" inputMode="email" /></Field>
          </div>
        )}

        {step === 1 && (
          <div className="dist-grid">
            <Field label="Reliz nomi *" error={errors.releaseTitle}><input value={f.releaseTitle} onChange={set('releaseTitle')} /></Field>
            <Field label="Turi">
              <select value={f.releaseType} onChange={set('releaseType')}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select>
            </Field>
            <Field label="Janr">
              <select value={f.genre} onChange={set('genre')}>{GENRES.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select>
            </Field>
            <Field label="Chiqish sanasi"><input value={f.releaseDate} onChange={set('releaseDate')} type="date" /></Field>
            <Field label="Audio havola (WAV yoki MP3) *" error={errors.audioLink} wide><input value={f.audioLink} onChange={set('audioLink')} type="url" placeholder="Google Drive, Telegram, Dropbox..." /></Field>
            <Field label="Muqova havolasi (3000×3000)" error={errors.coverLink} wide><input value={f.coverLink} onChange={set('coverLink')} type="url" placeholder="https://..." /></Field>
            <div className="field" style={{ gridColumn: '1 / -1' }}>
              <span>Platformalar * <button type="button" className="dist-all" onClick={() => setF((x) => ({ ...x, platforms: x.platforms.length === LABEL.distribution.platforms.length ? [] : [...LABEL.distribution.platforms] }))}>{f.platforms.length === LABEL.distribution.platforms.length ? 'Hammasini olib tashlash' : 'Hammasini tanlash'}</button></span>
              <div className="dist-platforms">
                {LABEL.distribution.platforms.map((p) => (
                  <button type="button" key={p} className={`chip${f.platforms.includes(p) ? ' active' : ''}`} onClick={() => togglePlatform(p)} aria-pressed={f.platforms.includes(p)}>{p}</button>
                ))}
              </div>
              {errors.platforms && <em>{errors.platforms}</em>}
            </div>
          </div>
        )}

        {step === 2 && (
          <>
            <div className="contract-box scrollbar"><Contract app={f} /></div>
            <div className="dist-agree">
              <label className={`a-check${errors.agreeTerms ? ' err' : ''}`}><input type="checkbox" checked={f.agreeTerms} onChange={set('agreeTerms')} /> Shartnoma shartlarini o'qidim va roziman</label>
              <label className={`a-check${errors.agreeRights ? ' err' : ''}`}><input type="checkbox" checked={f.agreeRights} onChange={set('agreeRights')} /> Relizdagi qo'shiq va muqova huquqlari menga tegishli</label>
              <div className="field">
                <span>Elektron imzo *</span>
                <SignaturePad value={f.signatureImg} error={errors.signature} onChange={(v) => { setF((x) => ({ ...x, signatureImg: v })); setErrors((x) => ({ ...x, signature: undefined })) }} />
              </div>
            </div>
          </>
        )}

        {step === 3 && (
          <div className="dist-summary">
            <dl>
              <dt>Ijodkor</dt><dd>{f.name}{f.alias && ` («${f.alias}»)`}</dd>
              <dt>Aloqa</dt><dd>{f.phone}{f.email && ` · ${f.email}`}</dd>
              <dt>Reliz</dt><dd>{f.releaseTitle} · {f.releaseType} · {GENRES.find((g) => g.id === f.genre)?.name}</dd>
              <dt>Chiqish sanasi</dt><dd>{f.releaseDate || 'Leybl belgilaydi'}</dd>
              <dt>Platformalar</dt><dd>{f.platforms.join(', ')}</dd>
              <dt>Daromad ulushi</dt><dd>Ijodkor {LABEL.distribution.artistShare}% · Leybl {100 - LABEL.distribution.artistShare}%</dd>
              <dt>Imzo</dt><dd>{f.signatureImg && <img src={f.signatureImg} alt="Imzo" className="dist-sign-img" />}</dd>
            </dl>
          </div>
        )}

        <div className="dist-nav">
          {step > 0 ? <button className="btn btn-ghost" onClick={() => setStep(step - 1)}><ChevronLeft /> Orqaga</button> : <span />}
          {step < 3
            ? <button className="btn btn-primary" onClick={next}>{step === 2 ? 'Imzolash' : 'Davom etish'} <ChevronRight /></button>
            : <button className="btn btn-primary" onClick={submit}><Check /> Arizani yuborish</button>}
        </div>
      </div>
    </div>
  )
}
