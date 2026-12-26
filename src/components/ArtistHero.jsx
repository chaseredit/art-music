import { VerifiedName } from './Cards.jsx'
import '../styles/showcase.css'

// O'z surati va o'z yozuvi bor ijodkor sarlavhasi (rasmlar: public/artists/<id>-hero.webp, <id>-word.webp)
export default function ArtistHero({ artist, type, meta }) {
  return (
    <header className="ah">
      <img className="ah-photo" src={artist.hero.photo} alt="" />
      <div className="ah-info">
        <span className="coll-type">{type}</span>
        <h1><img src={artist.hero.word} alt={artist.name} /><VerifiedName artist={{ verified: artist.verified }} /></h1>
        <p>{artist.bio}</p>
        <div className="coll-meta">{meta}</div>
      </div>
    </header>
  )
}
