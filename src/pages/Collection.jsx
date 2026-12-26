import { useMemo, useState } from 'react'
import { ShareButton } from '../components/share.jsx'
import { Link, useParams } from 'react-router-dom'
import Cover from '../components/Cover.jsx'
import TrackList from '../components/TrackList.jsx'
import { AlbumCard, ArtistCard, Section } from '../components/Cards.jsx'
import { Heart, Pause, Play, Search, Shuffle } from '../components/Icons.jsx'
import {
  artistAlbums, genreArtists, genreTracks, getAlbum, getArtist, getGenre, getPlaylist,
  normalize, plural, toTracks, totalDuration,
} from '../data/api.js'
import { useIsListPlaying, useLibrary, usePlayer } from '../player/PlayerContext.jsx'
import NotFound from './NotFound.jsx'

export function CollectionHeader({ art, type, title, desc, meta, round, initials, banner, aside, under }) {
  const head = (
    <header className={`coll-head${banner ? ' has-banner' : ''}`} style={{ '--h1': art.h1, '--h2': art.h2, ...(banner && { '--banner': `url("${banner}")` }) }}>
      <Cover art={art} round={round} initials={initials} initialsSize="72px" />
      <div className="coll-info">
        <span className="coll-type">{type}</span>
        <h1>{title}</h1>
        {under}
        {desc && <p className="coll-desc">{desc}</p>}
        {meta && <div className="coll-meta">{meta}</div>}
      </div>
      {aside}
    </header>
  )
  // O'ram — banner ko'rinishi ekran emas, sahifa ustunining kengligiga qarab tanlanishi uchun
  return banner ? <div className="coll-head-wrap">{head}</div> : head
}

export function PlayActions({ tracks, children, shareTitle }) {
  const { playList, toggle, shuffle, toggleShuffle } = usePlayer()
  const { active, playing } = useIsListPlaying(tracks)
  return (
    <div className="coll-actions">
      <button className="btn btn-primary" onClick={() => (active ? toggle() : playList(tracks, 0))} disabled={!tracks.length}>
        {playing ? <><Pause /> Pauza</> : <><Play /> Tinglash</>}
      </button>
      <button
        className={`round-btn lg${shuffle ? ' on' : ''}`}
        title="Aralash tinglash"
        aria-label="Aralash tinglash"
        onClick={() => {
          if (!shuffle) toggleShuffle()
          playList(tracks, Math.floor(Math.random() * tracks.length))
        }}
      ><Shuffle /></button>
      {shareTitle && <ShareButton title={shareTitle} text={`${shareTitle} — Art Music`} />}
      {children}
    </div>
  )
}

function FilteredTracks({ tracks, showAlbum = true, numbered }) {
  const [q, setQ] = useState('')
  const shown = useMemo(() => {
    const n = normalize(q)
    return n ? tracks.filter((t) => normalize(t.title).includes(n)) : tracks
  }, [q, tracks])
  return (
    <>
      {tracks.length > 12 && (
        <div className="coll-actions" style={{ marginTop: -10 }}>
          <label className="search-box filter-box">
            <Search /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Trek qidirish" />
          </label>
        </div>
      )}
      <TrackList tracks={shown} queue={tracks} showAlbum={showAlbum} showCover={!numbered} />
      {!shown.length && <div className="empty"><b>Hech narsa topilmadi</b></div>}
    </>
  )
}

export function AlbumPage() {
  const { id } = useParams()
  const album = getAlbum(id)
  const { liked } = useLibrary()
  if (!album) return <NotFound />
  const artist = getArtist(album.artistId)
  const tracks = toTracks(album.trackIds)
  const more = artistAlbums(artist.id).filter((a) => a.id !== album.id)
  const likedCount = tracks.filter((t) => liked.has(t.id)).length
  return (
    <div className="page">
      <CollectionHeader
        art={album.cover}
        type={album.type}
        title={album.title}
        meta={<>
          <Link to={`/artist/${artist.id}`}>{artist.name}</Link>
          <span className="dot">{album.year}</span>
          <span className="dot">{plural(tracks.length, 'trek')}</span>
          <span className="dot">{totalDuration(tracks)}</span>
        </>}
      />
      <PlayActions tracks={tracks} shareTitle={`${album.title} — ${artist.name}`}>
        {likedCount > 0 && <span className="free-chip"><Heart filled /> {likedCount} sevimli</span>}
      </PlayActions>
      <TrackList tracks={tracks} showAlbum={false} showCover={false} />
      {more.length > 0 && (
        <div style={{ marginTop: 40 }}>
          <Section title={`${artist.name}: boshqa relizlar`} to={`/artist/${artist.id}`} carousel>
            {more.map((a) => <AlbumCard key={a.id} album={a} showArtist={false} />)}
          </Section>
        </div>
      )}
    </div>
  )
}

export function PlaylistPage() {
  const { id } = useParams()
  const pl = getPlaylist(id)
  const tracks = useMemo(() => (pl ? toTracks(pl.trackIds) : []), [pl])
  if (!pl) return <NotFound />
  return (
    <div className="page">
      <CollectionHeader
        art={pl.cover}
        type="Pleylist"
        title={pl.title}
        desc={pl.desc}
        meta={<><b style={{ color: 'var(--text)' }}>Art Music</b><span className="dot">{plural(tracks.length, 'trek')}</span><span className="dot">{totalDuration(tracks)}</span></>}
      />
      <PlayActions tracks={tracks} shareTitle={pl.title} />
      <FilteredTracks tracks={tracks} />
    </div>
  )
}

export function GenrePage() {
  const { id } = useParams()
  const genre = getGenre(id)
  const tracks = useMemo(() => (genre ? genreTracks(genre.id) : []), [genre])
  const [limit, setLimit] = useState(50)
  if (!genre) return <NotFound />
  const art = { h1: genre.hue, h2: (genre.hue + 60) % 360, h3: (genre.hue + 200) % 360, pattern: 0 }
  return (
    <div className="page">
      <CollectionHeader art={art} type="Janr" title={genre.name} desc={genre.desc}
        meta={<span>{plural(tracks.length, 'trek')}</span>} />
      <PlayActions tracks={tracks} shareTitle={genre.name} />
      <Section title="Ijodkorlar" carousel col="150px">
        {genreArtists(genre.id, 16).map((a) => <ArtistCard key={a.id} artist={a} />)}
      </Section>
      <Section title="Eng ko'p tinglanganlar">
        <TrackList tracks={tracks.slice(0, limit)} queue={tracks} />
        {limit < tracks.length && (
          <div className="more-row"><button className="btn btn-ghost" onClick={() => setLimit((l) => l + 50)}>Yana ko'rsatish ({tracks.length - limit})</button></div>
        )}
      </Section>
    </div>
  )
}
