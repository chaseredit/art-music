// Ijodkor bildirishnomalari (DEMO): localStorage 'am.notifs' — { [accountId]: [{ id, type, title, text, link, at, read }] }
// Haqiqiy serverda bular baza + push / Telegram bot / email orqali yuboriladi.
import { useEffect, useState } from 'react'

const KEY = 'am.notifs'
const EVT = 'am-notifs'
const MAX = 50

const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) ?? {} } catch { return {} } }
const write = (v) => { try { localStorage.setItem(KEY, JSON.stringify(v)) } catch { /* */ } }

export function notify(accountId, { type = 'info', title, text = '', link = '' }) {
  if (!accountId) return
  const all = read()
  const list = all[accountId] ?? []
  list.unshift({ id: `n${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`, type, title, text, link, at: new Date().toISOString(), read: false })
  all[accountId] = list.slice(0, MAX)
  write(all)
  window.dispatchEvent(new Event(EVT))
}

export const listNotifs = (accountId) => (accountId ? read()[accountId] ?? [] : [])

export function markAllRead(accountId) {
  const all = read()
  if (!all[accountId]) return
  all[accountId] = all[accountId].map((n) => ({ ...n, read: true }))
  write(all)
  window.dispatchEvent(new Event(EVT))
}

export function useNotifs(accountId) {
  const [list, setList] = useState(() => listNotifs(accountId))
  useEffect(() => {
    const on = () => setList(listNotifs(accountId))
    on()
    window.addEventListener(EVT, on)
    window.addEventListener('storage', on)
    return () => { window.removeEventListener(EVT, on); window.removeEventListener('storage', on) }
  }, [accountId])
  return list
}

// "5 daqiqa oldin" ko'rinishidagi vaqt
export function timeAgo(iso) {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000)
  if (s < 60) return 'hozirgina'
  if (s < 3600) return `${Math.floor(s / 60)} daqiqa oldin`
  if (s < 86400) return `${Math.floor(s / 3600)} soat oldin`
  if (s < 86400 * 7) return `${Math.floor(s / 86400)} kun oldin`
  return new Date(iso).toLocaleDateString('uz')
}

// Distributsiya holati o'zgarganda ijodkorga boradigan matnlar
export const DIST_MESSAGES = {
  approved: ['Shartnomangiz tasdiqlandi ✅', (r) => `«${r}» bo'yicha shartnoma leybl tomonidan imzolandi.`],
  sent: ['Reliz platformalarga yuborildi 🚀', (r) => `«${r}» platformalarga yuborildi. Odatda 2–7 kunda chiqadi.`],
  released: ['Relizingiz chiqdi! 🎉', (r) => `«${r}» endi platformalarda tinglanmoqda.`],
  rejected: ['Ariza rad etildi', (r) => `«${r}» bo'yicha ariza rad etildi. Sababini kabinetda ko'ring.`],
  needs_changes: ['Arizani tuzatish kerak ✏️', (r) => `«${r}» — leybl izoh qoldirdi. Tuzatib, qayta yuboring.`],
  taken_down: ['Reliz platformalardan olib tashlandi', (r) => `«${r}» olib tashlash so'rovingiz bajarildi.`],
}

export const PLAY_MILESTONES = [10, 100, 1000, 10000]
