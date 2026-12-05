import { useEffect, useState } from 'react'
import { Share } from './Icons.jsx'

// ---------- qisqa xabar (toast) ----------
export function toast(text) { window.dispatchEvent(new CustomEvent('am-toast', { detail: text })) }

export function Toaster() {
  const [msg, setMsg] = useState(null)
  useEffect(() => {
    let t
    const on = (e) => { setMsg(e.detail); clearTimeout(t); t = setTimeout(() => setMsg(null), 2200) }
    window.addEventListener('am-toast', on)
    return () => { window.removeEventListener('am-toast', on); clearTimeout(t) }
  }, [])
  return msg ? <div className="toast" role="status">{msg}</div> : null
}

// ---------- ulashish ----------
// path — sayt ichidagi yo'l (masalan "/album/al-new"); bo'lmasa joriy sahifa
export function siteUrl(path) {
  if (!path) return location.href
  return `${location.origin}${import.meta.env.BASE_URL.replace(/\/$/, '')}${path}`
}

export async function shareLink({ title, text, path }) {
  const url = siteUrl(path)
  if (navigator.share) {
    try { await navigator.share({ title, text: text ?? title, url }); return } catch (e) { if (e?.name === 'AbortError') return }
  }
  try {
    await navigator.clipboard.writeText(url)
    toast('Havola nusxalandi ✓')
  } catch {
    toast(url)
  }
}

export function ShareButton({ title, text, path, className = 'round-btn lg', label }) {
  return (
    <button type="button" className={className} title="Ulashish" aria-label="Ulashish" onClick={() => shareLink({ title, text, path })}>
      <Share />{label && <span>{label}</span>}
    </button>
  )
}
