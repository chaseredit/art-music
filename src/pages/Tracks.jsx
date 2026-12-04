import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import TrackList from '../components/TrackList.jsx'
import { PlayActions } from './Collection.jsx'
import { GENRES, allTracks, fmtNum } from '../data/api.js'

const SORTS = [
  { id: 'popular', label: 'Mashhur' },
  { id: 'new', label: 'Yangi' },
  { id: 'az', label: 'A–Z' },
]
const PAGE = 100

export default function TracksPage() {
  const [params, setParams] = useSearchParams()
  const sort = params.get('sort') ?? 'popular'
  const genre = params.get('genre') ?? 'all'
  const [limit, setLimit] = useState(PAGE)
  const list = useMemo(() => allTracks({ sort, genre }), [sort, genre])
  const set = (k, v) => { const p = new URLSearchParams(params); p.set(k, v); setParams(p, { replace: true }); setLimit(PAGE) }
  return (
    <div className="page">
      <h1 className="page-title">Barcha treklar <span style={{ color: 'var(--text-3)', fontSize: '0.6em' }}>{fmtNum(list.length)}</span></h1>
      <div className="chips">
        {SORTS.map((s) => <button key={s.id} className={`chip${sort === s.id ? ' active' : ''}`} onClick={() => set('sort', s.id)}>{s.label}</button>)}
      </div>
      <div className="chips">
        <button className={`chip${genre === 'all' ? ' active' : ''}`} onClick={() => set('genre', 'all')}>Barcha janrlar</button>
        {GENRES.map((g) => <button key={g.id} className={`chip${genre === g.id ? ' active' : ''}`} onClick={() => set('genre', g.id)}>{g.name}</button>)}
      </div>
      <PlayActions tracks={list} />
      <TrackList tracks={list.slice(0, limit)} queue={list} />
      {limit < list.length && (
        <div className="more-row">
          <button className="btn btn-ghost" onClick={() => setLimit((l) => l + PAGE)}>
            Yana {Math.min(PAGE, list.length - limit)} ta ({fmtNum(list.length - limit)} qoldi)
          </button>
        </div>
      )}
    </div>
  )
}
