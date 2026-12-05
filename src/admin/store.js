// Admin panel ma'lumotlari (DEMO): hammasi shu brauzerda saqlanadi.
//  - tahrirlar (qo'shiq / ijodkor / leybl)  → localStorage 'am.admin'
//  - demo arizalar                          → localStorage 'am.demos'
//  - yuklangan audio fayllar                → IndexedDB 'am-uploads'
// Haqiqiy backend ulanganda shu modul API so'rovlari bilan almashtiriladi.

const KEY = 'am.admin'
const DEMOS = 'am.demos'

const read = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback }
}
const write = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* private mode */ }
}

// ---------- tahrirlar ----------
export const loadOverrides = () => read(KEY, { tracks: {}, artists: {}, label: {} })

export function saveOverride(kind, id, patch) {
  const o = loadOverrides()
  o[kind] ??= {}
  if (kind === 'label') o.label = { ...o.label, ...patch }
  else o[kind][id] = { ...o[kind][id], ...patch }
  write(KEY, o)
}

export function resetOverrides() {
  try { localStorage.removeItem(KEY) } catch { /* */ }
}

// ---------- demo arizalar ----------
export const loadDemos = () => read(DEMOS, [])

export function addDemo(demo) {
  const list = loadDemos()
  list.unshift({ id: `d${Date.now()}`, status: 'new', createdAt: new Date().toISOString(), ...demo })
  write(DEMOS, list)
}

export function updateDemo(id, patch) {
  write(DEMOS, loadDemos().map((d) => (d.id === id ? { ...d, ...patch } : d)))
}

export function removeDemo(id) {
  write(DEMOS, loadDemos().filter((d) => d.id !== id))
}

// ---------- distributsiya arizalari ----------
const DIST = 'am.dist'
export const loadDist = () => read(DIST, [])

export function addDist(app) {
  const list = loadDist()
  const max = list.reduce((m, d) => Math.max(m, Number(d.id.split('-').pop()) || 0), 0) // o'chirilgan bo'lsa ham raqam takrorlanmaydi
  const n = String(max + 1).padStart(4, '0')
  const now = new Date().toISOString()
  const rec = { id: `AM-${new Date().getFullYear()}-${n}`, status: 'new', createdAt: now, history: [{ at: now, status: 'new', note: 'Ariza yuborildi' }], ...app }
  list.unshift(rec)
  write(DIST, list)
  return rec
}

export function updateDist(id, patch) {
  write(DIST, loadDist().map((d) => (d.id === id ? { ...d, ...patch, updatedAt: new Date().toISOString() } : d)))
}

// Holatni o'zgartirish + tarixga yozish (note — sabab yoki izoh)
export function setDistStatus(id, status, note = '', patch = {}) {
  const now = new Date().toISOString()
  write(DIST, loadDist().map((d) => (d.id === id
    ? { ...d, ...patch, status, adminNote: note || (status === 'new' ? '' : d.adminNote), updatedAt: now, history: [...(d.history ?? []), { at: now, status, note }] }
    : d)))
}

// Tuzatilgan arizani qayta yuborish: raqam saqlanadi, holat yana "new"
export function resubmitDist(id, data) {
  const now = new Date().toISOString()
  write(DIST, loadDist().map((d) => (d.id === id
    ? { ...d, ...data, id, status: 'new', adminNote: '', updatedAt: now, history: [...(d.history ?? []), { at: now, status: 'new', note: 'Tuzatilib qayta yuborildi' }] }
    : d)))
  return loadDist().find((d) => d.id === id)
}

export function removeDist(id) {
  write(DIST, loadDist().filter((d) => d.id !== id))
}

// ---------- yuklangan audio (IndexedDB) ----------
function db() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('am-uploads', 1)
    req.onupgradeneeded = () => req.result.createObjectStore('tracks', { keyPath: 'id' })
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

async function tx(mode, fn) {
  const d = await db()
  return new Promise((resolve, reject) => {
    const t = d.transaction('tracks', mode)
    const res = fn(t.objectStore('tracks'))
    t.oncomplete = () => resolve(res?.result)
    t.onerror = () => reject(t.error)
  })
}

export const saveUpload = (rec) => tx('readwrite', (s) => s.put(rec))
export const deleteUpload = (id) => tx('readwrite', (s) => s.delete(id))
export const listUploads = () => tx('readonly', (s) => s.getAll())

// Audio fayl davomiyligini brauzerning o'zi o'qiydi
export function audioDuration(file) {
  return new Promise((resolve) => {
    const a = new Audio()
    const url = URL.createObjectURL(file)
    a.preload = 'metadata'
    a.onloadedmetadata = () => { resolve(Math.round(a.duration) || 0); URL.revokeObjectURL(url) }
    a.onerror = () => { resolve(0); URL.revokeObjectURL(url) }
    a.src = url
  })
}

// ---------- kirish (demo parol) ----------
export const DEMO_PASSWORD = 'artmusic'
const AUTH = 'am.admin.auth'
export const isAuthed = () => { try { return sessionStorage.getItem(AUTH) === '1' } catch { return false } }
export const login = (pw) => {
  if (pw !== DEMO_PASSWORD) return false
  try { sessionStorage.setItem(AUTH, '1') } catch { /* */ }
  return true
}
export const logout = () => { try { sessionStorage.removeItem(AUTH) } catch { /* */ } }
