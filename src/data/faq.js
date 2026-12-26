// Savol-javoblar: /faq sahifasi, bosh sahifa va Google uchun (FAQPage) bitta manba
import { LABEL } from './label.js'
import { fmtSum } from '../dist/model.js'

const D = LABEL.distribution

export const FAQ = [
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

// Javoblar ruscha va inglizcha (savollar umumiy lug'atda)
export const ANS = {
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
