import { useEffect } from 'react'
import { usePlayer } from './PlayerContext.jsx'

const BANDS = ['bass', 'mid', 'high']

// Elementga --bass, --mid, --high, --energy (0..1) CSS o'zgaruvchilarini har kadrda yozadi.
// React qayta render qilmaydi — faqat style o'zgaradi. Pauzada ham sekin harakatlanib turadi.
export function useAudioReactive(ref) {
  const { playing, getLevels } = usePlayer()

  useEffect(() => {
    const el = ref.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const out = { bass: 0, mid: 0, high: 0 }
    let avg = null
    const start = performance.now()
    let raf

    const tick = (now) => {
      const t = (now - start) / 1000
      let raw = playing ? getLevels() : null
      const real = !!raw && raw.bass + raw.mid + raw.high > 0.001
      if (playing && !real) {
        // Tahlil yo'q (CORS) — 120 BPM atrofidagi yumshoq "nafas"
        const beat = Math.pow(Math.max(0, Math.sin(t * Math.PI * 2)), 6)
        raw = { bass: 0.45 + beat * 0.5, mid: 0.4 + Math.sin(t * 1.3) * 0.15, high: 0.25 + Math.pow(Math.max(0, Math.sin(t * 8)), 8) * 0.4 }
      }

      if (raw && !avg) avg = { ...raw }
      // Pauzada ham glow o'chmaydi — sekin, yumshoq "nafas"
      const idle = { bass: 0.2 + Math.sin(t * 0.9) * 0.12, mid: 0.16 + Math.sin(t * 0.6 + 1) * 0.1, high: 0.1 + Math.sin(t * 1.7 + 2) * 0.08 }
      for (const k of BANDS) {
        let target = idle[k]
        if (raw) {
          // o'rtachaga nisbatan zarba: doimiy baland tovush emas, aynan urg'ular sezilsin
          avg[k] += (raw[k] - avg[k]) * 0.04
          const hit = Math.min(1, Math.max(0, (raw[k] - avg[k] * 0.8) * (k === 'bass' ? 2.6 : 3.2)))
          target = Math.max(idle[k] * 0.8, hit) // zarbalar orasida ham so'nmaydi
        }
        out[k] += (target - out[k]) * (target > out[k] ? 0.55 : 0.09) // tez ko'tarilish, sekin tushish
        el.style.setProperty(`--${k}`, out[k].toFixed(3))
      }
      el.style.setProperty('--energy', ((out.bass * 2 + out.mid + out.high) / 4).toFixed(3))

      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [playing, getLevels, ref])
}
