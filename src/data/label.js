// Leybl haqidagi ma'lumotlar — shu faylni to'ldiring, sayt o'zi ko'rsatadi.
// Bo'sh qoldirilgan maydonlar saytda chiqmaydi. Admin paneldagi "Sozlamalar" shu qiymatlarni ustidan yozadi.
import { loadOverrides } from '../admin/store.js'

export const LABEL = {
  name: 'Art Music',
  tagline: "O'zbekistonning katta musiqa leybli",
  about:
    "Art Music — o'zbek ijodkorlarini birlashtirgan musiqa leybli. Biz yozib olish, prodyuserlik, tarqatish va " +
    "targ'ibot bilan shug'ullanamiz. Leyblimiz katalogidagi barcha qo'shiqlarni shu saytda tinglash mumkin.",
  founded: '', // masalan: '2015'

  services: [
    { title: 'Yozib olish', text: "Studiyada yozish, aranjirovka, mixing va mastering." },
    { title: 'Prodyuserlik', text: "Qo'shiq g'oyasidan tayyor relizgacha — ijodkor bilan birga." },
    { title: 'Tarqatish', text: "Relizlarni Art Music va boshqa platformalarga chiqarish." },
    { title: "Targ'ibot", text: 'Klip, ijtimoiy tarmoqlar va kontsertlar orqali tanitish.' },
  ],

  contacts: {
    email: '', // masalan: 'info@artmusic.uz'
    demoEmail: '', // demo qo'shiqlar shu manzilga yuboriladi
    phone: '',
    address: '',
    telegram: '', // masalan: 'https://t.me/artmusic'
    instagram: '',
    youtube: '',
  },

  // Distributsiya: ijodkor relizini leybl orqali platformalarga chiqarish.
  // DIQQAT: shartnoma matni — NAMUNA. Saytda ishlatishdan oldin yurist tekshirib chiqishi kerak.
  distribution: {
    artistShare: 80, // ijodkor ulushi, % (qolgani — leybl)
    termYears: 1, // shartnoma muddati, yil
    reviewDays: 5, // ariza ko'rib chiqish muddati, ish kuni
    platforms: [
      'Spotify', 'Apple Music', 'YouTube Music', 'Yandex Music', 'VK Музыка', 'Deezer',
      'Amazon Music', 'TikTok', 'Instagram / Facebook', 'Shazam', 'Boom', 'Zvuk',
    ],
    // Reliz sahifasida (smart link) chiqadigan tugmalar — admin havolalarni kiritadi
    linkPlatforms: [
      ['spotify', 'Spotify'], ['apple', 'Apple Music'], ['youtube', 'YouTube Music'], ['yandex', 'Yandex Music'],
      ['vk', 'VK Музыка'], ['deezer', 'Deezer'], ['amazon', 'Amazon Music'], ['boom', 'Boom'], ['zvuk', 'Zvuk'],
    ],
    languages: ["O'zbekcha", 'Ruscha', 'Inglizcha', 'Tojikcha', 'Qozoqcha', 'Turkcha', "So'zsiz (instrumental)", 'Boshqa'],
    minPayout: 100000, // pul yechishning eng kam miqdori, so'm
    minLeadDays: 14, // chiqish sanasi kamida necha kun keyin bo'lishi tavsiya etiladi
  },
}

// Admin paneldan kiritilgan kontaktlar (demo — shu brauzerda saqlangan)
const ovLabel = typeof localStorage === 'undefined' ? {} : loadOverrides().label ?? {}
Object.assign(LABEL.contacts, ovLabel.contacts ?? {})
if (ovLabel.tagline) LABEL.tagline = ovLabel.tagline
if (ovLabel.about) LABEL.about = ovLabel.about
if (ovLabel.founded) LABEL.founded = ovLabel.founded
