import { useEffect, useRef, useState } from 'react'
import { LANGS, THEMES, setPref, usePrefs } from '../prefs.js'

const Palette = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 22a10 10 0 1 1 10-10c0 2.8-2.2 4-4 4h-1.8a1.8 1.8 0 0 0-1.3 3.1A1.6 1.6 0 0 1 12 22Z" />
    <circle cx="7.5" cy="11" r="1.2" fill="currentColor" /><circle cx="10.5" cy="7" r="1.2" fill="currentColor" /><circle cx="15.5" cy="7.5" r="1.2" fill="currentColor" />
  </svg>
)

// Mavzu, til va qor — yuqori paneldagi tugma
export default function PrefsMenu() {
  const p = usePrefs()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useEffect(() => {
    if (!open) return
    const close = (e) => { if (!ref.current?.contains(e.target)) setOpen(false) }
    const esc = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', esc) }
  }, [open])

  return (
    <div className="prefs" ref={ref}>
      <button className="round-btn prefs-btn" onClick={() => setOpen((o) => !o)} aria-label="Sozlamalar" aria-expanded={open} title="Mavzu va til"><Palette /></button>
      {open && (
        <div className="prefs-pop" role="dialog" aria-label="Sozlamalar">
          <div>
            <h5>Mavzu</h5>
            <div className="prefs-themes">
              {THEMES.map((t) => (
                <button key={t.id} className={p.theme === t.id ? 'on' : ''} onClick={() => setPref('theme', t.id)}>
                  <span style={{ background: t.color }} />{t.name}
                </button>
              ))}
            </div>
          </div>
          <div>
            <h5>Til</h5>
            <div className="prefs-langs">
              {LANGS.map((l) => <button key={l.id} className={p.lang === l.id ? 'on' : ''} onClick={() => setPref('lang', l.id)} title={l.name}>{l.short}</button>)}
            </div>
          </div>
          <label className="prefs-snow">❄ Yangi yil qori<input type="checkbox" checked={p.snow} onChange={(e) => setPref('snow', e.target.checked)} /></label>
        </div>
      )}
    </div>
  )
}
