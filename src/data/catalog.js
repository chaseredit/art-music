// Demo katalog: ~5000+ trek, 320 ijodkor, albomlar, janrlar va pleylistlar.
// Hammasi deterministik (bir xil seed — har safar bir xil natija).
// Haqiqiy backend tayyor bo'lganda shu modul o'rniga API'dan ma'lumot keladi —
// qolgan kod faqat `api.js` funksiyalarini ishlatadi.

import MUSIC from './music.json'
import { loadOverrides } from '../admin/store.js'

function mulberry32(seed) {
  return function () {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const rand = mulberry32(20261204)
const pick = (arr) => arr[Math.floor(rand() * arr.length)]
const int = (min, max) => Math.floor(rand() * (max - min + 1)) + min

export const GENRES = [
  { id: 'uzpop', name: "O'zbek pop", hue: 275, desc: 'Eng mashhur zamonaviy qo\'shiqlar' },
  { id: 'estrada', name: 'Estrada', hue: 320, desc: "Sevimli estrada xonandalari" },
  { id: 'rap', name: 'Rep va hip-hop', hue: 250, desc: "Ko'cha ritmlari va kuchli so'zlar" },
  { id: 'maqom', name: 'Maqom va mumtoz', hue: 35, desc: 'Shashmaqomdan bugungacha' },
  { id: 'folk', name: 'Xalq qo\'shiqlari', hue: 15, desc: 'Ota-bobolar ohangi' },
  { id: 'rock', name: 'Rok', hue: 350, desc: 'Gitara, baraban va energiya' },
  { id: 'electronic', name: 'Elektron', hue: 190, desc: 'Klub va festival ritmlari' },
  { id: 'lofi', name: 'Lo-fi va chill', hue: 230, desc: "O'qish va dam olish uchun" },
  { id: 'jazz', name: 'Jaz', hue: 45, desc: 'Saksofon, kontrabas, improvizatsiya' },
  { id: 'rnb', name: 'R&B va soul', hue: 300, desc: 'Yumshoq va samimiy ovozlar' },
  { id: 'instrumental', name: 'Instrumental', hue: 160, desc: "So'zsiz musiqa" },
  { id: 'kids', name: 'Bolalar uchun', hue: 95, desc: "Kichkintoylar uchun qo'shiqlar" },
]

const FIRST = [
  'Aziz', 'Dilnoza', 'Jasur', 'Malika', 'Sardor', 'Nigora', 'Bekzod', 'Shahzoda', 'Otabek', 'Madina',
  'Rustam', 'Kamola', 'Javlon', 'Sevara', "Ulug'bek", 'Lola', 'Farrux', 'Zarina', 'Shoxrux', 'Gulnora',
  'Temur', 'Nilufar', 'Sanjar', 'Yulduz', 'Akmal', 'Feruza', 'Doston', 'Mohira', 'Islom', 'Laylo',
  'Asal', 'Behruz', 'Diyora', 'Elyor', 'Hilola', 'Jahongir', 'Komila', 'Mirjalol', 'Oydin', 'Sherzod',
]
const LAST = [
  'Karimov', 'Rahimova', 'Toshmatov', 'Yusupova', 'Nazarov', 'Aliyeva', 'Ergashev', 'Sobirova', 'Qodirov', 'Hamidova',
  'Mirzayev', 'Usmonova', 'Jo\'rayev', 'Xolmatova', 'Sharipov', 'Ismoilova', 'Tursunov', 'Abdullayeva', 'Rasulov', 'Saidova',
]
const STAGE = [
  'Aura', 'Sabo', 'Nur', 'Tunda', 'Ohang', 'Navo', 'Sado', 'Kamalak', 'Samo', 'Bahor', 'Afsona', 'Parvoz',
  'Shamol', 'Visol', 'Oydin', 'Zenit', 'Orbita', 'Mehvar', 'Ufq', 'Sarob', 'Ritm', 'Xayol', 'Nafas', 'Kumush',
]
const BAND_SUFFIX = [' guruhi', ' Band', ' Project', ' Trio', ' Ansambli', ' Crew', '']

const ADJ = [
  'Oq', "Ko'k", 'Shirin', 'Yangi', 'Oxirgi', 'Birinchi', 'Sokin', 'Olis', 'Yorqin', 'Qaynoq',
  'Sehrli', 'Mangu', "Yolg'iz", 'Baland', 'Tungi', 'Bahoriy', 'Oltin', 'Kumush', 'Yashil', 'Erkin',
]
const NOUN = [
  'Bahor', 'Sevgi', 'Yulduzlar', 'Tun', 'Shahar', "Yo'llar", 'Orzular', "Ko'zlaring", 'Ona', 'Vatan',
  'Samarqand', 'Buxoro', 'Toshkent', 'Shamol', "Yomg'ir", 'Quyosh', 'Oydin', "Sog'inch", 'Baxt', "Do'stlar",
  'Yoshlik', 'Kuz', 'Qor', 'Dengiz', "Bog'", 'Gullar', 'Sahro', 'Tong', 'Yurak', 'Visol',
  'Hijron', 'Umid', 'Parvoz', 'Raqs', 'Navo', 'Kamalak', 'Afsona', 'Xotira', 'Daryo', "Tog'lar",
  'Lahza', 'Ovoz', 'Nafas', 'Sir', 'Kecha', 'Bayram', 'Qanot', 'Chiroq', 'Ufq', 'Bulut',
]
const PHRASE = [
  'Sen bilan', 'Qaytib kel', 'Kutaman', 'Unutma meni', 'Yana bir bor', 'Faqat sen', 'Hech kimga aytma',
  'Bir umr', 'Uyga qaytamiz', "Yur, ketdik", 'Jim bo\'l', 'Raqsga tush', 'Shu kecha', 'Esingdami',
  'Yuragim', 'Mendan uzoq', 'Hammasi yaxshi', 'Ertaga', "Ko'zingga qara", 'Yonimda qol',
]
const SUFFIX = ['', '', '', '', '', '', ' (Remix)', ' (Live)', ' (Akustik)', ' (Radio Edit)']
const ALBUM_WORDS = [
  'Xotiralar', 'Yangi davr', 'Ikkinchi nafas', 'Kechki shahar', 'Ildizlar', 'Ufq ortida', "Yo'l", 'Ranglar',
  'Sukunat', 'Birinchi qadam', 'Yulduzli tun', 'Mening dunyom', 'Oltin kuz', 'Qaytish', 'Hikoyalar', 'Olov',
]

const PALETTE_STEP = [40, 70, -50, 110, -90, 150]

function trackTitle() {
  const r = rand()
  let base
  if (r < 0.35) base = pick(NOUN)
  else if (r < 0.65) base = `${pick(ADJ)} ${pick(NOUN).toLowerCase()}`
  else if (r < 0.9) base = pick(PHRASE)
  else base = `${pick(NOUN)} va ${pick(NOUN).toLowerCase()}`
  return base + pick(SUFFIX)
}

function artistName(i) {
  const r = rand()
  if (r < 0.55) return `${pick(FIRST)} ${pick(LAST)}`
  if (r < 0.8) return pick(STAGE) + (i % 3 === 0 ? ` ${pick(FIRST)}` : '')
  return pick(STAGE) + pick(BAND_SUFFIX)
}

export function coverStyle(seed, hue) {
  const r = mulberry32(seed * 7919 + 17)
  const h1 = hue ?? Math.floor(r() * 360)
  const h2 = (h1 + PALETTE_STEP[Math.floor(r() * PALETTE_STEP.length)] + 360) % 360
  const h3 = (h1 + 200 + Math.floor(r() * 60)) % 360
  return { h1, h2, h3, pattern: Math.floor(r() * 5) }
}

// Haqiqiy audio: public/music dagi fayllar (ro'yxat — music.json, `npm run music` bilan yangilanadi).
// Demo treklar ham shu fayllarni navbatma-navbat chaladi.
const fileUrl = (file) => `${import.meta.env.BASE_URL}music/${encodeURIComponent(file)}`
const demoFile = (n) => (MUSIC.length ? MUSIC[n % MUSIC.length] : null)
const audioUrl = (n) => (demoFile(n) ? fileUrl(demoFile(n).file) : null)

export const artists = []
export const albums = []
export const tracks = []

const usedNames = new Set()
for (let i = 0; i < 320; i++) {
  let name = artistName(i)
  while (usedNames.has(name)) name = artistName(i)
  usedNames.add(name)
  const genre = GENRES[i % GENRES.length].id
  artists.push({
    id: `a${i + 1}`,
    name,
    genre,
    listeners: int(1200, 2_400_000),
    verified: rand() < 0.35,
    bio: `${name} — ${GENRES.find((g) => g.id === genre).name.toLowerCase()} yo'nalishidagi ijodkor. Art Music leybli ijodkori.`,
    cover: coverStyle(i + 1000),
  })
}

let trackN = 0
for (const artist of artists) {
  const albumCount = int(1, 3)
  for (let a = 0; a < albumCount; a++) {
    const year = int(2008, 2026)
    const single = rand() < 0.2
    const count = single ? int(1, 3) : int(6, 14)
    const album = {
      id: `al${albums.length + 1}`,
      title: single ? trackTitle().replace(/ \(.*\)$/, '') : pick(ALBUM_WORDS) + (rand() < 0.2 ? ` ${int(2, 3)}` : ''),
      artistId: artist.id,
      genre: rand() < 0.8 ? artist.genre : pick(GENRES).id,
      year,
      type: single ? 'Singl' : count < 8 ? 'EP' : 'Albom',
      cover: coverStyle(albums.length + 1, rand() < 0.5 ? GENRES.find((g) => g.id === artist.genre).hue + int(-25, 25) : undefined),
      trackIds: [],
    }
    for (let t = 0; t < count; t++) {
      const feat = rand() < 0.12 ? pick(artists) : null
      const track = {
        id: `t${++trackN}`,
        title: trackTitle(),
        artistIds: feat && feat.id !== artist.id ? [artist.id, feat.id] : [artist.id],
        albumId: album.id,
        genre: album.genre,
        duration: int(128, 312),
        plays: Math.floor(Math.pow(rand(), 3) * 9_000_000) + int(300, 4000),
        year,
        audio: audioUrl(trackN),
      }
      if (single && t === 0) track.title = album.title
      tracks.push(track)
      album.trackIds.push(track.id)
    }
    albums.push(album)
  }
}

// Katalogni 5000 dan oshirish uchun yetishmagan bo'lsa — kolleksiyalar qo'shamiz
while (tracks.length < 5200) {
  const artist = pick(artists)
  const album = {
    id: `al${albums.length + 1}`,
    title: `${pick(ALBUM_WORDS)} (Deluxe)`,
    artistId: artist.id,
    genre: artist.genre,
    year: int(2015, 2026),
    type: 'Albom',
    cover: coverStyle(albums.length + 1),
    trackIds: [],
  }
  for (let t = 0; t < 10; t++) {
    const track = {
      id: `t${++trackN}`,
      title: trackTitle(),
      artistIds: [artist.id],
      albumId: album.id,
      genre: album.genre,
      duration: int(128, 312),
      plays: Math.floor(Math.pow(rand(), 3) * 9_000_000) + int(300, 4000),
      year: album.year,
      audio: audioUrl(trackN),
    }
    tracks.push(track)
    album.trackIds.push(track.id)
  }
  albums.push(album)
}

// Demo treklar davomiyligi o'zi chalayotgan faylga mos bo'lsin
tracks.forEach((t, i) => { const f = demoFile(i + 1); if (f?.duration) t.duration = f.duration })

// ---------- Leybl yuklagan haqiqiy qo'shiqlar ----------
export const realTrackIds = []
if (MUSIC.length) {
  const realArtist = new Map()
  const artistFor = (name, genre) => {
    if (!realArtist.has(name)) {
      const a = {
        id: `ra${realArtist.size + 1}`, name, genre, listeners: 0, verified: true,
        bio: `${name} — Art Music leybli ijodkori.`, cover: coverStyle(5000 + realArtist.size, 270),
      }
      realArtist.set(name, a)
      artists.unshift(a)
    }
    return realArtist.get(name)
  }
  const label = artistFor('Art Music', 'uzpop')
  const album = {
    id: 'al-new', title: "Yangi qo'shiqlar", artistId: label.id, genre: 'uzpop', year: 2026, type: 'Albom',
    cover: coverStyle(4242, 275), trackIds: [],
  }
  MUSIC.forEach((m, i) => {
    const ids = m.artist.split(/s*,s*/).map((n) => artistFor(n, m.genre).id)
    const t = {
      id: `r${i + 1}`, title: m.title, artistIds: ids, albumId: album.id, genre: m.genre,
      duration: m.duration ?? 180, plays: 9_900_000 - i * 37_000, year: 2026, real: true,
      cover: coverStyle(6000 + i * 13), // har bir qo'shiqning o'z muqovasi
      audio: fileUrl(m.file),
    }
    tracks.unshift(t)
    album.trackIds.push(t.id)
    realTrackIds.push(t.id)
  })
  for (const a of realArtist.values()) a.listeners = 50_000 + tracks.filter((t) => t.real && t.artistIds.includes(a.id)).length * 120_000
  albums.unshift(album)
}

// Admin paneldagi tahrirlar (demo — shu brauzerda saqlangan)
const OV = typeof localStorage === 'undefined' ? { tracks: {}, artists: {} } : loadOverrides()
for (const t of tracks) if (OV.tracks?.[t.id]) Object.assign(t, OV.tracks[t.id])
for (const a of artists) if (OV.artists?.[a.id]) Object.assign(a, OV.artists[a.id])

export const trackById = new Map(tracks.map((t) => [t.id, t]))
export const artistById = new Map(artists.map((a) => [a.id, a]))
export const albumById = new Map(albums.map((a) => [a.id, a]))
export const genreById = new Map(GENRES.map((g) => [g.id, g]))

// ---------- Kuratorlik pleylistlari ----------
const byPlays = [...tracks].sort((a, b) => b.plays - a.plays)
const byYear = [...tracks].sort((a, b) => b.year - a.year || b.plays - a.plays)

function sample(list, n, seed) {
  const r = mulberry32(seed)
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy.slice(0, n)
}

const MOODS = [
  { id: 'road', title: "Yo'l uchun", desc: 'Uzoq yo\'lda hamroh qo\'shiqlar', genres: ['uzpop', 'rock', 'electronic', 'estrada'], hue: 20 },
  { id: 'focus', title: 'Diqqat', desc: "O'qish va ish uchun sokin fon", genres: ['lofi', 'instrumental', 'jazz'], hue: 210 },
  { id: 'night', title: 'Tungi shahar', desc: 'Kechki sayr kayfiyati', genres: ['rnb', 'lofi', 'electronic'], hue: 255 },
  { id: 'sport', title: 'Sport', desc: 'Mashg\'ulot uchun energiya', genres: ['rap', 'electronic', 'rock'], hue: 0 },
  { id: 'love', title: 'Sevgi haqida', desc: 'Yurakdan yurakka', genres: ['estrada', 'uzpop', 'rnb'], hue: 330 },
  { id: 'wedding', title: "To'y-bayram", desc: 'Davrani qizdiradigan qo\'shiqlar', genres: ['uzpop', 'estrada', 'folk'], hue: 40 },
  { id: 'roots', title: 'Ildizlar', desc: 'Maqom va xalq durdonalari', genres: ['maqom', 'folk'], hue: 28 },
  { id: 'calm', title: 'Dam olish', desc: 'Tinchlantiruvchi ohanglar', genres: ['instrumental', 'lofi', 'jazz'], hue: 170 },
]

export const playlists = [
  ...(realTrackIds.length ? [{
    id: 'fresh', title: "Art Music tanlovi", kind: 'chart', desc: "Leybl yuklagan eng yangi qo'shiqlar",
    cover: coverStyle(9000, 280), trackIds: [...realTrackIds],
  }] : []),
  {
    id: 'top100', title: 'Top 100', kind: 'chart', desc: "Art Music'da eng ko'p tinglanayotgan qo'shiqlar",
    cover: coverStyle(9001, 272), trackIds: byPlays.slice(0, 100).map((t) => t.id),
  },
  {
    id: 'new', title: 'Yangi qo\'shiqlar', kind: 'chart', desc: 'Shu yil chiqqan eng so\'nggi treklar',
    cover: coverStyle(9002, 300), trackIds: byYear.slice(0, 60).map((t) => t.id),
  },
  {
    id: 'viral', title: 'Ommabop', kind: 'chart', desc: 'Hamma tinglayotgan qo\'shiqlar',
    cover: coverStyle(9003, 320), trackIds: sample(byPlays.slice(0, 600), 50, 33).map((t) => t.id),
  },
  ...MOODS.map((m, i) => ({
    id: m.id, title: m.title, kind: 'mood', desc: m.desc,
    cover: coverStyle(9100 + i, m.hue),
    trackIds: sample(tracks.filter((t) => m.genres.includes(t.genre)), 45, 100 + i).map((t) => t.id),
  })),
  ...GENRES.map((g, i) => ({
    id: `best-${g.id}`, title: `Eng yaxshi: ${g.name}`, kind: 'genre', desc: g.desc,
    cover: coverStyle(9200 + i, g.hue),
    trackIds: tracks.filter((t) => t.genre === g.id).sort((a, b) => b.plays - a.plays).slice(0, 50).map((t) => t.id),
  })),
]
export const playlistById = new Map(playlists.map((p) => [p.id, p]))

export const STATS = {
  tracks: tracks.length,
  artists: artists.length,
  albums: albums.length,
  genres: GENRES.length,
}
