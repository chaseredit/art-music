import { Link } from 'react-router-dom'
import { AlbumCard, ArtistCard, Section } from '../components/Cards.jsx'
import { Check, Note, Play } from '../components/Icons.jsx'
import { STATS, fmtNum, newAlbums, topArtists } from '../data/api.js'
import { LABEL } from '../data/label.js'

const CONTACT_ROWS = [
  ['email', 'Email', (v) => `mailto:${v}`],
  ['phone', 'Telefon', (v) => `tel:${v.replace(/\s/g, '')}`],
  ['telegram', 'Telegram', (v) => v],
  ['instagram', 'Instagram', (v) => v],
  ['youtube', 'YouTube', (v) => v],
  ['address', 'Manzil', null],
]

export function ContactList() {
  const rows = CONTACT_ROWS.filter(([k]) => LABEL.contacts[k])
  if (!rows.length) return null
  return (
    <div className="contact-list">
      {rows.map(([k, label, href]) => {
        const v = LABEL.contacts[k]
        return (
          <div key={k} className="contact-row">
            <small>{label}</small>
            {href ? <a href={href(v)} target={k === 'email' || k === 'phone' ? undefined : '_blank'} rel="noreferrer">{v}</a> : <b>{v}</b>}
          </div>
        )
      })}
    </div>
  )
}

export default function AboutPage() {
  return (
    <div className="page">
      <section className="hero" style={{ minHeight: 360 }}>
        <div className="hero-orbs"><i /><i /><i /><i /></div>
        <div className="hero-grid" />
        <div className="hero-content">
          <span className="hero-eyebrow">Leybl{LABEL.founded && ` · ${LABEL.founded}-yildan beri`}</span>
          <h1>{LABEL.name}</h1>
          <p>{LABEL.tagline}. {fmtNum(STATS.tracks)} qo'shiq, {STATS.artists} ijodkor — hammasi shu yerda.</p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
            <Link to="/music" className="btn btn-primary"><Play /> Musiqa tinglash</Link>
            <Link to="/demo" className="btn btn-ghost"><Note /> Demo yuborish</Link>
          </div>
        </div>
      </section>

      <div className="stats-band">
        <div className="stat"><b>{fmtNum(STATS.tracks)}</b><span>qo'shiq</span></div>
        <div className="stat"><b>{STATS.artists}</b><span>ijodkor</span></div>
        <div className="stat"><b>{fmtNum(STATS.albums)}</b><span>reliz</span></div>
        <div className="stat"><b>{STATS.genres}</b><span>janr</span></div>
      </div>

      <section className="section label-about">
        <div>
          <h2>Biz haqimizda</h2>
          <p>{LABEL.about}</p>
        </div>
        <ul className="check-list">
          <li><Check />Katalogdagi barcha qo'shiqlar — leybl musiqasi</li>
          <li><Check />Relizlar va kliplar bir joyda</li>
          <li><Check />Yangi ijodkorlar uchun ochiq eshik</li>
        </ul>
      </section>

      <Section title="Nima qilamiz">
        <div className="tiles service-tiles">
          {LABEL.services.map((s, i) => (
            <div key={s.title} className="tile service">
              <span className="service-num">0{i + 1}</span>
              <b>{s.title}</b>
              <small>{s.text}</small>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Bizning ijodkorlar" to="/artists" carousel col="150px">
        {topArtists(16, null).map((a) => <ArtistCard key={a.id} artist={a} />)}
      </Section>

      <Section title="So'nggi relizlar" to="/releases" carousel>
        {newAlbums(14).map((a) => <AlbumCard key={a.id} album={a} />)}
      </Section>

      <section className="section cta-band" id="contact">
        <div>
          <h2>Leyblga qo'shiling</h2>
          <p>Ijodkormisiz? Qo'shig'ingizni yuboring — jamoamiz eshitib chiqadi va siz bilan bog'lanadi.</p>
          <Link to="/demo" className="btn btn-primary" style={{ marginTop: 16 }}>Demo yuborish</Link>
        </div>
        <ContactList />
      </section>
    </div>
  )
}
