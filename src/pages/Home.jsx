import { Link } from 'react-router-dom'
import WaveGlow from '../components/WaveGlow.jsx'
import Cover, { initialsOf } from '../components/Cover.jsx'
import FeaturedArtist from '../components/FeaturedArtist.jsx'
import PlatformLogo from '../components/PlatformLogo.jsx'
import { ChevronRight } from '../components/Icons.jsx'
import { artistTrackCount, fmtNum, STATS, topArtists } from '../data/api.js'
import { LABEL } from '../data/label.js'
import { FaqList } from './Info.jsx'

// Bosh sahifa — ijodkorlar uchun: distributsiya va leybl. Tinglash qismi: /music (Music.jsx)
const D = LABEL.distribution

const STEPS = [
  ['Ariza', "Ijodkor va reliz ma'lumotlarini kiritib, audio va muqovani yuklaysiz."],
  ['Shartnoma', "Shartnomani saytning o'zida o'qib, elektron imzolaysiz."],
  ['Tekshiruv', `Leybl arizani ${D.reviewDays} ish kunida ko'rib chiqadi. Tuzatish kerak bo'lsa, izoh yozadi.`],
  ['Reliz', "Tasdiqlangach, qo'shiq siz tanlagan platformalarga yuboriladi."],
]

const NEED = [
  ['Audio', 'WAV, 16 yoki 24-bit, kamida 44,1 kHz'],
  ['Muqova', '3000×3000 px kvadrat, JPG yoki PNG'],
  ['Mualliflar', "Ijrochi, bastakor va matn muallifining to'liq ismi"],
  ['Chiqish sanasi', `Kamida ${D.minLeadDays} kun keyinga qo'yiladi`],
  ['ISRC va UPC', "Kodlaringiz bo'lmasa, leybl beradi"],
]

export default function Home() {
  const S = LABEL.site
  const artists = topArtists(STATS.artists, null).filter((a) => !a.videos).map((a) => [a, artistTrackCount(a.id)]).filter(([, n]) => n).sort((a, b) => b[1] - a[1]).slice(0, 12)
  return (
    <div className="page land">
      <section className="hero hero--stars land-hero">
        <WaveGlow />
        <div className="hero-noise" />
        <div className="hero-shade" />
        <div className="hero-content">
          <span className="hero-eyebrow">{S.heroEyebrow || 'Musiqa distributsiyasi va leybl'}</span>
          <h1>{S.heroTitle || "Qo'shig'ingizni butun dunyoga chiqaring"}</h1>
          <p>{S.heroText || `${D.platforms.slice(0, 4).join(', ')} va yana ${D.platforms.length - 4} ta platforma. Daromadning ${D.artistShare}% sizniki.`}</p>
          <div className="land-cta">
            <Link to="/distribution" className="btn btn-primary">Ariza topshirish <ChevronRight /></Link>
            <Link to="/#shartlar" className="btn btn-ghost">Shartlarni ko'rish</Link>
          </div>
        </div>
      </section>

      <section className="land-sec">
        <h2>Qaysi platformalarga chiqaramiz</h2>
        <ul className="dist-stores" data-no-i18n>{D.platforms.map((n) => <li key={n}><i className="pf-ghost" aria-hidden="true"><PlatformLogo name={n} /></i><PlatformLogo name={n} /><span>{n}</span></li>)}</ul>
      </section>

      <section className="land-sec">
        <h2>Arizadan relizgacha</h2>
        <ol className="land-steps">
          {STEPS.map(([t, s], i) => <li key={t}><i aria-hidden="true">{i + 1}</i><span>{i + 1}</span><b>{t}</b><p>{s}</p></li>)}
        </ol>
      </section>

      <section className="land-sec land-two">
        <div>
          <h2>Nima tayyorlash kerak</h2>
          <p>Shular tayyor bo'lsa, arizani bir o'tirishda to'ldirasiz.</p>
        </div>
        <dl className="land-need">{NEED.map(([t, s]) => <div key={t}><dt>{t}</dt><dd>{s}</dd></div>)}</dl>
      </section>

      <section className="land-sec land-two">
        <div>
          <h2>Leybl yana nima qiladi</h2>
          <p>Qo'shig'ingiz hali tayyor bo'lmasa, demo yuboring.</p>
          <Link to="/demo" className="btn btn-ghost">Demo yuborish</Link>
        </div>
        <dl className="land-need">{LABEL.services.map((s) => <div key={s.title}><dt>{s.title}</dt><dd>{s.text}</dd></div>)}</dl>
      </section>

      {artists.length > 0 && (
        <section className="land-sec">
          <div className="land-head">
            <h2>Leybl ijodkorlari</h2>
            <Link to="/music">{`Katalogni tinglash: ${fmtNum(STATS.tracks)} ta qo'shiq`} <ChevronRight /></Link>
          </div>
          <FeaturedArtist />
          <div className="land-artists">
            {artists.map(([a, n]) => (
              <Link key={a.id} to={`/artist/${a.id}`}>
                <Cover art={a.cover} round initials={initialsOf(a.name)} initialsSize="18px" />
                <div><b data-no-i18n>{a.name}</b><small>{`${n} ta qo'shiq`}</small></div>
              </Link>
            ))}
          </div>
          <h3 className="land-sub" data-no-i18n>PRIME Records</h3>
          <div className="land-artists">
            {topArtists(12, 'PRIME Records').map((a) => (
              <Link key={a.id} to={`/artist/${a.id}`}>
                <Cover art={a.cover} round initials={initialsOf(a.name)} initialsSize="18px" />
                <div><b data-no-i18n>{a.name}</b><small>{`${artistTrackCount(a.id)} ta qo'shiq`}</small></div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="land-sec" id="shartlar">
        <h2>Shartlar oddiy</h2>
        <div className="land-terms">
          <div className="dist-split">
            <div className="dist-split-bar" aria-hidden="true"><i style={{ width: `${D.artistShare}%` }} /></div>
            <div className="dist-split-legend">
              <span><b>{`${D.artistShare}%`}</b><em>sizning ulushingiz</em></span>
              <span><b>{`${100 - D.artistShare}%`}</b><em>leybl ulushi</em></span>
            </div>
          </div>
          <ul className="dist-facts">
            <li><b>Oldindan to'lov yo'q</b><small>Leybl ulushini faqat daromaddan oladi</small></li>
            <li><b>Mualliflik huquqi sizda</b><small>{`Shartnoma ${D.termYears} yilga tuziladi`}</small></li>
            <li><b>{`${D.reviewDays} ish kunida javob`}</b><small>Holatni kabinetingizda ko'rasiz</small></li>
          </ul>
        </div>
      </section>

      <section className="land-sec land-two" id="savollar">
        <div>
          <h2>Ko'p beriladigan savollar</h2>
          <p>To'lov, kodlar, fayllar va relizni olib tashlash haqida.</p>
        </div>
        <FaqList />
      </section>

      <section className="land-end">
        <h2>Relizingiz tayyormi?</h2>
        <Link to="/distribution" className="btn btn-primary">Ariza topshirish <ChevronRight /></Link>
      </section>
    </div>
  )
}
