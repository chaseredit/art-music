import { useState } from 'react'
import { Link } from 'react-router-dom'
import { LABEL } from '../data/label.js'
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

const FAQ = [
  ['Distributsiya qancha turadi?', `Oldindan to'lov olinmaydi. Platformalardan tushgan sof daromadning ${D.artistShare}% qismi sizga, ${100 - D.artistShare}% qismi leyblga tegishli.`],
  ['Qaysi platformalarga chiqaramiz?', `${D.platforms.join(', ')}. Ariza berishda keraklilarini tanlaysiz.`],
  ['Ariza qancha vaqtda ko\'rib chiqiladi?', `${D.reviewDays} ish kuni ichida. Tasdiqlangach reliz platformalarga yuboriladi — ular odatda 2–7 kunda chiqaradi. Shuning uchun chiqish sanasini kamida ${D.minLeadDays} kun keyinga qo'ying.`],
  ['Qanday fayllar kerak?', 'Audio: WAV, 16 yoki 24-bit, kamida 44,1 kHz (MP3 qabul qilinadi, lekin sifat pasayadi). Muqova: 3000×3000 px kvadrat, JPG yoki PNG; havola, QR kod, ijtimoiy tarmoq nomi va platforma logotiplari bo\'lmasligi kerak.'],
  ['ISRC va UPC nima? Menda yo\'q bo\'lsa-chi?', 'ISRC — har bir trekning xalqaro kodi, UPC — relizning shtrix-kodi. Agar sizda yo\'q bo\'lsa, maydonlarni bo\'sh qoldiring — leybl ularni beradi.'],
  ['Daromad qachon va qanday to\'lanadi?', `Platformalar hisobotni har chorakda beradi; leybl uni kabinetingizdagi «Daromad» bo'limiga kiritadi. Balans ${fmtSum(D.minPayout)}dan oshgach, Uzcard, Humo yoki Visa kartaga yechish so'rovini yuborasiz.`],
  ['Feat yoki prodyuser bilan daromadni qanday bo\'lishaman?', 'Arizaning «Ulush va platformalar» qadamida har bir ishtirokchining foizini kiriting (jami 100%). Ijodkor ulushi shu nisbatda taqsimlanadi.'],
  ['Ariza rad etilsa yoki tuzatish so\'ralsa-chi?', 'Kabinetingizda leybl izohi chiqadi. «Tuzatish» tugmasi orqali arizani tahrirlab, o\'sha raqam bilan qayta yuborasiz.'],
  ['Relizni platformalardan olib tashlash mumkinmi?', 'Ha. Kabinetdagi reliz → «Batafsil» → «Olib tashlashni so\'rash». Leybl buni 14 kun ichida bajaradi.'],
  ['Boshqa ijodkorning qo\'shig\'ini (cover) chiqarsam bo\'ladimi?', 'Faqat mualliflik huquqi egasining yozma ruxsati bo\'lsa. Ruxsatsiz cover, remiks yoki sampl ishlatilgan relizlar rad etiladi.'],
]

// FAQ javoblari ruscha va inglizcha (savollar umumiy lug'atda)
const ANS = {
  ru: () => [
    `Предоплаты нет. Из чистого дохода с платформ ${D.artistShare}% — ваши, ${100 - D.artistShare}% — лейблу.`,
    `${D.platforms.join(', ')}. Нужные выбираете при подаче заявки.`,
    `В течение ${D.reviewDays} рабочих дней. После одобрения релиз отправляется на платформы — обычно они публикуют его за 2–7 дней, поэтому ставьте дату выхода минимум через ${D.minLeadDays} дней.`,
    'Аудио: WAV, 16 или 24 бит, от 44,1 кГц (MP3 принимается, но качество ниже). Обложка: квадрат 3000×3000 px, JPG или PNG; без ссылок, QR-кодов, никнеймов соцсетей и логотипов платформ.',
    'ISRC — международный код трека, UPC — штрихкод релиза. Если их нет, оставьте поля пустыми — лейбл выдаст коды.',
    `Платформы присылают отчёты раз в квартал; лейбл вносит их в раздел «Доход» вашего кабинета. Когда баланс превысит ${fmtSum(D.minPayout)}, отправьте запрос на вывод на карту Uzcard, Humo или Visa.`,
    'На шаге «Доли и платформы» укажите процент каждого участника (в сумме 100%). Доля артиста делится в этой пропорции.',
    'В кабинете появится комментарий лейбла. Нажмите «Исправить», отредактируйте заявку и отправьте её повторно под тем же номером.',
    'Да. В кабинете: релиз → «Подробнее» → «Запросить удаление». Лейбл выполнит это в течение 14 дней.',
    'Только с письменного разрешения правообладателя. Релизы с каверами, ремиксами или семплами без разрешения отклоняются.',
  ],
  en: () => [
    `No upfront fees. You keep ${D.artistShare}% of net platform revenue; the label keeps ${100 - D.artistShare}%.`,
    `${D.platforms.join(', ')}. You choose the ones you need when you apply.`,
    `Within ${D.reviewDays} business days. Once approved, the release is sent to platforms — they usually publish within 2–7 days, so set the release date at least ${D.minLeadDays} days ahead.`,
    'Audio: WAV, 16 or 24-bit, at least 44.1 kHz (MP3 is accepted but lower quality). Cover: 3000×3000 px square, JPG or PNG; no links, QR codes, social handles or platform logos.',
    'ISRC is the international code of a track, UPC is the barcode of a release. If you don’t have them, leave the fields empty — the label will assign them.',
    `Platforms report quarterly; the label adds the reports to the «Earnings» section of your studio. Once your balance exceeds ${fmtSum(D.minPayout)}, request a payout to an Uzcard, Humo or Visa card.`,
    'In the «Splits and platforms» step enter each participant’s percentage (100% in total). The artist share is divided in that ratio.',
    'A note from the label appears in your studio. Press «Fix», edit the application and resubmit it under the same number.',
    'Yes. In your studio: release → «Details» → «Request takedown». The label completes it within 14 days.',
    'Only with written permission from the rights holder. Releases with unlicensed covers, remixes or samples are rejected.',
  ],
}

export function FaqPage() {
  const { lang } = usePrefs()
  const answers = ANS[lang]?.()
  const [open, setOpen] = useState(0)
  return (
    <InfoPage title="Ko'p beriladigan savollar">
      <div className="faq">
        {FAQ.map(([q, a], i) => (
          <div key={q} className={`faq-item${open === i ? ' open' : ''}`}>
            <button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>{q}<span>{open === i ? '−' : '+'}</span></button>
            {open === i && <p data-no-i18n>{answers?.[i] ?? a}</p>}
          </div>
        ))}
      </div>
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
