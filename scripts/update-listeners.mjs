// Oylik tinglovchilarni (Yandex, Spotify) va YouTube obunachilarini bittada tekshiradi va src/data/listeners.json ni yangilaydi.
// Ishlatish: npm run tinglovchilar  (GitHub'da har kuni avtomatik ham ishlaydi)
// Javob bermagan sahifaning eski soni o'zgarmay qoladi.
import { readFileSync, writeFileSync } from 'node:fs'

const FILE = new URL('../src/data/listeners.json', import.meta.url)
const data = JSON.parse(readFileSync(FILE, 'utf8'))

const short = (s) => { // "11.1K" → 11100
  const [, n, unit] = s.match(/^([\d.,]+)([KMB]?)$/)
  return Math.round(Number(n.replace(/,/g, '')) * { '': 1, K: 1e3, M: 1e6, B: 1e9 }[unit])
}
const PLATFORMS = {
  yandex: {
    url: (id) => `https://music.yandex.ru/artist/${id}`, agent: 'Mozilla/5.0',
    read: (html) => { const m = html.match(/lastMonthListeners\\*":(\d+)/); return m && Number(m[1]) },
  },
  spotify: {
    url: (id) => `https://open.spotify.com/artist/${id}`, agent: 'curl/8',
    read: (html) => { const m = html.match(/([\d.,]+[KMB]?) monthly listeners?/); return m && short(m[1]) },
  },
  // YouTube oylik tinglovchini ko'rsatmaydi — obunachilar soni alohida yuritiladi, umumiyga qo'shilmaydi.
  // Sahifada boshqa kanallar ham sanab o'tiladi; kanalning o'ziniki — yonida "N videos" turgani.
  youtube: {
    url: (id) => `https://www.youtube.com/channel/${id}?hl=en&persist_hl=1`, agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/143.0.0.0',
    read: (html) => {
      const m = html.match(/"([\d.,]+)( thousand| million)? subscribers?, [\d.,]+( thousand| million)? videos?"/)
      return m && short(m[1] + ({ ' thousand': 'K', ' million': 'M' }[m[2]] ?? ''))
    },
  },
}

async function check(platform, id) {
  const p = PLATFORMS[platform]
  for (let i = 0; i < 2; i++) {
    try {
      const r = await fetch(p.url(id), { headers: { 'user-agent': p.agent, 'accept-language': 'en' }, signal: AbortSignal.timeout(15000) })
      if (r.ok) return p.read(await r.text())
    } catch { /* qayta urinib ko'ramiz */ }
  }
  return null
}

let ok = 0, failed = 0
// platformalar bir vaqtda, har birining ichida navbat bilan — saytlarni ortiqcha yuklamaslik uchun
await Promise.all(Object.keys(PLATFORMS).map(async (platform) => {
  for (const [name, l] of Object.entries(data.artists)) {
    if (!l[platform]) continue
    const [old, id] = l[platform]
    const now = await check(platform, id)
    if (now == null) { failed++; console.log(`  ?  ${platform} ${name}: javob yo'q, eskisi qoldi (${old})`); continue }
    ok++
    l[platform] = [now, id]
    if (now !== old) console.log(`  ${now > old ? '+' : '-'}  ${platform} ${name}: ${old} → ${now}`)
  }
}))

if (ok) {
  data.date = new Date().toISOString().slice(0, 10)
  const rows = Object.entries(data.artists).map(([n, l]) => `    ${JSON.stringify(n)}: ${JSON.stringify(l)}`)
  writeFileSync(FILE, `{\n  "date": "${data.date}",\n  "artists": {\n${rows.join(',\n')}\n  }\n}\n`)
}
const total = Object.values(data.artists).flatMap((l) => [l.yandex, l.spotify].filter(Boolean)).reduce((s, [n]) => s + n, 0)
console.log(`Tinglovchilar: ${ok} ta sahifa tekshirildi, ${failed} tasi javob bermadi. Leybl bo'yicha jami oylik tinglovchi: ${total.toLocaleString('ru-RU')}`)
