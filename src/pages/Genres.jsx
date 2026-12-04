import { Tile } from '../components/Cards.jsx'
import { GENRES, genreTracks, playlistsByKind, toTracks } from '../data/api.js'

export default function GenresPage() {
  const moods = playlistsByKind('mood')
  return (
    <div className="page">
      <h1 className="page-title">Janrlar</h1>
      <div className="tiles" style={{ marginBottom: 40 }}>
        {GENRES.map((g, i) => (
          <Tile key={g.id} to={`/genre/${g.id}`} title={g.name} sub={`${genreTracks(g.id).length} ta trek`} hue={g.hue}
            arts={[0, 1, 2].map((k) => ({ h1: (g.hue + k * 25) % 360, h2: (g.hue + 60) % 360, h3: (g.hue + 200) % 360, pattern: (i + k) % 5 }))} />
        ))}
      </div>
      <h2 className="page-title" style={{ fontSize: 24 }}>Kayfiyat va faoliyat</h2>
      <div className="tiles">
        {moods.map((p) => (
          <Tile key={p.id} to={`/playlist/${p.id}`} title={p.title} sub={p.desc} hue={p.cover.h1}
            arts={toTracks(p.trackIds.slice(0, 3)).map((t, i) => ({ ...p.cover, pattern: (p.cover.pattern + i + 1) % 5, h1: (p.cover.h1 + i * 30) % 360 }))} />
        ))}
      </div>
    </div>
  )
}
