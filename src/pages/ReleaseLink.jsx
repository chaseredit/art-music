import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Check, Disc } from '../components/Icons.jsx'
import { LABEL } from '../data/label.js'
import { loadDist } from '../admin/store.js'
import { normalizeApp, relTitle, useFileUrl } from '../dist/model.js'

const PRESAVE = 'am.presave'
const readPresave = () => { try { return JSON.parse(localStorage.getItem(PRESAVE)) ?? [] } catch { return [] } }

function useCountdown(date) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t) }, [])
  const ms = Math.max(0, new Date(`${date}T00:00:00`).getTime() - now)
  return { ms, d: Math.floor(ms / 86400000), h: Math.floor(ms / 3600000) % 24, m: Math.floor(ms / 60000) % 60, s: Math.floor(ms / 1000) % 60 }
}

// Reliz sahifasi (smart link): chiqqan bo'lsa — platforma tugmalari, hali chiqmagan bo'lsa — sanagich va pre-save
export default function ReleaseLink() {
  const { id } = useParams()
  const raw = loadDist().find((d) => d.id === id)
  const app = raw && normalizeApp(raw)
  const cover = useFileUrl(app?.coverKey)
  const r = app?.release ?? {}
  const cd = useCountdown(r.releaseDate || '2000-01-01')
  const [saved, setSaved] = useState(() => readPresave().includes(id))
  const [copied, setCopied] = useState(false)

  if (!app || ['rejected', 'taken_down'].includes(app.status)) {
    return (
      <div className="page"><div className="empty" style={{ paddingTop: 90 }}><Disc /><b>Reliz topilmadi</b><p>Bu reliz mavjud emas yoki olib tashlangan.</p><Link to="/" className="btn btn-primary">Bosh sahifa</Link></div></div>
    )
  }

  const links = LABEL.distribution.linkPlatforms.filter(([k]) => app.links?.[k])
  const released = app.status === 'released'
  const upcoming = !released && r.releaseDate && cd.ms > 0

  const presave = () => {
    const list = readPresave()
    if (!list.includes(id)) localStorage.setItem(PRESAVE, JSON.stringify([...list, id]))
    setSaved(true)
  }
  const copy = async () => {
    try { await navigator.clipboard.writeText(location.href); setCopied(true); setTimeout(() => setCopied(false), 1800) } catch { /* */ }
  }

  return (
    <div className="page">
      <div className="rl">
        <div className="rl-bg" style={cover ? { backgroundImage: `url("${cover}")` } : undefined} />
        <div className="rl-card panel">
          <div className="rl-cover">{cover ? <img src={cover} alt={relTitle(app)} /> : <Disc />}</div>
          <span className="hero-eyebrow">{r.type}{r.releaseDate ? ` · ${new Date(r.releaseDate).toLocaleDateString('uz')}` : ''}</span>
          <h1>{relTitle(app)}</h1>
          <p className="rl-artist">{app.alias || app.name}</p>

          {released && links.length > 0 && (
            <div className="rl-links">
              {links.map(([k, label]) => (
                <a key={k} href={app.links[k]} target="_blank" rel="noreferrer" className="rl-link"><b>{label}</b><span>Tinglash</span></a>
              ))}
            </div>
          )}
          {released && !links.length && <p className="rl-wait">Reliz chiqdi — platforma havolalari tez orada qo'shiladi.</p>}

          {upcoming && (
            <>
              <div className="rl-count">
                {[[cd.d, 'kun'], [cd.h, 'soat'], [cd.m, 'daqiqa'], [cd.s, 'soniya']].map(([v, l]) => <div key={l}><b>{String(v).padStart(2, '0')}</b><small>{l}</small></div>)}
              </div>
              <button className="btn btn-primary" onClick={presave} disabled={saved}>{saved ? <><Check /> Eslatma qo'yildi</> : 'Pre-save — chiqqanda eslatish'}</button>
            </>
          )}
          {!released && !upcoming && <p className="rl-wait">Reliz tayyorlanmoqda — tez orada platformalarda.</p>}

          <button className="btn btn-ghost btn-sm" onClick={copy}>{copied ? 'Havola nusxalandi ✓' : 'Havolani nusxalash'}</button>
          <small className="rl-foot">{LABEL.name} · {r.pLine ? `℗ ${r.pLine}` : ''}</small>
        </div>
      </div>
    </div>
  )
}
