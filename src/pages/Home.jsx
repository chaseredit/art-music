import { useMemo, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useAudioReactive } from '../player/useAudioReactive.js'
import WaveGlow from '../components/WaveGlow.jsx'
import { AlbumCard, ArtistCard, PlaylistCard, Section, Tile } from '../components/Cards.jsx'
import TrackList from '../components/TrackList.jsx'
import DistributionPromo from '../components/DistributionPromo.jsx'
import { Pause, Play, Sparkle } from '../components/Icons.jsx'
import {
  GENRES, STATS, fmtNum, getPlaylist, newAlbums, playlistsByKind, randomTracks, realTrackIds, toTracks, userUploads, topArtists, genreArtists,
} from '../data/api.js'
import { usePlayer } from '../player/PlayerContext.jsx'
import { LABEL } from '../data/label.js'
import { FaqList } from './Info.jsx'

// "Art Mix" — butun katalogdan tasodifiy 50 ta trek (sessiya davomida bir xil)
let mixCache = null

function MixHero() {
  const { playList, playing, toggle, queue } = usePlayer()
  const vibe = (mixCache ??= randomTracks(50))
  const vibeOn = vibe.length > 0 && queue.length === vibe.length && queue[0] === vibe[0].id
  const heroRef = useRef(null)
  const S = LABEL.site
  useAudioReactive(heroRef)
  return (
    <section ref={heroRef} className={`hero hero--stars reactive${playing ? ' playing' : ''}`}>
      <WaveGlow />
      <div className="hero-noise" />
      <div className="hero-shade" />
      <div className="hero-grid" />
      <div className="hero-content">
        <span className="hero-eyebrow">{S.heroEyebrow || 'Shaxsiy aralashma'}</span>
        <h1>{S.heroTitle || 'Art Mix'}</h1>
        {S.heroText ? <p>{S.heroText}</p> : <p>Cheksiz oqim: {fmtNum(STATS.tracks)} qo'shiq ichidan siz uchun tanlab, to'xtovsiz ijro etamiz.</p>}
        {/* Bitta tugma: hozir nima chalayotgan bo'lsa, shuni pauza/davom ettiradi */}
        <button className="btn btn-primary hero-play" onClick={() => (playing || vibeOn ? toggle() : playList(vibe, 0))}>
          {playing ? <><Pause /> Pauza</> : vibeOn ? <><Play /> Davom ettirish</> : <><Sparkle /> Tinglashni boshlash</>}
        </button>
        <div className="hero-stats">
          <span>{fmtNum(STATS.tracks)} trek</span>
          <span>{STATS.artists} ijodkor</span>
          <span>{STATS.genres} janr</span>
        </div>
      </div>
    </section>
  )
}

export default function Home() {
  const fresh = useMemo(() => toTracks(realTrackIds), [])
  const fromArtists = useMemo(() => userUploads().filter((t) => t.ownerId).slice(0, 10), [])
  const top = getPlaylist('top100')
  const topTracks = useMemo(() => toTracks(top?.trackIds ?? []), [top])
  const moods = playlistsByKind('mood')
  const charts = playlistsByKind('chart')
  const genrePl = playlistsByKind('genre')
  const albumsNew = useMemo(() => newAlbums(18), [])
  const artists = useMemo(() => topArtists(16), [])
  const maqomArtists = useMemo(() => genreArtists('maqom', 12), [])

  return (
    <div className="page">
      <MixHero />

      <DistributionPromo />

      {fromArtists.length > 0 && (
        <Section title="Ijodkorlardan yangi" sub="Ijodkorlar o'zlari yuklagan so'nggi qo'shiqlar">
          <TrackList tracks={fromArtists} showAlbum={false} head={false} />
        </Section>
      )}

      {fresh.length > 0 && (
        <Section title="Art Music tanlovi" to="/playlist/fresh" sub="Leybl yuklagan eng yangi qo'shiqlar">
          <TrackList tracks={fresh.slice(0, 10)} queue={fresh} showAlbum={false} head={false} />
        </Section>
      )}

      {moods.length > 0 && (
        <Section title="Kayfiyatga qarab" sub="Har bir lahza uchun o'z pleylisti">
          <div className="tiles">
            {moods.slice(0, 8).map((p) => (
              <Tile key={p.id} to={`/playlist/${p.id}`} title={p.title} sub={`${p.trackIds.length} ta trek`} hue={p.cover.h1}
                arts={toTracks(p.trackIds.slice(0, 3)).map((t, i) => ({ ...p.cover, pattern: (p.cover.pattern + i + 1) % 5, h1: (p.cover.h1 + i * 30) % 360 }))} />
            ))}
          </div>
        </Section>
      )}

      {topTracks.length > 0 && (
        <Section title="Top 100" to="/playlist/top100" sub="Eng ko'p tinglanayotganlar — hozir">
          <div className="chart-cols">
            <TrackList tracks={topTracks.slice(0, 15)} queue={topTracks} showAlbum={false} head={false} className="chart-inner" />
          </div>
        </Section>
      )}

      {albumsNew.length > 0 && (
        <Section title="Yangi relizlar" to="/releases" sub="Yangi chiqqan albom va EP'lar" carousel>
          {albumsNew.map((a) => <AlbumCard key={a.id} album={a} />)}
        </Section>
      )}

      {artists.length > 0 && (
        <Section title="Mashhur ijodkorlar" to="/artists" carousel col="150px">
          {artists.map((a) => <ArtistCard key={a.id} artist={a} />)}
        </Section>
      )}

      {charts.length + moods.length > 0 && (
        <Section title="Pleylistlar" sub="Qo'shiqlardan avtomatik tuzilgan to'plamlar" carousel>
          {[...charts, ...moods].map((p) => <PlaylistCard key={p.id} playlist={p} />)}
        </Section>
      )}

      <div className="stats-band">
        <div className="stat"><b>{fmtNum(STATS.tracks)}</b><span>qo'shiq</span></div>
        <div className="stat"><b>{STATS.artists}</b><span>ijodkor</span></div>
        <div className="stat"><b>{fmtNum(STATS.albums)}</b><span>albom va singl</span></div>
        <div className="stat"><b>{STATS.genres}</b><span>janr</span></div>
      </div>

      {genrePl.length > 0 && (
        <Section title="Janrlar bo'yicha" to="/genres" carousel>
          {genrePl.map((p) => <PlaylistCard key={p.id} playlist={p} />)}
        </Section>
      )}

      {maqomArtists.length > 0 && (
        <Section title="Maqom ustalari" to="/genre/maqom" sub="Mumtoz merosimiz" carousel col="150px">
          {maqomArtists.map((a) => <ArtistCard key={a.id} artist={a} />)}
        </Section>
      )}

      <Section title="Janrni tanlang" to="/genres">
        <div className="tiles">
          {GENRES.slice(0, 8).map((g, i) => (
            <Tile key={g.id} to={`/genre/${g.id}`} title={g.name} sub={g.desc} hue={g.hue}
              arts={[0, 1, 2].map((k) => ({ h1: (g.hue + k * 25) % 360, h2: (g.hue + 60) % 360, h3: (g.hue + 200) % 360, pattern: (i + k) % 5 }))} />
          ))}
        </div>
      </Section>

      <Section title="Distributsiya haqida savollar" to="/faq">
        <FaqList limit={5} />
        <div className="info-cta"><b>Relizingiz tayyormi?</b><Link to="/distribution" className="btn btn-primary">Ariza topshirish</Link></div>
      </Section>
    </div>
  )
}
