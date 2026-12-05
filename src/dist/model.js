// Distributsiya ma'lumotlari va tekshiruvlari (DEMO: shu brauzerda saqlanadi).
//   arizalar        → admin/store.js ('am.dist')
//   fayllar (muqova, audio) → IndexedDB 'am-dist'
//   daromad hisobotlari → 'am.royalties', to'lov so'rovlari → 'am.payouts'
import { useEffect, useState } from 'react'
import { LABEL } from '../data/label.js'
import { GENRES } from '../data/catalog.js'
import { loadDist } from '../admin/store.js'

// ---------- fayllar (IndexedDB) ----------
function db() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('am-dist', 1)
    req.onupgradeneeded = () => req.result.createObjectStore('files')
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}
async function tx(mode, fn) {
  const d = await db()
  return new Promise((resolve, reject) => {
    const t = d.transaction('files', mode)
    const req = fn(t.objectStore('files'))
    t.oncomplete = () => resolve(req?.result)
    t.onerror = () => reject(t.error)
  })
}
export const putFile = (key, blob) => tx('readwrite', (s) => s.put(blob, key))
export const getFile = (key) => (key ? tx('readonly', (s) => s.get(key)) : Promise.resolve(null))
export const deleteFile = (key) => tx('readwrite', (s) => s.delete(key))
export const newFileKey = (prefix) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

// Fayl uchun vaqtinchalik URL (muqova/audio ko'rsatish)
export function useFileUrl(key) {
  const [url, setUrl] = useState(null)
  useEffect(() => {
    let u = null
    let alive = true
    getFile(key).then((b) => { if (alive && b) { u = URL.createObjectURL(b); setUrl(u) } }).catch(() => {})
    return () => { alive = false; if (u) URL.revokeObjectURL(u) }
  }, [key])
  return url
}

// ---------- fayl tahlili ----------
export async function inspectImage(file) {
  const bmp = await createImageBitmap(file)
  return { w: bmp.width, h: bmp.height, type: file.type, size: file.size }
}

// WAV sarlavhasidan chastota va bit chuqurligini o'qiydi; boshqa formatlarda faqat davomiylik
export async function inspectAudio(file) {
  const info = { type: file.type, size: file.size, format: (file.name.split('.').pop() || '').toLowerCase() }
  try {
    const head = new DataView(await file.slice(0, 4096).arrayBuffer())
    const tag = (o) => String.fromCharCode(head.getUint8(o), head.getUint8(o + 1), head.getUint8(o + 2), head.getUint8(o + 3))
    if (tag(0) === 'RIFF' && tag(8) === 'WAVE') {
      info.format = 'wav'
      for (let o = 12; o < head.byteLength - 8;) {
        const id = tag(o)
        const len = head.getUint32(o + 4, true)
        if (id === 'fmt ') {
          info.channels = head.getUint16(o + 10, true)
          info.sampleRate = head.getUint32(o + 12, true)
          info.bitDepth = head.getUint16(o + 22, true)
          break
        }
        o += 8 + len + (len % 2)
      }
    }
  } catch { /* o'qib bo'lmadi */ }
  info.duration = await new Promise((resolve) => {
    const a = new Audio()
    const url = URL.createObjectURL(file)
    a.preload = 'metadata'
    a.onloadedmetadata = () => { resolve(Math.round(a.duration) || 0); URL.revokeObjectURL(url) }
    a.onerror = () => { resolve(0); URL.revokeObjectURL(url) }
    a.src = url
  })
  return info
}

// ---------- kodlar ----------
// ISRC: CC-XXX-YY-NNNNN (12 belgi), UPC: 12 yoki 13 raqam (oxirgisi nazorat raqami)
export const normIsrc = (s) => s.replace(/[\s-]/g, '').toUpperCase()
export const isIsrc = (s) => /^[A-Z]{2}[A-Z0-9]{3}\d{2}\d{5}$/.test(normIsrc(s))
export function isUpc(s) {
  const d = s.replace(/\s/g, '')
  if (!/^\d{12,13}$/.test(d)) return false
  const digits = [...d].map(Number)
  const check = digits.pop()
  const sum = digits.reverse().reduce((acc, n, i) => acc + n * (i % 2 === 0 ? 3 : 1), 0)
  return (10 - (sum % 10)) % 10 === check
}

// ---------- sifat tekshiruvi (QC) ----------
// Natija: [{ level: 'error' | 'warn', text }] — error bo'lsa yuborib bo'lmaydi
export function qcRelease(app) {
  const out = []
  const err = (text) => out.push({ level: 'error', text })
  const warn = (text) => out.push({ level: 'warn', text })
  const r = app.release ?? {}
  const c = app.coverInfo

  if (!r.title?.trim()) err('Reliz nomi kiritilmagan')
  if (r.title && /\b(feat\.?|ft\.?|prod\.?)\b/i.test(r.title)) warn("Nomda «feat/prod» bor — ularni mualliflar bo'limiga yozing")
  if (r.title && r.title.length > 3 && r.title === r.title.toUpperCase()) warn('Nom to\'liq katta harflarda — platformalar rad etishi mumkin')
  if (!c) err('Muqova yuklanmagan')
  else {
    if (c.w !== c.h) err(`Muqova kvadrat emas (${c.w}×${c.h})`)
    else if (c.w < 1400) err(`Muqova juda kichik (${c.w}×${c.h}) — kamida 3000×3000 kerak`)
    else if (c.w < 3000) warn(`Muqova ${c.w}×${c.h} — platformalar 3000×3000 talab qiladi`)
    if (c.type && !/jpe?g|png/.test(c.type)) err('Muqova JPG yoki PNG bo\'lishi kerak')
  }
  if (r.upc && !isUpc(r.upc)) err("UPC kodi noto'g'ri (12–13 raqam, nazorat raqami mos emas)")
  if (r.releaseDate) {
    const days = (new Date(r.releaseDate) - new Date(new Date().toDateString())) / 86400000
    if (days < 0) err("Chiqish sanasi o'tib ketgan")
    else if (days < LABEL.distribution.minLeadDays) warn(`Chiqish sanasigacha ${Math.round(days)} kun — pitching va pre-save uchun kamida ${LABEL.distribution.minLeadDays} kun tavsiya etiladi`)
  }

  const tracks = app.tracks ?? []
  if (!tracks.length) err("Kamida bitta trek qo'shing")
  if (r.type === 'Singl' && tracks.length > 3) warn("Singlda 3 tadan ko'p trek — EP sifatida yuboring")
  if (r.type === 'Albom' && tracks.length < 7) warn("Albomda odatda 7 tadan ko'p trek bo'ladi — EP sifatida yuboring")
  tracks.forEach((t, i) => {
    const n = `${i + 1}-trek`
    const a = t.info
    if (!t.title?.trim()) err(`${n}: nomi yo'q`)
    if (!t.fileKey) err(`${n}: audio fayl yuklanmagan`)
    else if (a) {
      if (a.format !== 'wav') warn(`${n}: ${a.format.toUpperCase()} — sifat uchun WAV (lossless) tavsiya etiladi`)
      else {
        if (a.sampleRate && a.sampleRate < 44100) err(`${n}: chastota ${a.sampleRate} Hz — kamida 44 100 Hz kerak`)
        if (a.bitDepth && a.bitDepth < 16) err(`${n}: ${a.bitDepth}-bit — kamida 16-bit kerak`)
      }
      if (a.duration && a.duration < 30) err(`${n}: ${a.duration} soniya — kamida 30 soniya bo'lishi kerak`)
    }
    if (t.isrc && !isIsrc(t.isrc)) err(`${n}: ISRC formati noto'g'ri (masalan: UZABC2600001)`)
    if (!t.credits?.composer?.trim()) err(`${n}: kompozitor ko'rsatilmagan`)
    if (!t.credits?.lyricist?.trim() && !t.instrumental) warn(`${n}: matn muallifi ko'rsatilmagan (instrumental bo'lsa belgilang)`)
  })

  // Kodlar boshqa relizlarda takrorlanmasin
  const others = loadDist().filter((d) => d.id !== app.id)
  if (r.upc && others.some((d) => d.release?.upc && d.release.upc === r.upc.replace(/s/g, ''))) err(`UPC ${r.upc} boshqa relizda ishlatilgan`)
  const usedIsrc = new Set(others.flatMap((d) => (d.tracks ?? []).map((t) => t.isrc && normIsrc(t.isrc)).filter(Boolean)))
  const seen = new Set()
  tracks.forEach((t, i) => {
    if (!t.isrc) return
    const c = normIsrc(t.isrc)
    if (usedIsrc.has(c)) err(`${i + 1}-trek: ISRC ${c} boshqa relizda ishlatilgan`)
    if (seen.has(c)) err(`${i + 1}-trek: ISRC ${c} shu relizda takrorlangan`)
    seen.add(c)
  })

  const splits = app.splits ?? []
  const total = splits.reduce((s, x) => s + (Number(x.share) || 0), 0)
  if (splits.length && Math.round(total) !== 100) err(`Daromad bo'linishi jami ${total}% — 100% bo'lishi kerak`)
  if (!app.platforms?.length) err('Kamida bitta platforma tanlang')
  return out
}

// ---------- eski arizalarni yangi ko'rinishga keltirish ----------
export function normalizeApp(a) {
  if (a.release) return a
  return {
    ...a,
    release: { title: a.releaseTitle ?? '', type: a.releaseType ?? 'Singl', genre: a.genre, language: '', releaseDate: a.releaseDate ?? '', upc: '', pLine: '', cLine: '', labelName: LABEL.name },
    tracks: [{ title: a.releaseTitle ?? '', link: a.audioLink, credits: {}, isrc: '' }],
    splits: [],
    history: a.history ?? [],
  }
}
export const relTitle = (a) => a.release?.title ?? a.releaseTitle ?? ''

// ---------- holatlar ----------
export const DIST_STATUS = {
  new: ["Ko'rib chiqilmoqda", 's-new'],
  needs_changes: ['Tuzatish kerak', 's-seen'],
  approved: ['Shartnoma tasdiqlandi', 'ok'],
  sent: ['Platformalarga yuborildi', 's-seen'],
  released: ['Chiqdi', 'ok'],
  rejected: ['Rad etildi', 's-rejected'],
  takedown_requested: ["Olib tashlash so'raldi", 's-seen'],
  taken_down: ['Olib tashlandi', ''],
}

// ---------- CSV eksport (distribyutorga topshirish uchun) ----------
const csvCell = (v) => {
  const s = v == null ? '' : String(v)
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}
export function releasesToCsv(apps) {
  const head = ['Ariza', 'UPC', 'Reliz', 'Turi', 'Asosiy ijodkor', 'Leybl', 'Chiqish sanasi', 'Janr', 'Til', '℗', '©', 'Trek №', 'Trek nomi', 'ISRC', 'Feat', 'Kompozitor', 'Matn muallifi', 'Prodyuser', '18+', 'Davomiylik (s)', 'Platformalar']
  const rows = [head]
  for (const raw of apps) {
    const a = normalizeApp(raw)
    const r = a.release
    a.tracks.forEach((t, i) => {
      rows.push([a.id, r.upc, r.title, r.type, a.alias || a.name, r.labelName, r.releaseDate, GENRES.find((g) => g.id === r.genre)?.name ?? r.genre, r.language, r.pLine, r.cLine, i + 1, t.title, t.isrc,
        t.feat, t.credits?.composer, t.credits?.lyricist, t.credits?.producer, t.explicit ? 'ha' : "yo'q", t.info?.duration ?? '', (a.platforms ?? []).join(' | ')])
    })
  }
  return '﻿' + rows.map((r) => r.map(csvCell).join(',')).join('\n') // BOM — Excel kirillni to'g'ri o'qishi uchun
}
export function downloadText(name, text, type = 'text/csv;charset=utf-8') {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([text], { type }))
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}

// ---------- daromad va to'lovlar ----------
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* */ } }
const EVT = 'am-money'
const emit = () => window.dispatchEvent(new Event(EVT))

export const loadRoyalties = () => read('am.royalties', [])
export function addRoyalty(r) { write('am.royalties', [{ id: `ry${Date.now().toString(36)}`, createdAt: new Date().toISOString(), ...r }, ...loadRoyalties()]); emit() }
export function removeRoyalty(id) { write('am.royalties', loadRoyalties().filter((r) => r.id !== id)); emit() }

export const loadPayouts = () => read('am.payouts', [])
export function addPayout(p) { write('am.payouts', [{ id: `po${Date.now().toString(36)}`, status: 'pending', createdAt: new Date().toISOString(), ...p }, ...loadPayouts()]); emit() }
export function updatePayout(id, patch) { write('am.payouts', loadPayouts().map((p) => (p.id === id ? { ...p, ...patch } : p))); emit() }

export function useMoney() {
  const [, bump] = useState(0)
  useEffect(() => {
    const on = () => bump((x) => x + 1)
    window.addEventListener(EVT, on)
    window.addEventListener('storage', on)
    return () => { window.removeEventListener(EVT, on); window.removeEventListener('storage', on) }
  }, [])
  return { royalties: loadRoyalties(), payouts: loadPayouts() }
}

// Ijodkor ulushi: leybl/ijodkor nisbati, so'ng splits bo'yicha akkaunt egasining qismi (1-qator)
export function ownerShare(app) {
  const artist = LABEL.distribution.artistShare / 100
  const splits = app?.splits ?? []
  const own = splits.length ? (Number(splits[0].share) || 0) / 100 : 1
  return artist * own
}

// Ijodkor hisobi: ishlangan, to'langan, kutilayotgan, mavjud balans
export function accountBalance(accountId, apps) {
  const mine = apps.filter((a) => a.accountId === accountId)
  const byApp = new Map(mine.map((a) => [a.id, a]))
  const rows = loadRoyalties().filter((r) => byApp.has(r.appId)).map((r) => ({ ...r, earned: Math.round(r.amount * ownerShare(byApp.get(r.appId))) }))
  const earned = rows.reduce((s, r) => s + r.earned, 0)
  const payouts = loadPayouts().filter((p) => p.accountId === accountId)
  const paid = payouts.filter((p) => p.status === 'paid').reduce((s, p) => s + p.amount, 0)
  const pending = payouts.filter((p) => p.status === 'pending').reduce((s, p) => s + p.amount, 0)
  return { rows, earned, paid, pending, available: earned - paid - pending, payouts }
}

export const fmtSum = (n) => `${Math.round(n).toLocaleString('ru-RU').replace(/,/g, ' ')} so'm`
export const maskCard = (num) => { const d = num.replace(/\D/g, ''); return d.length >= 4 ? `•••• ${d.slice(-4)}` : '' }

// ---------- daromad CSV: import (admin) va eksport (ijodkor) ----------
// Oddiy CSV o'quvchi: qo'shtirnoq, "," yoki ";" ajratuvchi, BOM
export function parseCsv(text) {
  const src = text.replace(/^\uFEFF/, '')
  const delim = (src.split('\n')[0].match(/;/g) ?? []).length > (src.split('\n')[0].match(/,/g) ?? []).length ? ';' : ','
  const rows = []
  let row = []
  let cell = ''
  let q = false
  for (let i = 0; i < src.length; i++) {
    const ch = src[i]
    if (q) {
      if (ch === '"' && src[i + 1] === '"') { cell += '"'; i++ } else if (ch === '"') q = false
      else cell += ch
    } else if (ch === '"') q = true
    else if (ch === delim) { row.push(cell.trim()); cell = '' }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && src[i + 1] === '\n') i++
      row.push(cell.trim()); cell = ''
      if (row.some(Boolean)) rows.push(row)
      row = []
    } else cell += ch
  }
  row.push(cell.trim())
  if (row.some(Boolean)) rows.push(row)
  return rows
}

export const ROYALTY_CSV_TEMPLATE = '\uFEFFReliz (ariza raqami yoki UPC),Davr,Platforma,Tinglashlar,Sof daromad (so\'m)\nAM-2026-0001,2026 IV chorak,Spotify,12500,1000000\n'

// Distribyutor hisobotini relizlarga moslab qo'shadi. Natija: { added, skipped: [{ line, reason }] }
export function importRoyaltyCsv(text, apps) {
  const rows = parseCsv(text)
  const head = (rows[0] ?? []).join(' ').toLowerCase()
  const body = /davr|period|platforma|platform|summa|daromad|amount/.test(head) ? rows.slice(1) : rows
  const byId = new Map(apps.map((a) => [a.id.toUpperCase(), a]))
  const byUpc = new Map(apps.filter((a) => a.release?.upc).map((a) => [a.release.upc, a]))
  const num = (v) => Number(String(v ?? '').replace(/[\s\u00a0]/g, '').replace(',', '.'))
  let added = 0
  const skipped = []
  body.forEach((r, i) => {
    const line = i + (body === rows ? 1 : 2)
    const [ref, period, platform, streams, amount] = r
    const key = (ref ?? '').trim()
    const app = byId.get(key.toUpperCase()) ?? byUpc.get(key.replace(/\s/g, ''))
    if (!app) return skipped.push({ line, reason: `«${key || '—'}» reliz topilmadi` })
    const sum = Math.round(num(amount))
    if (!period || !sum) return skipped.push({ line, reason: 'davr yoki summa yo\'q' })
    addRoyalty({ appId: app.id, period: period.trim(), platform: (platform || 'Boshqa').trim(), streams: Math.round(num(streams)) || 0, amount: sum })
    added++
  })
  return { added, skipped }
}

export function earningsToCsv(rows, titleOf) {
  const out = [['Davr', 'Reliz', 'Platforma', 'Tinglashlar', "Sizning ulushingiz (so'm)"]]
  for (const r of rows) out.push([r.period, titleOf(r.appId), r.platform, r.streams ?? 0, r.earned])
  return '\uFEFF' + out.map((r) => r.map(csvCell).join(',')).join('\n')
}
