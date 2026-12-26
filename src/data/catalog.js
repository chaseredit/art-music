// Katalog: faqat haqiqiy qo'shiqlar.
//  - public/music dagi fayllar (ro'yxat — music.json, `npm run music` bilan yangilanadi)
//  - ijodkorlar akkaunt orqali yuklagan qo'shiqlar (api.registerUpload, sayt ochilganda qo'shiladi)
// Pleylistlar va chartlar shu qo'shiqlardan avtomatik tuziladi (refreshPlaylists).

import MUSIC from './music.json'
import LISTENERS from './listeners.json'
import { SHOWCASE } from './showcase.js'
import LABEL_ARTISTS from './label-artists.json' // audio fayli hali yo'q qo'shiqlar shu yerda (id — YouTube kodi)
import COVERS from './covers.json' // scripts/make-covers.py yozadi
import { loadOverrides } from '../admin/store.js'
import { getPlays } from '../artist/accounts.js'

function mulberry32(seed) {
  return function () {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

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

const PALETTE_STEP = [40, 70, -50, 110, -90, 150]

export function coverStyle(seed, hue) {
  const r = mulberry32(seed * 7919 + 17)
  const h1 = hue ?? Math.floor(r() * 360)
  const h2 = (h1 + PALETTE_STEP[Math.floor(r() * PALETTE_STEP.length)] + 360) % 360
  const h3 = (h1 + 200 + Math.floor(r() * 60)) % 360
  return { h1, h2, h3, pattern: Math.floor(r() * 5) }
}

const fileUrl = (file) => `${import.meta.env.BASE_URL}music/${encodeURIComponent(file)}`

// Ijodkor logotiplari va bannerlari: public/artists/<nom>.jpg, <nom>-banner.jpg (Figma: "Art Music — ijodkorlar logotiplari").
// Admin panelda rasm qo'yilsa, o'sha ustun turadi.
const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
const ARTIST_LOGOS = new Set(['avelio', 'azaar', 'keexo', 'naara', 'rona', 'elira', 'elno', 'ethnoman', 'fr-music', 'halid', 'mzeed', 'mzeel', 'de-armas', 'no-name', 'norvix', 'nuvex', 'rivano', 'rooze', 'zakhid', 'zivert', 'zxeer'])
const NO_BANNER = new Set(['naara'])
const artistImg = (file) => `${import.meta.env.BASE_URL}artists/${file}.jpg`

// Oylik tinglovchilar: platformalardagi haqiqiy sonlarning umumiysi (listeners.json: [son, sahifa id])
const monthlyOf = (name) => {
  const l = LISTENERS.artists[name]
  return l?.yandex || l?.spotify ? (l.yandex?.[0] ?? 0) + (l.spotify?.[0] ?? 0) : undefined
}
const sourcesOf = (name) => [LISTENERS.artists[name]?.yandex && 'Yandex Musiqa', LISTENERS.artists[name]?.spotify && 'Spotify'].filter(Boolean).join(' + ')
const HAS_COVER = new Set(COVERS)
export const MIN_SUBS = 500 // YouTube obunachilari uchun shunday chegara
export const MIN_LISTENERS = 50 // bundan kichik son saytda ko'rsatilmaydi

export const artists = []
export const albums = []
export const tracks = []

// ---------- Leybl papkasidagi qo'shiqlar ----------
export const realTrackIds = []
if (MUSIC.length) {
  const realArtist = new Map()
  // O'z manzili (id) bor ijodkorlar: ra1, ra2... tartibiga ta'sir qilmaydi, shuning uchun eski havolalar o'zgarmaydi
  const own = [...SHOWCASE, ...LABEL_ARTISTS.map((a) => ({ ...a, label: 'PRIME Records' }))].map((s, i) => ({
    bio: `${s.name} — ${s.label ?? 'Art Music'} leybli ijodkori.`,
    ...s, listeners: 0, monthly: monthlyOf(s.name), sources: sourcesOf(s.name), youtube: LISTENERS.artists[s.name]?.youtube?.[0] ?? 0, verified: true,
    cover: { ...coverStyle(6000 + i, 270), src: artistImg(s.id) },
    ...(s.songs && { songs: s.songs.map((x) => ({ ...x, cover: { ...coverStyle(6100 + i, 270), src: `${import.meta.env.BASE_URL}covers/yt-${x.id}.webp` } })) }),
    ...(s.songs && { hero: { photo: `${import.meta.env.BASE_URL}artists/${s.id}-hero.webp`, word: `${import.meta.env.BASE_URL}artists/${s.id}-word.webp` } }),
    ...(s.videos && { art: Object.fromEntries(['word', 'cut', 'night'].map((k) => [k, `${import.meta.env.BASE_URL}artists/${s.id}-${k}.webp`])) }),
  }))
  own.forEach((a) => { realArtist.set(a.name, a); artists.push(a) })
  let ra = 0
  const artistById0 = (id) => artists.find((a) => a.id === id)
  const artistFor = (name, genre) => {
    if (!realArtist.has(name)) {
      const a = {
        id: `ra${++ra}`, name, genre, listeners: 0, monthly: monthlyOf(name), sources: sourcesOf(name), youtube: LISTENERS.artists[name]?.youtube?.[0] ?? 0, verified: true,
        bio: `${name} — Art Music leybli ijodkori.`,
        cover: { ...coverStyle(5000 + ra, 270), ...(ARTIST_LOGOS.has(slug(name)) && { src: artistImg(slug(name)) }) },
        ...(ARTIST_LOGOS.has(slug(name)) && !NO_BANNER.has(slug(name)) && { banner: artistImg(`${slug(name)}-banner`) }),
      }
      realArtist.set(name, a)
      artists.push(a)
    }
    return realArtist.get(name)
  }
  // Har bir ijodkor papkasi = bitta reliz (albom), ijodkor sahifasida chiqadi
  const albumFor = new Map()
  MUSIC.forEach((m, i) => {
    const ids = m.artist.split(/\s*,\s*/).filter(Boolean).map((n) => artistFor(n, m.genre).id)
    const owner = artistById0(ids[0])
    const key = m.album || owner.name
    if (!albumFor.has(key)) {
      const al = {
        id: `al-${owner.id}`, title: key, artistId: owner.id, genre: m.genre, year: 2026, type: 'Albom',
        cover: { ...coverStyle(4242 + albumFor.size * 31, 270), ...(owner.cover.src && { src: owner.cover.src }) }, trackIds: [],
      }
      albumFor.set(key, al)
      albums.push(al)
    }
    const album = albumFor.get(key)
    const id = m.file.replace(/\.[^.]+$/, '')
    const t = {
      id, title: m.title, artistIds: ids, albumId: album.id, genre: m.genre,
      duration: m.duration ?? 180, plays: getPlays(id), year: 2026, real: true,
      cover: HAS_COVER.has(id) ? { ...album.cover, src: `${import.meta.env.BASE_URL}covers/${encodeURIComponent(id)}.webp` } : album.cover,
      audio: fileUrl(m.file),
    }
    tracks.push(t)
    album.trackIds.push(t.id)
    realTrackIds.push(t.id)
  })
}

// Admin paneldagi tahrirlar: e'lon qilingan (site-data.json) + shu brauzerdagi qoralama
export const imgUrl = (v) => (v && !/^(data:|https?:|blob:|\/)/.test(v) ? `${import.meta.env.BASE_URL}${v}` : v)
const OV = typeof localStorage === 'undefined' ? { tracks: {}, artists: {}, albums: {} } : loadOverrides()
for (const t of tracks) {
  const o = OV.tracks?.[t.id]
  if (!o) continue
  const { cover, ...rest } = o
  Object.assign(t, rest)
  if (cover) t.cover = { ...(t.cover ?? {}), src: imgUrl(cover) }
}
for (const a of artists) {
  const o = OV.artists?.[a.id]
  if (!o) continue
  const { photo, banner, ...rest } = o
  Object.assign(a, rest)
  if (photo) a.cover = { ...a.cover, src: imgUrl(photo) }
  if (banner) a.banner = imgUrl(banner)
}
for (const al of albums) {
  const o = OV.albums?.[al.id]
  if (!o) continue
  if (o.title) al.title = o.title
  if (o.cover) {
    al.cover = { ...al.cover, src: imgUrl(o.cover) }
    for (const id of al.trackIds) { const t = tracks.find((x) => x.id === id); if (t && !OV.tracks?.[id]?.cover) t.cover = al.cover }
  }
}
// Yashirilganlar saytda ko'rinmaydi (ijodkor yashirilsa — uning qo'shiqlari ham)
export const hiddenArtistList = artists.filter((a) => a.hidden).map((a) => ({ id: a.id, name: a.name }))
const hiddenArtists = new Set(hiddenArtistList.map((a) => a.id))
const isHidden = (t) => t.hidden || hiddenArtists.has(t.artistIds[0])
for (let i = tracks.length - 1; i >= 0; i--) if (isHidden(tracks[i])) tracks.splice(i, 1)
for (let i = artists.length - 1; i >= 0; i--) if (artists[i].hidden) artists.splice(i, 1)
const visible = new Set(tracks.map((t) => t.id))
for (const al of albums) al.trackIds = al.trackIds.filter((id) => visible.has(id))
for (let i = albums.length - 1; i >= 0; i--) if (!albums[i].trackIds.length) albums.splice(i, 1)
for (let i = realTrackIds.length - 1; i >= 0; i--) if (!visible.has(realTrackIds[i])) realTrackIds.splice(i, 1)
// Admin uchun: yashirilganlarni ham ko'rsatish (qayta ochish uchun)
export const hiddenTracks = MUSIC.map((m) => { const id = m.file.replace(/\.[^.]+$/, ''); return { id, title: OV.tracks?.[id]?.title ?? m.title, artist: m.artist } }).filter((t) => !visible.has(t.id))

export const trackById = new Map(tracks.map((t) => [t.id, t]))
export const artistById = new Map(artists.map((a) => [a.id, a]))
export const albumById = new Map(albums.map((a) => [a.id, a]))
export const genreById = new Map(GENRES.map((g) => [g.id, g]))

// ---------- Pleylistlar (qo'shiqlar o'zgarganda qayta tuziladi) ----------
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

export const playlists = []
export const playlistById = new Map()

// Pleylist muqovasi: yozuvsiz qora-oq foto, nomi ustidan yoziladi (bare)
const plCover = (i, hue) => ({ ...coverStyle(9000 + i, hue), bare: true, src: `${import.meta.env.BASE_URL}covers/pl-${i % 24}.webp` })

export function refreshPlaylists() {
  // platformadagi son bo'lmasa — saytning o'zida tinglangan soni
  for (const a of artists) a.listeners = a.monthly ?? tracks.reduce((s, t) => s + (t.artistIds.includes(a.id) ? t.plays || 0 : 0), 0)

  const byPlays = [...tracks].sort((a, b) => b.plays - a.plays)
  const newest = [...tracks].sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? '') || b.year - a.year)
  const list = [
    { id: 'fresh', title: 'Art Music tanlovi', kind: 'chart', desc: "Leybl yuklagan eng yangi qo'shiqlar", cover: plCover(0, 270), trackIds: [...realTrackIds] },
    { id: 'top100', title: 'Top 100', kind: 'chart', desc: "Art Music'da eng ko'p tinglanayotgan qo'shiqlar", cover: plCover(1, 270), trackIds: byPlays.slice(0, 100).map((t) => t.id) },
    { id: 'new', title: "Yangi qo'shiqlar", kind: 'chart', desc: "Eng so'nggi yuklangan qo'shiqlar", cover: plCover(2, 270), trackIds: newest.slice(0, 60).map((t) => t.id) },
    ...MOODS.map((m, i) => ({
      id: m.id, title: m.title, kind: 'mood', desc: m.desc, cover: plCover(3 + i, m.hue),
      trackIds: tracks.filter((t) => m.genres.includes(t.genre)).map((t) => t.id),
    })),
    ...GENRES.map((g, i) => ({
      id: `best-${g.id}`, title: `Eng yaxshi: ${g.name}`, kind: 'genre', desc: g.desc, cover: plCover(12 + i, g.hue),
      trackIds: byPlays.filter((t) => t.genre === g.id).slice(0, 50).map((t) => t.id),
    })),
  ].filter((p) => p.trackIds.length) // bo'sh pleylist ko'rsatilmaydi

  playlists.length = 0
  playlists.push(...list)
  playlistById.clear()
  for (const p of playlists) playlistById.set(p.id, p)
}
refreshPlaylists()

// Jonli hisob: yangi qo'shiq/ijodkor qo'shilsa ham to'g'ri chiqadi
export const STATS = {
  get tracks() { return tracks.length },
  get artists() { return artists.length },
  get albums() { return albums.length },
  genres: GENRES.length,
}
