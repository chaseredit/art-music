import { useEffect, useRef, useState } from 'react'

// Sichqoncha / barmoq bilan imzo chizish. onChange(dataUrl | '') — shaffof fonli PNG.
export default function SignaturePad({ value, onChange, error }) {
  const ref = useRef(null)
  const drawing = useRef(false)
  const last = useRef(null)
  const [empty, setEmpty] = useState(!value)

  useEffect(() => {
    const c = ref.current
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    c.width = c.clientWidth * dpr
    c.height = c.clientHeight * dpr
    const ctx = c.getContext('2d')
    ctx.scale(dpr, dpr)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.strokeStyle = '#1b1240'
    if (value) {
      const img = new Image()
      img.onload = () => ctx.drawImage(img, 0, 0, c.clientWidth, c.clientHeight)
      img.src = value
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const pos = (e) => {
    const r = ref.current.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top, p: e.pressure || 0.5 }
  }

  const down = (e) => {
    e.preventDefault()
    ref.current.setPointerCapture(e.pointerId)
    drawing.current = true
    last.current = pos(e)
    const ctx = ref.current.getContext('2d')
    ctx.beginPath()
    ctx.arc(last.current.x, last.current.y, 1.2, 0, Math.PI * 2)
    ctx.fillStyle = '#1b1240'
    ctx.fill()
  }

  const move = (e) => {
    if (!drawing.current) return
    const p = pos(e)
    const ctx = ref.current.getContext('2d')
    const dist = Math.hypot(p.x - last.current.x, p.y - last.current.y)
    ctx.lineWidth = Math.max(1.4, 3.2 - dist * 0.08) // tez chizilsa ingichkaroq — haqiqiy ruchkaga o'xshash
    ctx.beginPath()
    ctx.moveTo(last.current.x, last.current.y)
    ctx.lineTo(p.x, p.y)
    ctx.stroke()
    last.current = p
  }

  const up = () => {
    if (!drawing.current) return
    drawing.current = false
    setEmpty(false)
    onChange(ref.current.toDataURL('image/png'))
  }

  const clear = () => {
    const c = ref.current
    c.getContext('2d').clearRect(0, 0, c.width, c.height)
    setEmpty(true)
    onChange('')
  }

  return (
    <div className={`sig${error ? ' has-error' : ''}`}>
      <div className="sig-pad">
        <canvas
          ref={ref}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          aria-label="Imzo chizish maydoni"
        />
        {empty && <span className="sig-hint">Shu yerga sichqoncha yoki barmoq bilan imzo chizing</span>}
        <span className="sig-line" />
      </div>
      <div className="sig-foot">
        {error ? <em>{error}</em> : <small>Imzo shartnomaga qo'yiladi</small>}
        <button type="button" className="btn btn-ghost btn-sm" onClick={clear} disabled={empty}>Tozalash</button>
      </div>
    </div>
  )
}
