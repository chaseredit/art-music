import {
  tracks, artists, albums, playlists, GENRES,
  trackById, artistById, albumById, playlistById, genreById,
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

export function topArtists(n = 20) {
  return [...artists].sort((a, b) => b.listeners - a.listeners).slice(0, n)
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
  let n = 0
  for (const t of tracks) if (t.artistIds.includes(artistId)) n++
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
  while (out.length < n) {
    const t = tracks[Math.floor(Math.random() * tracks.length)]
    if (!used.has(t.id)) { used.add(t.id); out.push(t) }
  }
  return out
}

// O'zbek apostroflarining barcha variantlarini bir xil qilamiz: o' / oʻ / o‘ / o`
export const normalize = (s) =>
  s.toLowerCase().replace(/[ʻʼ‘’`´']/g, "'").replace(/\s+/g, ' ').trim()

const index = {
  tracks: tracks.map((t) => [t, normalize(`${t.title} ${t.artistIds.map((id) => artistById.get(id).name).join(' ')}`)]),
  artists: artists.map((a) => [a, normalize(a.name)]),
  albums: albums.map((a) => [a, normalize(`${a.title} ${artistById.get(a.artistId).name}`)]),
}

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

// ---------- Admin: yuklangan qo'shiqlarni ijro etiladigan qilib ro'yxatga olish ----------
let uploadAlbum = null
export function registerUpload(rec, url) {
  if (trackById.has(rec.id)) {
    Object.assign(trackById.get(rec.id), { title: rec.title, genre: rec.genre })
    return trackById.get(rec.id)
  }
  if (!uploadAlbum) {
    uploadAlbum = { id: 'al-uploads', title: 'Admin yuklagan', artistId: artists[0].id, genre: 'uzpop', year: new Date().getFullYear(), type: 'Albom', cover: { h1: 265, h2: 300, h3: 220, pattern: 2 }, trackIds: [] }
    albums.push(uploadAlbum)
    albumById.set(uploadAlbum.id, uploadAlbum)
  }
  let artist = artists.find((a) => normalize(a.name) === normalize(rec.artist))
  if (!artist) {
    artist = { id: `ua${artists.length + 1}`, name: rec.artist, genre: rec.genre, listeners: 0, verified: false, bio: `${rec.artist} — Art Music leybli ijodkori.`, cover: { h1: 280, h2: 320, h3: 210, pattern: 0 } }
    artists.push(artist)
    artistById.set(artist.id, artist)
  }
  const t = {
    id: rec.id, title: rec.title, artistIds: [artist.id], albumId: uploadAlbum.id, genre: rec.genre,
    duration: rec.duration || 180, plays: 0, year: new Date().getFullYear(), audio: url, uploaded: true,
    cover: { h1: (rec.id.length * 47) % 360, h2: 300, h3: 210, pattern: 3 },
  }
  trackById.set(t.id, t)
  uploadAlbum.trackIds.push(t.id)
  return t
}
