import { useMemo, useState } from 'react'
import { ArtistCard } from '../components/Cards.jsx'
import FeaturedArtist from '../components/FeaturedArtist.jsx'
import { Search } from '../components/Icons.jsx'
import { GENRES, normalize, topArtists } from '../data/api.js'

const all = topArtists(10000)

export default function ArtistsPage() {
  const [genre, setGenre] = useState('all')
  const [q, setQ] = useState('')
  const [limit, setLimit] = useState(48)
  const list = useMemo(() => {
    const n = normalize(q)
    return all.filter((a) => (genre === 'all' || a.genre === genre) && (!n || normalize(a.name).includes(n)))
  }, [genre, q])
  const own = list.filter((a) => !a.label)
  const prime = list.filter((a) => a.label)
  return (
    <div className="page">
      <h1 className="page-title">Bizning ijodkorlar <span style={{ color: 'var(--text-3)', fontSize: '0.6em' }}>{own.length}</span></h1>
      <label className="search-box" style={{ marginBottom: 16 }}>
        <Search /><input value={q} onChange={(e) => { setQ(e.target.value); setLimit(48) }} placeholder="Ijodkor ismini yozing" />
      </label>
      <div className="chips">
        <button className={`chip${genre === 'all' ? ' active' : ''}`} onClick={() => setGenre('all')}>Hammasi</button>
        {GENRES.map((g) => (
          <button key={g.id} className={`chip${genre === g.id ? ' active' : ''}`} onClick={() => { setGenre(g.id); setLimit(48) }}>{g.name}</button>
        ))}
      </div>
      {genre === 'all' && !q && <FeaturedArtist />}
      <div className="grid-cards">
        {own.slice(0, limit).map((a) => <ArtistCard key={a.id} artist={a} />)}
      </div>
      {prime.length > 0 && (
        <>
          <h2 className="page-title" style={{ marginTop: 48 }}><span data-no-i18n>PRIME Records</span> <span style={{ color: 'var(--text-3)', fontSize: '0.6em' }}>{prime.length}</span></h2>
          <div className="grid-cards">{prime.map((a) => <ArtistCard key={a.id} artist={a} />)}</div>
        </>
      )}
      {!list.length && <div className="empty"><b>Ijodkor topilmadi</b></div>}
      {limit < own.length && (
        <div className="more-row"><button className="btn btn-ghost" onClick={() => setLimit((l) => l + 48)}>Yana ko'rsatish</button></div>
      )}
    </div>
  )
}
