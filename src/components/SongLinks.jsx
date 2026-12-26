import Cover from './Cover.jsx'
import { YouTube } from './Icons.jsx'
import '../styles/showcase.css'
import { fmtTime } from '../data/api.js'

// Audio fayli hali saytda yo'q qo'shiqlar: oddiy trek qatoridek, bosilsa YouTube'da ochiladi
export default function SongLinks({ artist, from = 0 }) {
  return (
    <div className="tracklist no-album song-links">
      {artist.songs.map((s, i) => (
        <a key={s.id} className="track" href={`https://www.youtube.com/watch?v=${s.id}`} target="_blank" rel="noreferrer">
          <div className="t-num"><span>{from + i + 1}</span></div>
          <div className="t-main">
            <Cover art={s.cover} />
            <div className="t-info" data-no-i18n>
              <span className="t-title">{s.title}</span>
              <span className="t-artists">{s.with ? `${artist.name}, ${s.with}` : artist.name}</span>
            </div>
          </div>
          <div className="t-acts"><YouTube /></div>
          <div className="t-dur">{fmtTime(s.duration)}</div>
        </a>
      ))}
    </div>
  )
}
