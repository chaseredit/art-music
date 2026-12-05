// Tinglovchining o'z pleylistlari (DEMO: shu brauzerda — localStorage 'am.myplaylists')
import { useEffect, useState } from 'react'

const KEY = 'am.myplaylists'
const EVT = 'am-myplaylists'
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) ?? [] } catch { return [] } }
const write = (v) => { try { localStorage.setItem(KEY, JSON.stringify(v)) } catch { /* */ } window.dispatchEvent(new Event(EVT)) }

export const loadMyPlaylists = read
export const getMyPlaylist = (id) => read().find((p) => p.id === id)

export function createMyPlaylist(title, trackIds = []) {
  const p = { id: `my${Date.now().toString(36)}`, title: title.trim() || 'Yangi pleylist', trackIds, createdAt: new Date().toISOString() }
  write([p, ...read()])
  return p
}
export function renameMyPlaylist(id, title) { write(read().map((p) => (p.id === id ? { ...p, title: title.trim() || p.title } : p))) }
export function deleteMyPlaylist(id) { write(read().filter((p) => p.id !== id)) }

// true — qo'shildi, false — allaqachon bor edi
export function addToMyPlaylist(id, trackId) {
  const list = read()
  const p = list.find((x) => x.id === id)
  if (!p || p.trackIds.includes(trackId)) return false
  p.trackIds = [...p.trackIds, trackId]
  write(list)
  return true
}
export function removeFromMyPlaylist(id, trackId) { write(read().map((p) => (p.id === id ? { ...p, trackIds: p.trackIds.filter((t) => t !== trackId) } : p))) }

export function useMyPlaylists() {
  const [list, setList] = useState(read)
  useEffect(() => {
    const on = () => setList(read())
    window.addEventListener(EVT, on)
    window.addEventListener('storage', on)
    return () => { window.removeEventListener(EVT, on); window.removeEventListener('storage', on) }
  }, [])
  return list
}
