import { useState } from 'react'
import { Link } from 'react-router-dom'
import { LABEL } from '../data/label.js'
import { ANS, FAQ } from '../data/faq.js'
import { fmtSum } from '../dist/model.js'
import { usePrefs } from '../prefs.js'

const D = LABEL.distribution
const updated = '2026-yil 5-dekabr'

// Huquqiy matnlar NAMUNA: saytni ishga tushirishdan oldin yurist tekshirib, leybl ma'lumotlari bilan to'ldirishi kerak
const LegalNote = () => { const { lang } = usePrefs(); return lang === 'uz' ? null : <p className="info-note">{lang === 'ru' ? 'Документ доступен только на узбекском языке.' : 'This document is available in Uzbek only.'}</p> }
const TemplateNote = () => <p className="info-note" data-no-i18n>Bu matn namuna. Leybl ma'lumotlari bilan to'ldirilib, yurist tomonidan tekshirilgach kuchga kiradi.</p>

function InfoPage({ title, children }) {
  return (
    <div className="page">
      <article className="info">
        <span className="hero-eyebrow">{LABEL.name}</span>
        <h1 className="page-title">{title}</h1>
        {children}
        <p className="info-links"><Link to="/faq">FAQ</Link> · <Link to="/terms">Foydalanish shartlari</Link> · <Link to="/privacy">Maxfiylik siyosati</Link> · <Link to="/label#contact">Bog'lanish</Link></p>
      </article>
    </div>
  )
}

// Savol-javob ro'yxati (limit — bosh sahifada faqat birinchilari)
export function FaqList({ limit = FAQ.length, start = 0 }) {
  const { lang } = usePrefs()
  const answers = ANS[lang]?.()
  const [open, setOpen] = useState(start)
  return (
    <div className="faq">
      {FAQ.slice(0, limit).map(([q, a], i) => (
        <div key={q} className={`faq-item${open === i ? ' open' : ''}`}>
          <button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>{q}<span>{open === i ? '−' : '+'}</span></button>
          {open === i && <p data-no-i18n>{answers?.[i] ?? a}</p>}
        </div>
      ))}
    </div>
  )
}

export function FaqPage() {
  return (
    <InfoPage title="Ko'p beriladigan savollar">
      <FaqList />
      <div className="info-cta"><b>Tayyormisiz?</b><Link to="/distribution" className="btn btn-primary">Ariza topshirish</Link></div>
    </InfoPage>
  )
}

export function TermsPage() {
  return (
    <InfoPage title="Foydalanish shartlari">
      <LegalNote />
      <div data-no-i18n>
      <TemplateNote />
      <p className="info-meta">Oxirgi yangilanish: {updated}</p>
      <h2>1. Umumiy qoidalar</h2>
      <p>Ushbu shartlar {LABEL.name} sayti (keyingi o'rinlarda — «Sayt») va undagi xizmatlardan foydalanish tartibini belgilaydi. Saytdan foydalanish orqali siz ushbu shartlarga rozilik bildirasiz.</p>
      <h2>2. Akkaunt</h2>
      <p>Ijodkor akkauntini ochish uchun to'g'ri ma'lumot kiritishingiz kerak. Akkaunt xavfsizligi (parol) uchun o'zingiz javobgarsiz. Boshqa shaxs nomidan akkaunt ochish taqiqlanadi.</p>
      <h2>3. Yuklanadigan kontent</h2>
      <p>Siz yuklagan qo'shiq, matn, muqova va boshqa materiallarga bo'lgan barcha huquqlar sizga tegishli bo'lishi yoki egasidan ruxsatingiz bo'lishi shart. Uchinchi shaxslar huquqini buzuvchi, nafrat, zo'ravonlikka undovchi yoki qonunga zid kontent o'chiriladi, akkaunt bloklanishi mumkin.</p>
      <h2>4. Distributsiya</h2>
      <p>Distributsiya alohida shartnoma asosida amalga oshiriladi; u ariza berishda elektron imzolanadi. Daromad taqsimoti: ijodkor — {D.artistShare}%, leybl — {100 - D.artistShare}%. Shartnoma muddati — {D.termYears} yil, avtomatik uzaytiriladi.</p>
      <h2>5. To'lovlar</h2>
      <p>Daromad platformalar hisobotlari asosida hisoblanadi va chorakda bir marta kabinetga kiritiladi. Eng kam yechish miqdori — {fmtSum(D.minPayout)}. Bank to'lov komissiyalari qonunchilikka muvofiq hisoblanadi.</p>
      <h2>6. Javobgarlikni cheklash</h2>
      <p>Leybl platformalarning (Spotify, Apple Music va boshqalar) qarorlari, ularning ishlamay qolishi yoki relizni rad etishi uchun javobgar emas, lekin bunday holatlarda ijodkorga yordam beradi.</p>
      <h2>7. O'zgartirishlar</h2>
      <p>Shartlar o'zgarganda saytda e'lon qilinadi. O'zgarishdan keyin saytdan foydalanish yangi shartlarga rozilikni bildiradi.</p>
      </div>
    </InfoPage>
  )
}

export function PrivacyPage() {
  return (
    <InfoPage title="Maxfiylik siyosati">
      <LegalNote />
      <div data-no-i18n>
      <TemplateNote />
      <p className="info-meta">Oxirgi yangilanish: {updated}</p>
      <h2>1. Qanday ma'lumotlar yig'iladi</h2>
      <p>Akkaunt: ism, sahna nomi, email, telefon, parol (shifrlangan holda). Distributsiya: reliz ma'lumotlari, audio va muqova fayllari, elektron imzo. To'lov: karta turi, karta egasining ismi va karta raqamining oxirgi 4 raqami. Tinglash statistikasi: qaysi qo'shiq necha marta tinglangani.</p>
      <h2>2. Nima uchun ishlatiladi</h2>
      <p>Akkauntni yuritish, relizlarni platformalarga yetkazish, daromadni hisoblash va to'lash, bildirishnomalar yuborish hamda xizmat sifatini yaxshilash uchun.</p>
      <h2>3. Kimga beriladi</h2>
      <p>Reliz ma'lumotlari va fayllar faqat distributsiya uchun zarur bo'lgan hamkorlarga (distribyutor, raqamli platformalar) beriladi. Ma'lumotlar sotilmaydi va reklama uchun uzatilmaydi.</p>
      <h2>4. Saqlash</h2>
      <p>Ma'lumotlar xizmat ko'rsatish davomida va qonunchilik talab qilgan muddat saqlanadi. Akkaunt o'chirilganda shaxsiy ma'lumotlar o'chiriladi (moliyaviy hisobotlar qonunda belgilangan muddat saqlanadi).</p>
      <h2>5. Sizning huquqlaringiz</h2>
      <p>Ma'lumotlaringizni ko'rish, tuzatish va o'chirishni so'rashingiz mumkin. Buning uchun leybl bilan bog'laning.</p>
      <h2>6. Cookie va brauzer xotirasi</h2>
      <p>Sayt kirish holati, pleyer sozlamalari va sevimlilarni saqlash uchun brauzer xotirasidan (localStorage) foydalanadi.</p>
      </div>
    </InfoPage>
  )
}
