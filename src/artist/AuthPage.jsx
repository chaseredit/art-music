import { useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { Check } from '../components/Icons.jsx'
import { GENRES } from '../data/api.js'
import { logIn, registerAccountInCatalog, signUp, useAccount } from './session.js'

const PERKS = [
  "Qo'shiqlaringizni yuklang — darhol saytda tinglanadi",
  'Har bir qo\'shiq statistikasi: tinglash va sevimlilar',
  "Ommaviy ijodkor sahifasi: rasm, bio, ijtimoiy tarmoqlar",
  'Distributsiya: Spotify, Apple Music, YouTube Music va boshqalar',
]

function Field({ label, error, children }) {
  return (
    <label className={`field${error ? ' has-error' : ''}`}>
      <span>{label}</span>
      {children}
      {error && <em>{error}</em>}
    </label>
  )
}

export default function AuthPage({ mode }) {
  const signup = mode === 'signup'
  const account = useAccount()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const nextUrl = (params.get('next') ?? '').startsWith('/') ? params.get('next') : '' // faqat sayt ichidagi yo'l
  const [f, setF] = useState({ name: '', alias: '', email: '', phone: '', genre: GENRES[0].id, password: '', password2: '', agree: false })
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)

  if (account) return <Navigate to={nextUrl || '/studio'} replace />

  const set = (k) => (e) => {
    setF((x) => ({ ...x, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))
    setErrors((x) => ({ ...x, [k]: undefined, form: undefined }))
  }

  const submit = async (e) => {
    e.preventDefault()
    const er = {}
    if (!/^\S+@\S+\.\S+$/.test(f.email)) er.email = "Email noto'g'ri"
    if (f.password.length < 6) er.password = 'Kamida 6 ta belgi'
    if (signup) {
      if (f.name.trim().length < 3) er.name = "Ism va familiyani yozing"
      if (!f.alias.trim()) er.alias = 'Sahna nomini yozing — saytda shu ko\'rinadi'
      if (f.password2 !== f.password) er.password2 = 'Parollar bir xil emas'
      if (!f.agree) er.agree = 'Shartlarga rozilik kerak'
    }
    setErrors(er)
    if (Object.keys(er).length) return
    setBusy(true)
    try {
      const acc = signup ? await signUp(f) : await logIn(f.email, f.password)
      registerAccountInCatalog(acc)
      navigate(nextUrl || (signup ? '/studio/upload' : '/studio'))
    } catch (err) {
      setErrors({ form: err.message })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="page">
      <div className="auth-wrap">
        <div className="auth-intro">
          <span className="hero-eyebrow">Ijodkorlar uchun</span>
          <h1>{signup ? "Art Music'da ijodkor bo'ling" : 'Ijodkor kabinetiga kirish'}</h1>
          <p>{signup ? "Ro'yxatdan o'ting va bir necha daqiqada birinchi qo'shig'ingizni yuklang." : "Qo'shiqlaringiz, statistika va shartnomalar — hammasi bir joyda."}</p>
          <ul className="check-list">{PERKS.map((p) => <li key={p}><Check />{p}</li>)}</ul>
        </div>

        <form className="auth-card panel" onSubmit={submit} noValidate>
          <h2>{signup ? "Ro'yxatdan o'tish" : 'Kirish'}</h2>
          {signup && (
            <div className="field-row">
              <Field label="Ism va familiya *" error={errors.name}><input value={f.name} onChange={set('name')} autoComplete="name" /></Field>
              <Field label="Sahna nomi (taxallus) *" error={errors.alias}><input value={f.alias} onChange={set('alias')} /></Field>
            </div>
          )}
          <Field label="Email *" error={errors.email}><input value={f.email} onChange={set('email')} type="email" inputMode="email" autoComplete="email" /></Field>
          {signup && (
            <div className="field-row">
              <Field label="Telefon"><input value={f.phone} onChange={set('phone')} type="tel" inputMode="tel" placeholder="+998 90 123 45 67" /></Field>
              <Field label="Asosiy janr">
                <select value={f.genre} onChange={set('genre')}>{GENRES.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select>
              </Field>
            </div>
          )}
          <div className={signup ? 'field-row' : ''}>
            <Field label="Parol *" error={errors.password}><input value={f.password} onChange={set('password')} type="password" autoComplete={signup ? 'new-password' : 'current-password'} /></Field>
            {signup && <Field label="Parolni takrorlang *" error={errors.password2}><input value={f.password2} onChange={set('password2')} type="password" autoComplete="new-password" /></Field>}
          </div>
          {signup && (
            <label className={`a-check${errors.agree ? ' err' : ''}`}>
              <input type="checkbox" checked={f.agree} onChange={set('agree')} /> <span>Yuklaydigan qo'shiqlarim menga tegishli ekanini tasdiqlayman va <Link to="/terms" target="_blank">Foydalanish shartlari</Link> hamda <Link to="/privacy" target="_blank">Maxfiylik siyosati</Link>ga roziman</span>
            </label>
          )}
          {errors.form && <p className="auth-error">{errors.form}</p>}
          <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? 'Kuting…' : signup ? "Ro'yxatdan o'tish" : 'Kirish'}</button>
          <p className="auth-switch">
            {signup ? <>Akkauntingiz bormi? <Link to={`/login${nextUrl ? `?next=${nextUrl}` : ''}`}>Kirish</Link></> : <>Hali akkaunt yo'qmi? <Link to={`/signup${nextUrl ? `?next=${nextUrl}` : ''}`}>Ro'yxatdan o'ting</Link></>}
          </p>
          <p className="auth-note">Demo: akkaunt shu brauzerda saqlanadi.</p>
        </form>
      </div>
    </div>
  )
}
