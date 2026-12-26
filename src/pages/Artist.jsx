import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import TrackList from '../components/TrackList.jsx'
import { AlbumCard, ArtistCard, Section, VerifiedName } from '../components/Cards.jsx'
import { initialsOf } from '../components/Cover.jsx'
import { CollectionHeader, PlayActions } from './Collection.jsx'
import {
  artistAlbums, artistTopTracks, artistTrackCount, fmtNum, fmtShort, getArtist, getGenre, similarArtists,
} from '../data/api.js'
import { MIN_LISTENERS, MIN_SUBS } from '../data/catalog.js'
import { Instagram, Telegram, YouTube } from '../components/Icons.jsx'
import ArtistShowcase from './ArtistShowcase.jsx'
import ArtistHero from '../components/ArtistHero.jsx'
import SongLinks from '../components/SongLinks.jsx'
import NotFound from './NotFound.jsx'

const SOCIAL = [['instagram', 'Instagram', Instagram], ['telegram', 'Telegram', Telegram], ['youtube', 'YouTube', YouTube]]

export default function ArtistPage() {
  const { id } = useParams()
  const artist = getArtist(id)
  const [expanded, setExpanded] = useState(false)
  const top = useMemo(() => (artist ? artistTopTracks(artist.id, 20) : []), [artist])
  if (!artist) return <NotFound />
  if (artist.videos) return <ArtistShowcase key={artist.id} artist={artist} />
  const albums = artistAlbums(artist.id)
  const genre = getGenre(artist.genre)
  const type = artist.verified ? 'Tasdiqlangan ijodkor' : 'Ijodkor'
  const meta = (
    <>
      {artist.listeners >= MIN_LISTENERS && <span>{fmtNum(artist.listeners)} oylik tinglovchi</span>}
      {artist.listeners >= MIN_LISTENERS && artist.monthly && <span className="dot">{artist.sources}</span>}
      {artist.youtube >= MIN_SUBS && <span className={artist.listeners >= MIN_LISTENERS ? 'dot' : undefined}>{fmtShort(artist.youtube)} YouTube obunachi</span>}
      <span className={artist.listeners >= MIN_LISTENERS || artist.youtube >= MIN_SUBS ? 'dot' : undefined}>{genre.name}</span>
      <span className="dot">{artistTrackCount(artist.id)} ta qo'shiq</span>
    </>
  )
  return (
    <div className="page">
      {artist.hero ? <ArtistHero artist={artist} type={type} meta={meta} /> : <CollectionHeader
        art={artist.cover}
        banner={artist.banner}
        round
        initials={initialsOf(artist.name)}
        type={type}
        title={<VerifiedName artist={artist} />}
        meta={meta}
        under={
          <div className="artist-about">
            <p>{artist.bio}</p>
            {artist.links && Object.values(artist.links).some(Boolean) && (
              <div className="artist-social">
                {SOCIAL.filter(([k]) => artist.links[k]).map(([k, label, Icon]) => (
                  <a key={k} href={artist.links[k]} target="_blank" rel="noreferrer" className={`social-btn s-${k}`} aria-label={label} title={label}><Icon /></a>
                ))}
              </div>
            )}
          </div>
        }
      />}
      {top.length > 0 && <PlayActions tracks={top} shareTitle={artist.name} />}

      {top.length > 0 && <Section title="Mashhur qo'shiqlar">
        <TrackList tracks={top.slice(0, expanded ? 20 : 5)} queue={top} head={false} />
        {top.length > 5 && (
          <div className="more-row" style={{ justifyContent: 'flex-start' }}>
            <button className="btn btn-ghost btn-sm" onClick={() => setExpanded((e) => !e)}>{expanded ? 'Kamroq' : "Ko'proq ko'rsatish"}</button>
          </div>
        )}
      </Section>}

      {artist.songs && (
        <Section title={top.length ? "Boshqa qo'shiqlari" : "Qo'shiqlar"} sub="YouTube'da ochiladi"><SongLinks artist={artist} from={top.length} /></Section>
      )}

      {albums.length > 0 && <Section title="Diskografiya" carousel>
        {albums.map((a) => <AlbumCard key={a.id} album={a} showArtist={false} />)}
      </Section>}


      <Section title="O'xshash ijodkorlar" carousel col="150px">
        {similarArtists(artist.id, 12).map((a) => <ArtistCard key={a.id} artist={a} />)}
      </Section>
    </div>
  )
}
