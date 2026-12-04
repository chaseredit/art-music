import { Link } from 'react-router-dom'
import { ChevronRight } from './Icons.jsx'
import { LABEL } from '../data/label.js'

const STEPS = [
  ['Ariza', "Ijodkor va reliz ma'lumotlari"],
  ['Shartnoma', 'Onlayn o\'qib, elektron imzolaysiz'],
  ['Tekshiruv', `Leybl ${LABEL.distribution.reviewDays} ish kunida tasdiqlaydi`],
  ['Reliz', 'Qo\'shiq platformalarda chiqadi'],
]

// Bosh sahifadagi "Distributsiya" bloki
export default function DistributionPromo() {
  const d = LABEL.distribution
  return (
    <section className="dist-promo">
      <div className="dist-promo-text">
        <span className="hero-eyebrow">Distributsiya</span>
        <h2>Musiqangizni butun dunyoga chiqaring</h2>
        <p>{d.platforms.slice(0, 5).join(', ')} va yana {d.platforms.length - 5} ta platforma. Daromadning <b>{d.artistShare}%</b> — sizniki.</p>
        <div className="dist-promo-actions">
          <Link to="/signup" className="btn btn-primary">Ijodkor sifatida ro'yxatdan o'tish <ChevronRight /></Link>
          <Link to="/distribution" className="btn btn-ghost">Ariza topshirish</Link>
        </div>
      </div>
      <ol className="dist-promo-steps">
        {STEPS.map(([t, s], i) => (
          <li key={t}><span>{i + 1}</span><div><b>{t}</b><small>{s}</small></div></li>
        ))}
      </ol>
    </section>
  )
}
