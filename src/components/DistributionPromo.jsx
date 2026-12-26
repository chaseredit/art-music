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

      <div className="dist-promo-more">
        <div className="dist-split">
          <div className="dist-split-bar" aria-hidden="true"><i style={{ width: `${d.artistShare}%` }} /></div>
          <div className="dist-split-legend">
            <span><b>{d.artistShare}%</b><em>sizning ulushingiz</em></span>
            <span><b>{100 - d.artistShare}%</b><em>leybl ulushi</em></span>
          </div>
        </div>
        <ul className="dist-facts">
          <li><b>Oldindan to'lov yo'q</b><small>Leybl ulushini faqat daromaddan oladi</small></li>
          <li><b>Mualliflik huquqi sizda</b><small>{`Shartnoma ${d.termYears} yilga tuziladi`}</small></li>
          <li><b>{`${d.reviewDays} ish kunida javob`}</b><small>Holatni kabinetingizda ko'rasiz</small></li>
        </ul>
        <ul className="dist-stores" aria-label="Platformalar" data-no-i18n>{d.platforms.map((n) => <li key={n}>{n}</li>)}</ul>
      </div>
    </section>
  )
}
