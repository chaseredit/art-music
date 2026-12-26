// Har bir sahifaning sarlavhasi, tavsifi va Google uchun ma'lumoti — bitta manba.
//  - brauzerda: applySeo() sahifa almashganda <head> ni yangilaydi
//  - build paytida: scripts/prerender.mjs shu funksiyalar bilan har sahifaga alohida HTML yozadi
import { GENRES, albums, artists, playlists, trackById, artistById, albumById, playlistById, genreById, tracks } from './data/catalog.js'
import { FAQ } from './data/faq.js'
import { LABEL } from './data/label.js'

const D = LABEL.distribution
const HOME_TITLE = 'Musiqa distributsiyasi va leybl | Art Music'
const HOME_DESC = () => `Qo'shig'ingizni ${D.platforms.slice(0, 4).join(', ')} va boshqa platformalarga chiqaring. Oldindan to'lov yo'q, daromadning ${D.artistShare}% sizniki, javob ${D.reviewDays} ish kunida.`

const STATIC = {
  '/': [HOME_TITLE, HOME_DESC],
  '/music': ['Musiqa tinglash', () => `Art Music katalogi: ${tracks.length} ta qo'shiq va ${artists.length} ijodkor. Yangi relizlar, pleylistlar va janrlar.`],
  '/artists': ['Ijodkorlar', () => `Art Music leyblining ${artists.length} ijodkori: qo'shiqlari, relizlari va sahifalari.`],
  '/releases': ['Relizlar', () => 'Art Music leyblining albomlari va yangi relizlari.'],
  '/genres': ['Janrlar', () => "Qo'shiqlarni janr bo'yicha tinglang: elektron, pop, rep, lo-fi va boshqalar."],
  '/tracks': ['Barcha treklar', () => `Art Music katalogidagi barcha ${tracks.length} ta qo'shiq.`],
  '/label': ['Leybl haqida', () => LABEL.about],
  '/distribution': ['Ariza topshirish', () => `Relizingizni ${D.platforms.slice(0, 5).join(', ')} va boshqa platformalarga chiqarish uchun onlayn ariza. Shartnomani saytda elektron imzolaysiz.`],
  '/demo': ['Demo yuborish', () => "Qo'shig'ingizni Art Music leybliga yuboring."],
  '/faq': ["Ko'p beriladigan savollar", () => "Distributsiya, to'lovlar, ISRC va UPC, muqova va audio talablari haqida javoblar."],
  '/terms': ['Foydalanish shartlari', () => 'Art Music saytidan foydalanish shartlari.'],
  '/privacy': ['Maxfiylik siyosati', () => 'Art Music maxfiylik siyosati.'],
}
// Qidiruvda chiqmaydigan (shaxsiy yoki bo'sh) sahifalar
const PRIVATE = { '/search': 'Qidiruv', '/library': 'Kutubxonam', '/login': 'Ijodkor kirishi', '/signup': "Ro'yxatdan o'tish", '/studio': 'Ijodkor kabineti', '/admin': 'Admin panel' }

const names = (t) => t.artistIds.map((id) => artistById.get(id)?.name).filter(Boolean).join(', ')
const iso = (s) => `PT${Math.floor(s / 60)}M${Math.round(s % 60)}S`
const song = (t) => ({ '@type': 'MusicRecording', name: t.title, byArtist: { '@type': 'MusicGroup', name: names(t) }, duration: iso(t.duration) })
const of = (ids) => ids.map((id) => trackById.get(id)).filter(Boolean)

// { title, desc, index, image?, heading, songs?, ld?(url) }
export function seoFor(pathname) {
  const path = decodeURI(pathname).replace(/\/+$/, '') || '/'
  const st = STATIC[path]
  if (st) {
    const out = { title: path === '/' ? st[0] : `${st[0]} | Art Music`, heading: path === '/' ? 'Musiqa distributsiyasi va leybl' : st[0], desc: st[1](), index: true }
    if (path === '/') out.ld = (url) => ({ '@type': 'Organization', name: LABEL.name, url, logo: `${url}logo.png`, description: LABEL.about })
    if (path === '/faq') out.ld = () => ({ '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) })
    return out
  }
  const [, kind, id] = path.split('/')
  if (kind === 'artist' && artistById.has(id)) {
    const a = artistById.get(id)
    const extra = [...(a.videos ?? []), ...(a.songs ?? [])].map((v) => ({ ...v, artistIds: [id] }))
    const songs = [...tracks.filter((t) => t.artistIds.includes(id) && !extra.some((x) => x.title === t.title)), ...extra]
    return {
      title: `${a.name} — barcha qo'shiqlari | Art Music`, heading: a.name, image: a.cover?.src, songs, index: songs.length > 0,
      desc: `${a.name}: ${songs.length} ta qo'shiq. ${songs.slice(0, 4).map((t) => t.title).join(', ')}. ${a.videos ? "Rasmiy kliplari Art Music'da." : "Art Music leybli."}`,
      ld: (url) => ({ '@type': 'MusicGroup', name: a.name, url, genre: genreById.get(a.genre)?.name, track: songs.slice(0, 20).map(song) }),
    }
  }
  if (kind === 'album' && albumById.has(id)) {
    const al = albumById.get(id)
    const by = artistById.get(al.artistId)?.name ?? ''
    const songs = of(al.trackIds)
    const name = al.title === by ? `${by} — albom` : `${al.title} — ${by}`
    return {
      title: `${name} | Art Music`, heading: name, image: al.cover?.src, songs, index: songs.length > 0,
      desc: `${name}, ${al.year}. ${songs.length} ta qo'shiq: ${songs.slice(0, 4).map((t) => t.title).join(', ')}.`,
      ld: (url) => ({ '@type': 'MusicAlbum', name: al.title, url, byArtist: { '@type': 'MusicGroup', name: by }, numTracks: songs.length, track: songs.slice(0, 50).map(song) }),
    }
  }
  const list = kind === 'playlist' ? playlistById.get(id) : null
  if (list) return { title: `${list.title} | Art Music`, heading: list.title, desc: `${list.desc}. ${list.trackIds.length} ta trek.`, songs: of(list.trackIds), index: true }
  const g = kind === 'genre' ? genreById.get(id) : null
  if (g) {
    const songs = tracks.filter((t) => t.genre === id)
    return { title: `${g.name} | Art Music`, heading: g.name, desc: `${g.desc}. ${songs.length} ta qo'shiq.`, songs, index: songs.length > 0 }
  }
  const priv = PRIVATE[path] ?? PRIVATE[`/${kind}`]
  return { title: priv ? `${priv} | Art Music` : HOME_TITLE, heading: priv ?? 'Art Music', desc: HOME_DESC(), index: false }
}

// Build paytida HTML yoziladigan barcha manzillar
export const seoPaths = () => [
  ...Object.keys(STATIC), ...Object.keys(PRIVATE),
  ...artists.map((a) => `/artist/${a.id}`), ...albums.map((a) => `/album/${a.id}`),
  ...playlists.map((p) => `/playlist/${p.id}`), ...GENRES.map((g) => `/genre/${g.id}`),
]

export function applySeo(pathname) {
  const m = seoFor(pathname)
  const base = `${location.origin}${import.meta.env.BASE_URL}`
  const url = base + pathname.replace(/^\/|\/+$/g, '')
  const put = (sel, make, attr, v) => {
    let el = document.head.querySelector(sel)
    if (!el) { el = document.createElement(make[0]); el.setAttribute(make[1], make[2]); document.head.append(el) }
    el.setAttribute(attr, v)
  }
  document.title = m.title
  put('meta[name="description"]', ['meta', 'name', 'description'], 'content', m.desc)
  put('meta[name="robots"]', ['meta', 'name', 'robots'], 'content', m.index ? 'index, follow' : 'noindex')
  put('link[rel="canonical"]', ['link', 'rel', 'canonical'], 'href', url)
}
