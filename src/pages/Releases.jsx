import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AlbumCard } from '../components/Cards.jsx'
import { GENRES, allReleases, fmtNum } from '../data/api.js'

const TYPES = [
  { id: 'all', label: 'Hammasi' },
  { id: 'Albom', label: 'Albomlar' },
  { id: 'EP', label: "EP'lar" },
  { id: 'Singl', label: 'Singllar' },
]
const PAGE = 60

export default function ReleasesPage() {
  const [params, setParams] = useSearchParams()
  const type = params.get('type') ?? 'all'
  const genre = params.get('genre') ?? 'all'
  const [limit, setLimit] = useState(PAGE)
  const list = useMemo(() => allReleases({ type, genre }), [type, genre])
  const set = (k, v) => { const p = new URLSearchParams(params); p.set(k, v); setParams(p, { replace: true }); setLimit(PAGE) }

  // yillar bo'yicha guruhlash
  const groups = []
  for (const a of list.slice(0, limit)) {
    const last = groups[groups.length - 1]
    if (last && last.year === a.year) last.items.push(a)
    else groups.push({ year: a.year, items: [a] })
  }

  return (
    <div className="page">
      <h1 className="page-title">Relizlar <span style={{ color: 'var(--text-3)', fontSize: '0.6em' }}>{fmtNum(list.length)}</span></h1>
      <div className="chips">
        {TYPES.map((t) => <button key={t.id} className={`chip${type === t.id ? ' active' : ''}`} onClick={() => set('type', t.id)}>{t.label}</button>)}
      </div>
      <div className="chips">
        <button className={`chip${genre === 'all' ? ' active' : ''}`} onClick={() => set('genre', 'all')}>Barcha janrlar</button>
        {GENRES.map((g) => <button key={g.id} className={`chip${genre === g.id ? ' active' : ''}`} onClick={() => set('genre', g.id)}>{g.name}</button>)}
      </div>

      {groups.map((g) => (
        <section key={g.year} className="section">
          <div className="section-head"><div><h2>{g.year}</h2></div></div>
          <div className="grid-cards">
            {g.items.map((a) => <AlbumCard key={a.id} album={a} />)}
          </div>
        </section>
      ))}

      {!list.length && <div className="empty"><b>Bu filtr bo'yicha reliz yo'q</b></div>}
      {limit < list.length && (
        <div className="more-row">
          <button className="btn btn-ghost" onClick={() => setLimit((l) => l + PAGE)}>Yana ko'rsatish ({fmtNum(list.length - limit)} qoldi)</button>
        </div>
      )}
    </div>
  )
}
