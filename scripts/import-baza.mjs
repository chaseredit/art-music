// "music baza" papkasidagi qo'shiqlarni saytga kiritadi.
// Ishlatish:  node scripts/import-baza.mjs "H:/BOTYA/Art music/music baza"
//
// - Har bir papka = bitta ijodkor (akkaunt / sahifa). Papka nomi -> ijodkor nomi (NAMES jadvali).
// - Fayl nomi "IJODKOR & FEAT - Nom (Mix)" ko'rinishida bo'lsa, ijodkorlar va nom ajratiladi.
//   Boshqa ijodkorning qo'shig'iga remiks bo'lsa, ijodkor = papka egasi, nom = "Asl ijrochi — Nom (Remix)".
// - WAV/MP3 -> AAC (m4a, 80 kbit/s): GitHub Pages 1 GB chegarasiga sig'ishi uchun.
// - public/music dagi eski fayllar o'chiriladi, src/data/music.json qaytadan yoziladi.

import { spawn, execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { basename, extname, join } from 'node:path'
import { cpus } from 'node:os'
import { fileURLToPath } from 'node:url'

const SRC = process.argv[2]
if (!SRC || !existsSync(SRC)) { console.error('Papka topilmadi:', SRC); process.exit(1) }
const ROOT = fileURLToPath(new URL('..', import.meta.url))
const OUT_DIR = join(ROOT, 'public', 'music')
const OUT_JSON = join(ROOT, 'src', 'data', 'music.json')
const BITRATE = '80k'

// Papka nomi -> saytdagi ijodkor nomi va janri
const NAMES = {
  avelio: ['AVELIO', 'electronic'], azaar: ['AZAAR', 'electronic'], elira: ['ELIRA', 'electronic'],
  elno: ['ELNO', 'electronic'], ethnoman: ['EthnoMan', 'electronic'], 'fr music': ['FR MUSIC', 'electronic'],
  halid: ['Halid', 'estrada'], mzeed: ['MZEED', 'electronic'], mzeel: ['MZEEL', 'electronic'],
  'no name': ['No Name', 'electronic'], norvix: ['NORVIX', 'electronic'], nuvex: ['NUVEX', 'electronic'],
  rivano: ['RIVANO', 'electronic'], rooze: ['ROOZE', 'electronic'], rox: ['ROX', 'electronic'],
  zakhid: ['ZAKHID', 'rap'], zivert: ['ZIVERT', 'electronic'], zxeer: ['ZXEER', 'rap'],
}
const AUDIO = new Set(['.wav', '.mp3', '.flac', '.m4a', '.aac', '.ogg'])

const slug = (s) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '')

function cleanTitle(t) {
  return t
    .replace(/_/g, ' ')
    .replace(/\(\s*or[ig]{1,2}inal\s*mi?xe?s?\s*\)?\.*/gi, '') // (Original Mix) / (Orginal Mx) / "Original Mix."
    .replace(/\bor[ig]{1,2}inal\s*mi?x\b/gi, '')
    .replace(/\(\s*/g, '(').replace(/\s*\)/g, ')')
    .replace(/\bREMIX\b/g, 'Remix').replace(/\bremix\b/g, 'Remix')
    .replace(/\s+(minus)$/i, ' (Minus)')
    .replace(/\s+(finish|new version)$/i, '')
    .replace(/(\))\s*\d+$/, '$1') // "(Remix)1" / "(Remix) 2026"
    .replace(/\s+(2024|2025|2026)$/, '')
    .replace(/_\d{4,}$/, '').replace(/\s*\.+$/, '')
    .replace(/\(\)/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function parse(file, owner) {
  let name = basename(file, extname(file)).replace(/_/g, ' ').replace(/\s+/g, ' ').trim()
  name = name.replace(/\s*[–—]\s*/g, ' - ')
  const m = name.match(/^(.+?)\s*-\s+(.+)$/) || name.match(/^(.+?)\s+-\s*(.+)$/)
  let artists = [owner]
  let title = name
  if (m) {
    const left = m[1].trim()
    const names = left.split(/\s*(?:&|,|\bx\b|\bfeat\.?|\bft\.?)\s*/i).map((s) => s.trim()).filter(Boolean)
    const ownerKey = norm(owner)
    if (names.some((n) => norm(n) === ownerKey || norm(n).replace('nevex', 'nuvex') === ownerKey || (ownerKey === 'ethnoman' && norm(n) === 'ethnoman'))) {
      const fixCase = (n) => (/^[a-z ]+$/i.test(n) && n.length <= 6 ? n.toUpperCase() : n)
      artists = [owner, ...names.filter((n) => norm(n) !== ownerKey && norm(n) !== 'nevex').map(fixCase)]
      title = m[2]
    } else if (/remix/i.test(m[2]) || /remix/i.test(m[1])) {
      // birovning qo'shig'iga remiks: "Asl ijrochi — Nom (Remix)" yoki "Nom - rooze remix"
      title = /remix/i.test(m[1]) ? `${m[1]} (${m[2]})` : `${left} — ${m[2]}`
    } else {
      title = `${left} — ${m[2]}`
    }
  }
  title = cleanTitle(title)
    .replace(new RegExp(`\\(\\s*${owner.replace(/\s+/g, '\\s*')}\\s+Remix\\)`, 'i'), `(${owner} Remix)`)
  if (/^\(?\s*rooze\s+remix\)?$/i.test(title)) title = 'Remix'
  return { artists, title }
}

// Fayl nomidan to'g'ri ajratib bo'lmaydiganlar (asl fayl nomi -> saytdagi nom)
const FIX = {
  'Юрий_Шатунов_Седая_ночь_FR_MUSIC_REMIX': 'Юрий Шатунов — Седая ночь (FR MUSIC Remix)',
  'Jony_Помню_x_Sura_Iskenderli_Bazen_MASHUP_FR_MUSIC_Remix': 'Jony & Sura Iskenderli — Помню x Bazen (FR MUSIC Mashup)',
  'Amor mio - rooze remix': 'Amor Mio (ROOZE Remix)',
  'Blockz - rooze': 'Blockz',
  'iordan - rooze remix': 'Iordan (ROOZE Remix)',
  'oksi shuter remix': 'Oksi Shuter (ROOZE Remix)',
  'enete eh': 'Enta Eh',
  'бонес 7': 'Bones 7',
  'LAW BASS FE EYNE 7 +': 'Law Bass Fe Eyne 7+',
  'ROOZE - qara habar remix': 'Qara Habar (Remix)',
  'ROOZE - Enty remix': 'Enty (Remix)',
  'Zakhid - Intro REmix': 'Intro (Remix)',
  'Halid - Я — проблема': 'Я — проблема',
  'AZAAR - I gave up hope (Original Mix)_075212': 'I gave up hope',
  'FR MUSIC - Deep Nights (Original Mix)1': 'Deep Nights',
  'ELNO - Ben Oldum mix': 'Ben Oldum (Mix)',
}

const probe = (f) => {
  try { return Math.round(Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString().trim())) } catch { return null }
}

// 1) ro'yxat
const jobs = []
for (const dir of readdirSync(SRC).sort((a, b) => a.localeCompare(b))) {
  const full = join(SRC, dir)
  if (!statSync(full).isDirectory()) continue
  const [owner, genre] = NAMES[dir.toLowerCase()] ?? [dir.toUpperCase(), 'electronic']
  const files = readdirSync(full).filter((f) => AUDIO.has(extname(f).toLowerCase()) && !/minus/i.test(f)).sort((a, b) => a.localeCompare(b)) // minus versiyalar kiritilmaydi
  const used = new Set()
  for (const f of files) {
    const parsed = parse(f, owner)
    const artists = parsed.artists
    const title = FIX[basename(f, extname(f))] ?? parsed.title
    let base = `${slug(owner)}-${slug(title) || 'trek'}`.slice(0, 70)
    let id = base
    for (let n = 2; used.has(id); n++) id = `${base}-${n}`
    used.add(id)
    jobs.push({ src: join(full, f), file: `${id}.m4a`, title, artist: artists.join(', '), genre, album: owner })
  }
}

if (process.env.DRY) { for (const j of jobs) console.log(j.artist.padEnd(22), '|', j.title, '|', j.file); console.log(jobs.length); process.exit(0) }

// 2) eski fayllarni tozalash
if (existsSync(OUT_DIR)) for (const f of readdirSync(OUT_DIR)) rmSync(join(OUT_DIR, f), { recursive: true, force: true })
mkdirSync(OUT_DIR, { recursive: true })

// 3) parallel konvertatsiya
let done = 0
const encode = (j) => new Promise((res, rej) => {
  const p = spawn('ffmpeg', ['-v', 'error', '-y', '-i', j.src, '-map', '0:a:0', '-vn', '-ac', '2', '-ar', '44100', '-c:a', 'aac', '-b:a', BITRATE, '-movflags', '+faststart', join(OUT_DIR, j.file)])
  let err = ''
  p.stderr.on('data', (d) => (err += d))
  p.on('close', (code) => {
    done++
    if (done % 25 === 0 || done === jobs.length) console.log(`${done}/${jobs.length}`)
    code === 0 ? res() : rej(new Error(`${j.src}: ${err}`))
  })
})
const queue = [...jobs]
await Promise.all(Array.from({ length: Math.max(2, cpus().length - 1) }, async () => {
  while (queue.length) await encode(queue.shift())
}))

// 4) music.json
const list = jobs.map((j) => ({ file: j.file, title: j.title, artist: j.artist, genre: j.genre, album: j.album, duration: probe(join(OUT_DIR, j.file)) }))
writeFileSync(OUT_JSON, JSON.stringify(list, null, 2) + '\n')
const size = readdirSync(OUT_DIR).reduce((s, f) => s + statSync(join(OUT_DIR, f)).size, 0)
console.log(`Tayyor: ${list.length} ta qo'shiq, ${(size / 1024 ** 3).toFixed(2)} GB`)
