import { Link } from 'react-router-dom'
import { artists } from '../data/catalog.js'
import { fmtNum } from '../data/api.js'
import '../styles/showcase.css'

// Keng, ajralib turadigan kartochka: klipli ijodkorlar uchun
export default function FeaturedArtist() {
  return artists.filter((a) => a.videos).map((a) => (
    <Link key={a.id} to={`/artist/${a.id}`} className="sc-feature" aria-label={a.name}>
      <img className="sc-word" src={a.art.word} alt="" />
      <img className="sc-cut" src={a.art.cut} alt="" loading="lazy" />
      <span>
        <b>{`${a.videos.length} ta qo'shiq`}</b>
        {a.monthly && <small>{fmtNum(a.monthly)} oylik tinglovchi</small>}
      </span>
    </Link>
  ))
}
