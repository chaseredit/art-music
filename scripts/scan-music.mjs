// public/music papkasidagi audio fayllarni o'qib, src/data/music.json ni yangilaydi.
// Ishlatish:  npm run music
//
// - Yangi fayllar ro'yxatga qo'shiladi (nom fayl nomidan olinadi).
// - Qo'lda tahrirlangan title / artist / genre saqlanib qoladi.
// - O'chirilgan fayllar ro'yxatdan chiqariladi.
// - Davomiylik .m4a/.mp4 fayllardan avtomatik o'qiladi.

import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join, extname, basename } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const DIR = join(ROOT, 'public', 'music')
const OUT = join(ROOT, 'src', 'data', 'music.json')
const EXT = new Set(['.mp3', '.m4a', '.mp4', '.aac', '.ogg', '.opus', '.wav', '.flac'])

// MP4/M4A: 'mvhd' atomidan timescale va duration
function mp4Duration(buf) {
  const i = buf.indexOf('mvhd')
  if (i < 0) return null
  const v = buf[i + 4]
  const p = i + 8
  if (v === 1) return Number(buf.readBigUInt64BE(p + 20)) / buf.readUInt32BE(p + 16)
  return buf.readUInt32BE(p + 12) / buf.readUInt32BE(p + 8)
}

const prettify = (file) =>
  basename(file, extname(file))
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
    .replace(/(^|\s)(\p{L})/gu, (m, s, c) => s + c.toUpperCase())

const prev = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : []
const byFile = new Map(prev.map((t) => [t.file, t]))

const files = readdirSync(DIR).filter((f) => EXT.has(extname(f).toLowerCase())).sort((a, b) => a.localeCompare(b))
const list = files.map((file) => {
  const old = byFile.get(file)
  let duration = old?.duration ?? null
  if (duration == null && ['.m4a', '.mp4'].includes(extname(file).toLowerCase())) {
    const d = mp4Duration(readFileSync(join(DIR, file)))
    duration = d ? Math.round(d) : null
  }
  return {
    file,
    title: old?.title ?? prettify(file),
    artist: old?.artist ?? 'Art Music',
    genre: old?.genre ?? 'uzpop',
    album: old?.album,
    duration,
  }
})

writeFileSync(OUT, JSON.stringify(list, null, 2) + '\n')
const added = list.filter((t) => !byFile.has(t.file)).length
console.log(`music.json: ${list.length} ta qo'shiq (${added} ta yangi, ${prev.length - (list.length - added)} ta o'chirildi)`)
