import { Link, useSearchParams } from 'react-router-dom'
import TrackList from '../components/TrackList.jsx'
import { Heart } from '../components/Icons.jsx'
import { CollectionHeader, PlayActions } from './Collection.jsx'
import { plural, toTracks, totalDuration } from '../data/api.js'
import { useLibrary } from '../player/PlayerContext.jsx'

export default function LibraryPage() {
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') === 'recent' ? 'recent' : 'liked'
  const { liked, recent } = useLibrary()
  const likedTracks = toTracks([...liked].reverse())
  const recentTracks = toTracks(recent)
  const list = tab === 'liked' ? likedTracks : recentTracks
  return (
    <div className="page">
      <CollectionHeader
        art={{ h1: 268, h2: 300, h3: 230, pattern: 0 }}
        type="Kutubxonam"
        title={tab === 'liked' ? "Sevimli qo'shiqlar" : 'Yaqinda tinglangan'}
        meta={list.length ? <><span>{plural(list.length, 'trek')}</span><span className="dot">{totalDuration(list)}</span></> : null}
      />
      <div className="chips">
        <button className={`chip${tab === 'liked' ? ' active' : ''}`} onClick={() => setParams({})}>Sevimlilar · {liked.size}</button>
        <button className={`chip${tab === 'recent' ? ' active' : ''}`} onClick={() => setParams({ tab: 'recent' })}>Yaqinda · {recent.length}</button>
      </div>
      {list.length ? (
        <>
          <PlayActions tracks={list} />
          <TrackList tracks={list} />
        </>
      ) : (
        <div className="empty">
          <Heart />
          <b>{tab === 'liked' ? "Hali sevimli qo'shiqlar yo'q" : "Hali hech narsa tinglamadingiz"}</b>
          <p>{tab === 'liked' ? "Qo'shiq yonidagi ♡ belgisini bosing — u shu yerda saqlanadi." : "Tinglagan qo'shiqlaringiz shu yerda paydo bo'ladi."}</p>
          <Link to="/" className="btn btn-primary" style={{ marginTop: 8 }}>Musiqa topish</Link>
        </div>
      )}
    </div>
  )
}
