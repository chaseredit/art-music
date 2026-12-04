import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Note } from '../components/Icons.jsx'
import { GENRES } from '../data/api.js'
import { LABEL } from '../data/label.js'
import { ContactList } from './About.jsx'
import { addDemo } from '../admin/store.js'

const EMPTY = { name: '', alias: '', phone: '', genre: GENRES[0].name, link: '', message: '' }

// Backend hali yo'q (demo): ariza admin paneldagi "Demo arizalar"ga saqlanadi (shu brauzerda);
// LABEL.contacts.demoEmail kiritilgan bo'lsa, pochta ilovasi ham tayyor xat bilan ochiladi.
export default function DemoPage() {
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [sent, setSent] = useState(false)
  const to = LABEL.contacts.demoEmail || LABEL.contacts.email

  const set = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); setErrors((er) => ({ ...er, [k]: undefined })) }

  const submit = (e) => {
    e.preventDefault()
    const er = {}
    if (form.name.trim().length < 2) er.name = 'Ismingizni yozing'
    if (form.phone.replace(/\D/g, '').length < 9) er.phone = "Telefon raqamini to'liq yozing"
    if (!/^https?:\/\/\S+\.\S+/.test(form.link.trim())) er.link = 'Qo\'shiq havolasini kiriting (https://...)'
    setErrors(er)
    if (Object.keys(er).length) return
    addDemo({ ...form, genre: GENRES.find((g) => g.name === form.genre)?.id ?? form.genre })
    setSent(true)
    if (!to) return
    const body = [
      `Ism: ${form.name}`,
      `Taxallus: ${form.alias || '—'}`,
      `Telefon: ${form.phone}`,
      `Janr: ${form.genre}`,
      `Qo'shiq: ${form.link}`,
      '',
      form.message,
    ].join('\n')
    window.location.href = `mailto:${to}?subject=${encodeURIComponent(`Demo: ${form.alias || form.name}`)}&body=${encodeURIComponent(body)}`
  }

  if (sent) {
    return (
      <div className="page">
        <div className="empty" style={{ paddingTop: 80 }}>
          <Check />
          <b>Arizangiz qabul qilindi!</b>
          <p>Jamoamiz demoni eshitib, siz bilan bog'lanadi.</p>
          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <button className="btn btn-ghost" onClick={() => { setForm(EMPTY); setSent(false) }}>Yana yuborish</button>
            <Link to="/" className="btn btn-primary">Bosh sahifa</Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="page">
      <div className="demo-wrap">
        <div className="demo-intro">
          <span className="hero-eyebrow">{LABEL.name} leybli</span>
          <h1 className="page-title" style={{ margin: '6px 0 12px' }}>Demo yuborish</h1>
          <p>Qo'shig'ingizni leyblga yuboring. Havolani Google Drive, Telegram, YouTube yoki SoundCloud'dan qo'yishingiz mumkin.</p>
          <ul className="check-list" style={{ marginTop: 16 }}>
            <li><Check />Har bir demo eshitib chiqiladi</li>
            <li><Check />Yozib olish va prodyuserlikda yordam</li>
            <li><Check />Relizlar Art Music'da va boshqa platformalarda</li>
          </ul>
          <div style={{ marginTop: 20 }}><ContactList /></div>
        </div>

        <form className="demo-form panel" onSubmit={submit} noValidate>
          <div className="field-row">
            <Field label="Ism va familiya *" error={errors.name}>
              <input value={form.name} onChange={set('name')} autoComplete="name" />
            </Field>
            <Field label="Taxallus (sahna nomi)">
              <input value={form.alias} onChange={set('alias')} />
            </Field>
          </div>
          <div className="field-row">
            <Field label="Telefon *" error={errors.phone}>
              <input value={form.phone} onChange={set('phone')} type="tel" inputMode="tel" autoComplete="tel" placeholder="+998 90 123 45 67" />
            </Field>
            <Field label="Janr">
              <select value={form.genre} onChange={set('genre')}>
                {GENRES.map((g) => <option key={g.id}>{g.name}</option>)}
              </select>
            </Field>
          </div>
          <Field label="Qo'shiq havolasi *" error={errors.link}>
            <input value={form.link} onChange={set('link')} type="url" inputMode="url" placeholder="https://..." />
          </Field>
          <Field label="O'zingiz haqingizda">
            <textarea value={form.message} onChange={set('message')} rows={4} placeholder="Qancha vaqtdan beri ijod qilasiz, qanday qo'shiqlaringiz bor..." />
          </Field>
          <button className="btn btn-primary" type="submit"><Note /> Demoni yuborish</button>
        </form>
      </div>
    </div>
  )
}

function Field({ label, error, children }) {
  return (
    <label className={`field${error ? ' has-error' : ''}`}>
      <span>{label}</span>
      {children}
      {error && <em>{error}</em>}
    </label>
  )
}
