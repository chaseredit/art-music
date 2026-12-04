import { useEffect, useRef } from 'react'

// To'lqinsimon glow: bir nechta qalin sinus "lenta", CSS'da kuchli blur bilan yumshatiladi.
// Bass kuchi ota elementdagi --bass dan o'qiladi (useAudioReactive yozadi) — to'lqin balandligini oshiradi.
const LAYERS = [
  { color: [124, 58, 237], width: 0.13, amp: 0.15, k: 1.1, speed: 0.22, phase: 0, offset: 0.08 },
  { color: [217, 70, 239], width: 0.09, amp: 0.18, k: 1.5, speed: -0.17, phase: 2.1, offset: -0.02 },
  { color: [79, 70, 229], width: 0.11, amp: 0.12, k: 0.8, speed: 0.13, phase: 4.2, offset: 0.2 },
  { color: [236, 72, 153], width: 0.06, amp: 0.2, k: 2.0, speed: 0.28, phase: 1.3, offset: -0.14 },
]

export default function WaveGlow() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const host = canvas.parentElement
    const ctx = canvas.getContext('2d')
    const SCALE = 0.5 // baribir blur bo'ladi — past aniqlik yetarli va tez
    let w = 0
    let h = 0
    const resize = () => {
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = Math.max(1, Math.round(w * SCALE))
      canvas.height = Math.max(1, Math.round(h * SCALE))
      ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    let t = 0
    let last = performance.now()
    let raf

    const draw = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const bass = parseFloat(host.style.getPropertyValue('--bass')) || 0
      t += dt * (1 + bass * 1.5)

      ctx.clearRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'
      ctx.lineCap = 'round'
      for (const L of LAYERS) {
        const amp = h * L.amp * (1 + bass * 1.4)
        const kx = (L.k * Math.PI * 2) / w
        ctx.beginPath()
        for (let x = -40; x <= w + 40; x += 10) {
          const y = h * (0.5 + L.offset)
            + amp * Math.sin(x * kx + t * L.speed * 6 + L.phase)
            + amp * 0.35 * Math.sin(x * kx * 2.3 - t * L.speed * 4 + L.phase * 1.7)
          if (x === -40) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        const [r, g, b] = L.color
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${0.5 + bass * 0.4})`
        ctx.lineWidth = h * L.width * (1 + bass * 0.6)
        ctx.stroke()
      }
      if (!still) raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => { cancelAnimationFrame(raf); ro.disconnect() }
  }, [])

  return <canvas className="wave-glow" ref={ref} aria-hidden="true" />
}
