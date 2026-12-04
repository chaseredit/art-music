import { useCallback, useEffect, useRef, useState } from 'react'
import { Close } from './Icons.jsx'

// Rasmni surib, kattalashtirib, ramka bo'yicha kesish oynasi.
// aspect — ramka nisbati (kenglik/balandlik), round — dumaloq ko'rinish (avatar), width — natija kengligi (px).
function Cropper({ file, aspect, round, width, title, onDone, onCancel }) {
  const boxRef = useRef(null)
  const [img, setImg] = useState(null)
  const [box, setBox] = useState({ w: 0, h: 0 })
  const [zoom, setZoom] = useState(1) // 1 = ramkani to'liq yopadigan eng kichik o'lcham
  const [pos, setPos] = useState({ x: 0, y: 0 }) // rasm markazining ramka markazidan siljishi (px)
  const drag = useRef(null)

  useEffect(() => {
    const url = URL.createObjectURL(file)
    const im = new Image()
    im.onload = () => setImg(im)
    im.src = url
    return () => URL.revokeObjectURL(url)
  }, [file])

  useEffect(() => {
    const measure = () => {
      const w = boxRef.current?.clientWidth ?? 0
      setBox({ w, h: w / aspect })
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [aspect])

  const base = img && box.w ? Math.max(box.w / img.width, box.h / img.height) : 1
  const scale = base * zoom
  const dw = img ? img.width * scale : 0
  const dh = img ? img.height * scale : 0

  // rasm ramkadan chiqib, bo'sh joy qolmasin
  const clamp = useCallback((p, dW = dw, dH = dh) => {
    const mx = Math.max(0, (dW - box.w) / 2)
    const my = Math.max(0, (dH - box.h) / 2)
    return { x: Math.min(mx, Math.max(-mx, p.x)), y: Math.min(my, Math.max(-my, p.y)) }
  }, [dw, dh, box])

  const setZoomClamped = (z) => {
    const nz = Math.min(4, Math.max(1, z))
    const s = base * nz
    setZoom(nz)
    setPos((p) => clamp(p, img.width * s, img.height * s))
  }

  const onDown = (e) => {
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { x: e.clientX, y: e.clientY, start: pos }
  }
  const onMove = (e) => {
    if (!drag.current) return
    const d = drag.current
    setPos(clamp({ x: d.start.x + e.clientX - d.x, y: d.start.y + e.clientY - d.y }))
  }
  const onUp = () => { drag.current = null }
  const onWheel = (e) => { if (img) setZoomClamped(zoom - e.deltaY * 0.0015) }

  const apply = () => {
    const out = document.createElement('canvas')
    out.width = Math.min(width, Math.round(img.width * (box.w / dw)))
    out.height = Math.round(out.width / aspect)
    // ramkaning rasm ichidagi koordinatalari
    const sx = (dw / 2 - box.w / 2 - pos.x) / scale
    const sy = (dh / 2 - box.h / 2 - pos.y) / scale
    out.getContext('2d').drawImage(img, sx, sy, box.w / scale, box.h / scale, 0, 0, out.width, out.height)
    onDone(out.toDataURL('image/jpeg', 0.86))
  }

  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onCancel()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onCancel])

  return (
    <div className="a-modal-back" onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
      <div className="a-modal panel cropper" role="dialog" aria-modal="true" aria-label={title}>
        <div className="a-modal-head"><h3>{title}</h3><button className="round-btn" onClick={onCancel} aria-label="Yopish"><Close /></button></div>
        <div
          ref={boxRef}
          className={`crop-box${round ? ' round' : ''}`}
          style={{ height: box.h || undefined, aspectRatio: box.h ? undefined : aspect }}
          onPointerDown={img ? onDown : undefined}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onWheel={onWheel}
        >
          {img && (
            <img
              src={img.src}
              alt=""
              draggable={false}
              style={{ width: dw, height: dh, transform: `translate(calc(-50% + ${pos.x}px), calc(-50% + ${pos.y}px))` }}
            />
          )}
          <span className="crop-frame" />
        </div>
        <div className="crop-zoom">
          <span>−</span>
          <input type="range" className="range" min={1} max={4} step={0.01} value={zoom} disabled={!img}
            style={{ '--val': `${((zoom - 1) / 3) * 100}%` }} aria-label="Kattalashtirish"
            onChange={(e) => setZoomClamped(Number(e.target.value))} />
          <span>+</span>
        </div>
        <p className="crop-hint">Rasmni surib joylashtiring, slayder yoki g'ildirak bilan kattalashtiring</p>
        <div className="a-modal-foot">
          <button className="btn btn-ghost" onClick={onCancel}>Bekor qilish</button>
          <button className="btn btn-primary" onClick={apply} disabled={!img}>Qo'llash</button>
        </div>
      </div>
    </div>
  )
}

// const [cropper, crop] = useImageCropper()
// crop(file, { aspect: 16 / 5, width: 1600, title: 'Banner' }, (dataUrl) => ...)
// {cropper} ni JSX ichiga qo'ying.
export function useImageCropper() {
  const [job, setJob] = useState(null)
  const crop = useCallback((file, opts, onDone) => { if (file) setJob({ file, opts, onDone }) }, [])
  const cropper = job && (
    <Cropper
      file={job.file}
      aspect={job.opts.aspect ?? 1}
      round={job.opts.round}
      width={job.opts.width ?? 600}
      title={job.opts.title ?? 'Rasmni kesish'}
      onCancel={() => setJob(null)}
      onDone={(url) => { job.onDone(url); setJob(null) }}
    />
  )
  return [cropper, crop]
}
