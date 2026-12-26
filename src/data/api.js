import {
  tracks, artists, albums, playlists, GENRES,
  trackById, artistById, albumById, playlistById, genreById,
  refreshPlaylists,
} from './catalog.js'

export { GENRES, STATS, realTrackIds } from './catalog.js'

export const getTrack = (id) => trackById.get(id)
export const getArtist = (id) => artistById.get(id)
export const getAlbum = (id) => albumById.get(id)
export const getPlaylist = (id) => playlistById.get(id)
export const getGenre = (id) => genreById.get(id)
export const toTracks = (ids) => ids.map((id) => trackById.get(id)).filter(Boolean)

export const trackArtists = (t) => t.artistIds.map((id) => artistById.get(id))
export const trackCover = (t) => t.cover ?? albumById.get(t.albumId).cover

export const playlistsByKind = (kind) => playlists.filter((p) => p.kind === kind)

// label: undefined — hammasi, null — faqat Art Music, 'PRIME Records' — faqat o'sha leybl
export function topArtists(n = 20, label) {
  return artists.filter((a) => label === undefined || (a.label ?? null) === label).sort((a, b) => b.listeners - a.listeners).slice(0, n)
}

export function newAlbums(n = 20) {
  return albums
    .filter((a) => a.type !== 'Singl')
    .sort((a, b) => b.year - a.year || b.trackIds.length - a.trackIds.length)
    .slice(0, n)
}

export function allReleases({ type = 'all', genre = 'all' } = {}) {
  return albums
    .filter((a) => (type === 'all' || a.type === type) && (genre === 'all' || a.genre === genre))
    .sort((a, b) => b.year - a.year || b.trackIds.length - a.trackIds.length)
}

export function artistAlbums(artistId) {
  return albums.filter((a) => a.artistId === artistId).sort((a, b) => b.year - a.year)
}

export function artistTopTracks(artistId, n = 10) {
  return tracks
    .filter((t) => t.artistIds.includes(artistId))
    .sort((a, b) => b.plays - a.plays)
    .slice(0, n)
}

export function artistTrackCount(artistId) {
  const a = artistById.get(artistId)
  const extra = [...(a?.videos ?? []), ...(a?.songs ?? [])] // audiosi hali yo'qlari ham
  let n = extra.length
  for (const t of tracks) if (t.artistIds.includes(artistId) && !extra.some((x) => x.title === t.title)) n++
  return n
}

export function similarArtists(artistId, n = 10) {
  const a = artistById.get(artistId)
  return artists.filter((x) => x.genre === a.genre && x.id !== a.id).sort((x, y) => y.listeners - x.listeners).slice(0, n)
}

export function genreTracks(genreId) {
  return tracks.filter((t) => t.genre === genreId).sort((a, b) => b.plays - a.plays)
}
export function genreArtists(genreId, n = 12) {
  return artists.filter((a) => a.genre === genreId).sort((a, b) => b.listeners - a.listeners).slice(0, n)
}

export function allTracks({ sort = 'popular', genre = 'all' } = {}) {
  let list = genre === 'all' ? tracks : tracks.filter((t) => t.genre === genre)
  list = [...list]
  if (sort === 'popular') list.sort((a, b) => b.plays - a.plays)
  else if (sort === 'new') list.sort((a, b) => b.year - a.year || b.plays - a.plays)
  else if (sort === 'az') list.sort((a, b) => a.title.localeCompare(b.title, 'uz'))
  return list
}

export function randomTracks(n = 50) {
  const out = []
  const used = new Set()
  n = Math.min(n, tracks.length) // qo'shiqlar kam bo'lsa cheksiz aylanmasin
  while (out.length < n) {
    const t = tracks[Math.floor(Math.random() * tracks.length)]
    if (!used.has(t.id)) { used.add(t.id); out.push(t) }
  }
  return out
}

// O'zbek apostroflarining barcha variantlarini bir xil qilamiz: o' / oʻ / o‘ / o`
export const normalize = (s) =>
  s.toLowerCase().replace(/[ʻʼ‘’`´']/g, "'").replace(/\s+/g, ' ').trim()

const buildIndex = () => ({
  tracks: tracks.map((t) => [t, normalize(`${t.title} ${t.artistIds.map((id) => artistById.get(id).name).join(' ')}`)]),
  artists: artists.map((a) => [a, normalize([a.name, ...[...(a.videos ?? []), ...(a.songs ?? [])].map((v) => v.title)].join(' '))]),
  albums: albums.map((a) => [a, normalize(`${a.title} ${artistById.get(a.artistId).name}`)]),
})
let index = buildIndex()
// Yangi qo'shiq/ijodkor qo'shilgach chaqiriladi
export const rebuildIndex = () => { index = buildIndex(); refreshPlaylists() }

export function search(query, limit = 50) {
  const q = normalize(query)
  if (!q) return { tracks: [], artists: [], albums: [], total: 0 }
  const words = q.split(' ')
  const match = (s) => words.every((w) => s.includes(w))
  const rank = (list) =>
    list.filter(([, s]) => match(s)).map(([x, s]) => [x, s.startsWith(q) ? 0 : s.includes(` ${q}`) ? 1 : 2])
  const t = rank(index.tracks).sort((a, b) => a[1] - b[1] || b[0].plays - a[0].plays)
  const ar = rank(index.artists).sort((a, b) => a[1] - b[1] || b[0].listeners - a[0].listeners)
  const al = rank(index.albums).sort((a, b) => a[1] - b[1] || b[0].year - a[0].year)
  return {
    tracks: t.slice(0, limit).map((x) => x[0]),
    artists: ar.slice(0, 12).map((x) => x[0]),
    albums: al.slice(0, 12).map((x) => x[0]),
    total: t.length,
  }
}

export const fmtTime = (s) => {
  if (!Number.isFinite(s) || s < 0) s = 0
  const m = Math.floor(s / 60)
  return `${m}:${String(Math.floor(s % 60)).padStart(2, '0')}`
}

export const fmtNum = (n) => n.toLocaleString('ru-RU').replace(/,/g, ' ')

export const fmtShort = (n) => {
  if (n >= 1e6) return `${(n / 1e6).toFixed(1).replace('.0', '')} mln`
  if (n >= 1e3) return `${Math.round(n / 1e3)} ming`
  return String(n)
}

export const totalDuration = (list) => {
  const s = list.reduce((sum, t) => sum + t.duration, 0)
  const h = Math.floor(s / 3600)
  const m = Math.round((s % 3600) / 60)
  return h ? `${h} soat ${m} daqiqa` : `${m} daqiqa`
}

export const plural = (n, word) => `${fmtNum(n)} ta ${word}`

// ---------- Yuklangan qo'shiqlar va ro'yxatdan o'tgan ijodkorlar ----------
// Ijodkor akkaunti katalogda oddiy ijodkor sifatida ko'rinadi (id = akkaunt id).
export function registerArtistAccount(acc) {
  const name = acc.alias || acc.name
  const cover = { h1: 275, h2: 320, h3: 210, pattern: 0, ...(acc.avatar && { src: acc.avatar }) }
  let a = artistById.get(acc.id)
  if (!a) {
    a = { id: acc.id, listeners: 0, verified: false, account: true }
    artists.push(a)
    artistById.set(a.id, a)
  }
  Object.assign(a, { name, genre: acc.genre, bio: acc.bio || `${name} — Art Music leybli ijodkori.`, cover, links: acc.links ?? {}, banner: acc.banner || '' })
  return a
}

function singlesAlbum(artist) {
  const id = `al-${artist.id}`
  let al = albumById.get(id)
  if (!al) {
    al = { id, title: 'Singllar', artistId: artist.id, genre: artist.genre, year: new Date().getFullYear(), type: 'Albom', cover: { h1: 265, h2: 300, h3: 220, pattern: 2 }, trackIds: [] }
    albums.push(al)
    albumById.set(id, al)
  }
  return al
}

// rec: IndexedDB yozuvi (admin yoki ijodkor yuklagan), url: audio uchun object URL
export function registerUpload(rec, url, plays = 0) {
  const cover = { h1: (rec.id.length * 47 + rec.title.length * 13) % 360, h2: 300, h3: 210, pattern: 3, ...(rec.cover && { src: rec.cover }) }
  const existing = trackById.get(rec.id)
  if (existing) {
    Object.assign(existing, { title: rec.title, genre: rec.genre, lyrics: rec.lyrics ?? '', explicit: !!rec.explicit, cover, plays })
    if (url) existing.audio = url
    return existing
  }
  let artist = rec.ownerId && artistById.get(rec.ownerId)
  if (!artist) artist = artists.find((a) => normalize(a.name) === normalize(rec.artist))
  if (!artist) {
    artist = { id: `ua${artists.length + 1}`, name: rec.artist, genre: rec.genre, listeners: 0, verified: false, bio: `${rec.artist} — Art Music leybli ijodkori.`, cover: { h1: 280, h2: 320, h3: 210, pattern: 0 } }
    artists.push(artist)
    artistById.set(artist.id, artist)
  }
  const feat = (rec.feat ?? '').split(',').map((n) => n.trim()).filter(Boolean)
    .map((n) => artists.find((a) => normalize(a.name) === normalize(n))).filter(Boolean).map((a) => a.id)
  const album = singlesAlbum(artist)
  const t = {
    id: rec.id, title: rec.title, artistIds: [artist.id, ...feat.filter((id) => id !== artist.id)], albumId: album.id, genre: rec.genre,
    duration: rec.duration || 180, plays, year: new Date(rec.createdAt ?? Date.now()).getFullYear(), audio: url, uploaded: true,
    ownerId: rec.ownerId ?? null, lyrics: rec.lyrics ?? '', explicit: !!rec.explicit, createdAt: rec.createdAt, cover,
  }
  tracks.push(t)
  trackById.set(t.id, t)
  album.trackIds.push(t.id)
  if (rec.cover && !album.cover.src) album.cover = { ...album.cover, src: rec.cover }
  return t
}

export function unregisterUpload(id) {
  const t = trackById.get(id)
  if (!t) return
  trackById.delete(id)
  const i = tracks.indexOf(t)
  if (i >= 0) tracks.splice(i, 1)
  const al = albumById.get(t.albumId)
  if (al) al.trackIds = al.trackIds.filter((x) => x !== id)
}

// Foydalanuvchilar yuklagan qo'shiqlar, eng yangisi birinchi
export const userUploads = (ownerId) =>
  tracks.filter((t) => t.uploaded && (ownerId === undefined || t.ownerId === ownerId))
    .sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''))
