import { useDeferredValue, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import TrackList from '../components/TrackList.jsx'
import { AlbumCard, ArtistCard, Section, Tile } from '../components/Cards.jsx'
import { Search as SearchIcon } from '../components/Icons.jsx'
import { GENRES, fmtNum, playlistsByKind, search, toTracks } from '../data/api.js'

export default function SearchPage() {
  const [params] = useSearchParams()
  const q = useDeferredValue(params.get('q') ?? '')
  const res = useMemo(() => search(q, 50), [q])

  if (!q.trim()) {
    const moods = playlistsByKind('mood')
    return (
      <div className="page">
        <h1 className="page-title">Ko'rib chiqing</h1>
        <div className="tiles" style={{ marginBottom: 40 }}>
          {GENRES.map((g, i) => (
            <Tile key={g.id} to={`/genre/${g.id}`} title={g.name} sub={g.desc} hue={g.hue}
              arts={[0, 1, 2].map((k) => ({ h1: (g.hue + k * 25) % 360, h2: (g.hue + 60) % 360, h3: (g.hue + 200) % 360, pattern: (i + k) % 5 }))} />
          ))}
        </div>
        <Section title="Kayfiyat">
          <div className="tiles">
            {moods.map((p) => (
              <Tile key={p.id} to={`/playlist/${p.id}`} title={p.title} sub={p.desc} hue={p.cover.h1}
                arts={toTracks(p.trackIds.slice(0, 3)).map((t, i) => ({ ...p.cover, pattern: (p.cover.pattern + i + 1) % 5, h1: (p.cover.h1 + i * 30) % 360 }))} />
            ))}
          </div>
        </Section>
      </div>
    )
  }

  const nothing = !res.tracks.length && !res.artists.length && !res.albums.length
  return (
    <div className="page">
      <h1 className="page-title" style={{ fontSize: 24 }}>«{q}» bo'yicha natijalar</h1>
      {nothing && (
        <div className="empty">
          <SearchIcon />
          <b>Hech narsa topilmadi</b>
          <p>Boshqacha yozib ko'ring yoki <Link to="/genres" style={{ color: 'var(--accent-3)' }}>janrlarni</Link> ko'rib chiqing.</p>
        </div>
      )}
      {res.artists.length > 0 && (
        <Section title="Ijodkorlar" carousel col="150px">
          {res.artists.map((a) => <ArtistCard key={a.id} artist={a} />)}
        </Section>
      )}
      {res.tracks.length > 0 && (
        <Section title="Qo'shiqlar" sub={res.total > res.tracks.length ? `${fmtNum(res.total)} ta topildi, eng mosi ${res.tracks.length} tasi ko'rsatilmoqda` : `${res.total} ta topildi`}>
          <TrackList tracks={res.tracks} />
        </Section>
      )}
      {res.albums.length > 0 && (
        <Section title="Albomlar" carousel>
          {res.albums.map((a) => <AlbumCard key={a.id} album={a} />)}
        </Section>
      )}
    </div>
  )
}
