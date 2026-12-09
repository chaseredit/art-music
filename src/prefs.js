import { useSyncExternalStore } from 'react'

// Foydalanuvchi sozlamalari: mavzu, til, qor. Brauzerda saqlanadi.
export const THEMES = [
  { id: 'purple', name: 'Binafsha', color: '#8b5cf6' },
  { id: 'ocean', name: 'Okean', color: '#3b82f6' },
  { id: 'rose', name: 'Shafaq', color: '#f43f5e' },
  { id: 'emerald', name: 'Zumrad', color: '#10b981' },
]
export const LANGS = [
  { id: 'uz', name: "O'zbekcha", short: 'UZ' },
  { id: 'ru', name: 'Русский', short: 'RU' },
  { id: 'en', name: 'English', short: 'EN' },
]

const KEY = 'am.prefs'
const month = new Date().getMonth()
const DEFAULTS = { theme: 'purple', lang: 'uz', snow: month === 11 || month <= 1 } // qor: dekabr–fevral

let saved = {}
try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') } catch { /* bo'sh */ }
let state = { ...DEFAULTS, ...saved }

// Admin belgilagan standartlar — foydalanuvchi o'zi tanlamagan sozlamalarga qo'llanadi
export function setPrefDefaults(d) {
  const snowOk = d.snow !== false && DEFAULTS.snow
  state = { ...DEFAULTS, theme: d.theme || DEFAULTS.theme, snow: snowOk, ...saved }
}
const subs = new Set()

export function applyPrefs() {
  const root = document.documentElement
  root.dataset.theme = state.theme
  root.lang = state.lang
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.content = '#07060c'
}

export function setPref(k, v) {
  state = { ...state, [k]: v }
  saved = { ...saved, [k]: v }
  try { localStorage.setItem(KEY, JSON.stringify(saved)) } catch { /* to'la */ }
  applyPrefs()
  subs.forEach((f) => f())
}
export const getPrefs = () => state
export const subscribePrefs = (f) => (subs.add(f), () => subs.delete(f))
export const usePrefs = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), getPrefs)
