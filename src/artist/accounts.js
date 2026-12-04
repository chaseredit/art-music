// Ijodkor akkauntlari (DEMO): backend yo'q — hammasi shu brauzerda saqlanadi.
//   akkauntlar → localStorage 'am.accounts'   (parol SHA-256 xesh ko'rinishida)
//   sessiya    → localStorage 'am.session'
//   tinglashlar→ localStorage 'am.plays'
// Haqiqiy server ulanganda shu modul API so'rovlari bilan almashtiriladi.
import { useEffect, useState } from 'react'
import { notify } from './notifications.js'

const ACC = 'am.accounts'
const SES = 'am.session'
const PLAYS = 'am.plays'
const EVT = 'am-session'

const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* to'lgan yoki private */ } }

async function hash(email, password) {
  const data = new TextEncoder().encode(`am:${email.trim().toLowerCase()}:${password}`)
  const buf = await crypto.subtle.digest('SHA-256', data)
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export const loadAccounts = () => read(ACC, [])
const saveAccounts = (list) => write(ACC, list)
const publicView = ({ passHash, ...rest }) => rest // eslint-disable-line no-unused-vars

export async function signUp(form) {
  const email = form.email.trim().toLowerCase()
  const list = loadAccounts()
  if (list.some((a) => a.email === email)) throw new Error("Bu email bilan akkaunt allaqachon bor")
  const acc = {
    id: `acc${Date.now().toString(36)}`,
    email,
    passHash: await hash(email, form.password),
    name: form.name.trim(),
    alias: form.alias.trim(),
    phone: form.phone.trim(),
    genre: form.genre,
    bio: '',
    avatar: '',
    banner: '',
    links: { instagram: '', telegram: '', youtube: '' },
    createdAt: new Date().toISOString(),
  }
  saveAccounts([...list, acc])
  setSession(acc.id)
  notify(acc.id, { type: 'welcome', title: "Art Music'ga xush kelibsiz! 👋", text: "Birinchi qo'shig'ingizni yuklang — u darhol saytda tinglanadi.", link: '/studio/upload' })
  return publicView(acc)
}

export async function logIn(email, password) {
  const e = email.trim().toLowerCase()
  const acc = loadAccounts().find((a) => a.email === e)
  if (!acc || acc.passHash !== (await hash(e, password))) throw new Error("Email yoki parol noto'g'ri")
  setSession(acc.id)
  return publicView(acc)
}

export function logOut() { setSession(null) }

export function updateAccount(id, patch) {
  saveAccounts(loadAccounts().map((a) => (a.id === id ? { ...a, ...patch } : a)))
  window.dispatchEvent(new Event(EVT))
}

function setSession(id) {
  if (id) write(SES, id); else { try { localStorage.removeItem(SES) } catch { /* */ } }
  window.dispatchEvent(new Event(EVT))
}

export function currentAccount() {
  const id = read(SES, null)
  const acc = id && loadAccounts().find((a) => a.id === id)
  return acc ? publicView(acc) : null
}

// Kirgan ijodkor (yoki null); kirish/chiqishda yangilanadi
export function useAccount() {
  const [acc, setAcc] = useState(currentAccount)
  useEffect(() => {
    const on = () => setAcc(currentAccount())
    window.addEventListener(EVT, on)
    window.addEventListener('storage', on)
    return () => { window.removeEventListener(EVT, on); window.removeEventListener('storage', on) }
  }, [])
  return acc
}

// ---------- tinglashlar ----------
export const getPlays = (id) => read(PLAYS, {})[id] ?? 0
export function addPlay(id) {
  const p = read(PLAYS, {})
  p[id] = (p[id] ?? 0) + 1
  write(PLAYS, p)
  return p[id]
}

// ---------- rasm: banner — 16:5 nisbatda qirqib, 1600 px kenglikka keltirish ----------
export async function imageToBanner(file, width = 1600, ratio = 16 / 5) {
  const bmp = await createImageBitmap(file)
  let sw = bmp.width
  let sh = Math.round(sw / ratio)
  if (sh > bmp.height) { sh = bmp.height; sw = Math.round(sh * ratio) }
  const c = document.createElement('canvas')
  c.width = Math.min(width, sw)
  c.height = Math.round(c.width / ratio)
  c.getContext('2d').drawImage(bmp, (bmp.width - sw) / 2, (bmp.height - sh) / 2, sw, sh, 0, 0, c.width, c.height)
  return c.toDataURL('image/jpeg', 0.82)
}

// ---------- rasm: kvadrat qilib qirqish va kichraytirish (data URL) ----------
export async function imageToDataUrl(file, size = 600) {
  const bmp = await createImageBitmap(file)
  const s = Math.min(bmp.width, bmp.height)
  const c = document.createElement('canvas')
  c.width = c.height = size
  c.getContext('2d').drawImage(bmp, (bmp.width - s) / 2, (bmp.height - s) / 2, s, s, 0, 0, size, size)
  return c.toDataURL('image/jpeg', 0.85)
}
