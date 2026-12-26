import { Link } from 'react-router-dom'
import { ChevronRight } from './Icons.jsx'
import { artists } from '../data/catalog.js'
import { fmtNum } from '../data/api.js'
import '../styles/showcase.css'

// Past, ajralib turadigan kartochka: klipli ijodkorlar uchun
export default function FeaturedArtist() {
  return artists.filter((a) => a.videos).map((a) => (
    <Link key={a.id} to={`/artist/${a.id}`} className="sc-feature" aria-label={a.name}>
      <img className="sc-night" src={a.art.night} alt="" loading="lazy" />
      <img className="sc-word" src={a.art.word} alt="" />
      <small>{a.monthly ? `${fmtNum(a.monthly)} oylik tinglovchi` : `${a.videos.length} ta qo'shiq`}</small>
      <ChevronRight />
    </Link>
  ))
}
