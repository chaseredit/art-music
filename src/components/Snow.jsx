import { useEffect, useRef } from 'react'
import { usePrefs } from '../prefs.js'

// Yangi yil qori: butun ekran ustida, bosishlarga xalaqit bermaydi.
export default function Snow() {
  const { snow } = usePrefs()
  const ref = useRef(null)

  useEffect(() => {
    if (!snow) return
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const dpr = Math.min(2, devicePixelRatio || 1)
    let w = 0
    let h = 0
    let flakes = []
    const make = (top) => ({
      x: Math.random() * w,
      y: top ? -10 : Math.random() * h,
      r: 0.8 + Math.random() * 2.4,
      vy: 18 + Math.random() * 40,
      sway: 10 + Math.random() * 25,
      ph: Math.random() * Math.PI * 2,
      a: 0.35 + Math.random() * 0.55,
    })
    const resize = () => {
      w = innerWidth
      h = innerHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const n = Math.round(Math.min(140, (w * h) / 12000))
      flakes = Array.from({ length: n }, () => make(false))
    }
    resize()
    addEventListener('resize', resize)

    let last = performance.now()
    let raf
    const draw = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = '#fff'
      for (const f of flakes) {
        f.y += f.vy * dt
        f.ph += dt * 0.8
        if (f.y > h + 10) Object.assign(f, make(true))
        ctx.globalAlpha = f.a
        ctx.beginPath()
        ctx.arc(f.x + Math.sin(f.ph) * f.sway, f.y, f.r, 0, Math.PI * 2)
        ctx.fill()
      }
      if (!still && !document.hidden) raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    const vis = () => { if (!document.hidden && !still) { last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(draw) } }
    document.addEventListener('visibilitychange', vis)
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', resize); document.removeEventListener('visibilitychange', vis) }
  }, [snow])

  if (!snow) return null
  return <canvas ref={ref} className="snow" aria-hidden="true" />
}

// Archa chiroqlari — yuqori panel tepasida
export function Garland() {
  const { snow } = usePrefs()
  if (!snow) return null
  return <div className="garland" aria-hidden="true">{Array.from({ length: 28 }, (_, i) => <i key={i} />)}</div>
}
