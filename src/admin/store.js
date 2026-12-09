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
// Ikki qatlam:
//  1) e'lon qilingan (hamma ko'radi) — public/site-data.json, sayt ochilganda yuklanadi
//  2) qoralama (faqat shu brauzer) — localStorage 'am.admin'; "E'lon qilish" bosilganda 1-ga yoziladi
const EMPTY = () => ({ tracks: {}, artists: {}, albums: {}, label: {}, site: {} })
let published = EMPTY()

export async function loadPublished() {
  try {
    const res = await fetch(`${import.meta.env.BASE_URL}site-data.json?t=${Date.now()}`, { cache: 'no-store' })
    if (res.ok) published = { ...EMPTY(), ...(await res.json()) }
  } catch { /* fayl yo'q yoki internet yo'q — standart qiymatlar */ }
  return published
}
export const getPublished = () => published

const merge = (a, b) => {
  const out = { ...a }
  for (const [k, v] of Object.entries(b ?? {})) out[k] = v && typeof v === 'object' && !Array.isArray(v) && a?.[k] && typeof a[k] === 'object' && !Array.isArray(a[k]) ? merge(a[k], v) : v
  return out
}
export const loadDraft = () => ({ ...EMPTY(), ...read(KEY, {}) })
export const loadOverrides = () => merge(published, loadDraft())

// Qoralamada nechta o'zgarish bor (e'lon qilinmagan)
export function draftCount() {
  const d = read(KEY, {})
  return ['tracks', 'artists', 'albums'].reduce((n, k) => n + Object.keys(d[k] ?? {}).length, 0) + (Object.keys(d.label ?? {}).length ? 1 : 0) + (Object.keys(d.site ?? {}).length ? 1 : 0)
}

export function saveOverride(kind, id, patch) {
  const o = read(KEY, {})
  o[kind] ??= {}
  if (kind === 'label' || kind === 'site') o[kind] = merge(o[kind], patch)
  else o[kind][id] = { ...o[kind][id], ...patch }
  write(KEY, o)
  window.dispatchEvent(new Event('am-draft'))
}

// Qoralamani bekor qilish (e'lon qilingan holat qoladi)
export function resetOverrides() {
  try { localStorage.removeItem(KEY) } catch { /* */ }
  window.dispatchEvent(new Event('am-draft'))
}

// ---------- E'lon qilish: GitHub orqali (server kerak emas) ----------
// Admin o'z GitHub tokenini kiritadi (faqat shu brauzerda saqlanadi). E'lon qilinganda
// rasmlar public/uploads/ ga, o'zgarishlar public/site-data.json ga yoziladi; GitHub Actions saytni 1–2 daqiqada yangilaydi.
const GH = 'am.github'
export const loadGithub = () => read(GH, { repo: 'chaseredit/art-music', branch: 'main', token: '' })
export const saveGithub = (v) => write(GH, v)

async function gh(cfg, path, init = {}) {
  const res = await fetch(`https://api.github.com/repos/${cfg.repo}/${path}`, {
    ...init,
    headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${cfg.token}`, 'X-GitHub-Api-Version': '2022-11-28', ...init.headers },
  })
  if (!res.ok && res.status !== 404) {
    const msg = res.status === 401 ? "Token noto'g'ri yoki muddati o'tgan" : res.status === 403 ? "Tokenga repoga yozish ruxsati berilmagan" : `GitHub xatosi ${res.status}`
    throw new Error(msg)
  }
  return res
}

const b64 = (text) => btoa(unescape(encodeURIComponent(text)))

async function putFile(cfg, path, base64, message) {
  const cur = await gh(cfg, `contents/${path}?ref=${cfg.branch}`)
  const sha = cur.status === 200 ? (await cur.json()).sha : undefined
  await gh(cfg, `contents/${path}`, { method: 'PUT', body: JSON.stringify({ message, content: base64, branch: cfg.branch, ...(sha && { sha }) }) })
}

export async function checkGithub(cfg) {
  const res = await fetch(`https://api.github.com/repos/${cfg.repo}`, { headers: { Authorization: `Bearer ${cfg.token}`, Accept: 'application/vnd.github+json' } })
  if (!res.ok) throw new Error(res.status === 401 ? "Token noto'g'ri" : `Repo topilmadi (${res.status})`)
  const j = await res.json()
  if (!j.permissions?.push) throw new Error("Tokenga yozish (Contents: write) ruxsati yo'q")
  return true
}

// data: URL rasmlarni fayl qilib yuklaydi va o'rniga yo'l qo'yadi
async function uploadImages(cfg, obj, onStep) {
  const walk = async (o) => {
    for (const [k, v] of Object.entries(o)) {
      if (typeof v === 'string' && v.startsWith('data:image/')) {
        const ext = v.slice(11, v.indexOf(';')).replace('jpeg', 'jpg')
        const name = `uploads/${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}.${ext}`
        onStep?.(`Rasm yuklanmoqda: ${name}`)
        await putFile(cfg, `public/${name}`, v.slice(v.indexOf(',') + 1), `Admin: rasm ${name}`)
        o[k] = name
      } else if (v && typeof v === 'object') await walk(v)
    }
  }
  await walk(obj)
}

export async function publishSite(onStep) {
  const cfg = loadGithub()
  if (!cfg.token) throw new Error('Avval GitHub tokenini kiriting')
  onStep?.("GitHub bilan bog'lanilmoqda…")
  await checkGithub(cfg)
  const data = loadOverrides()
  await uploadImages(cfg, data, onStep)
  data.updatedAt = new Date().toISOString()
  onStep?.("O'zgarishlar yozilmoqda…")
  await putFile(cfg, 'public/site-data.json', b64(JSON.stringify(data, null, 2) + '\n'), "Admin: sayt ma'lumotlari yangilandi")
  published = data
  resetOverrides()
  return data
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
