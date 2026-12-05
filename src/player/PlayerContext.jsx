import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { getTrack, trackArtists } from '../data/api.js'
import { canAnalyse, createAnalyser, needsCrossOrigin } from './analyser.js'
import { addPlay } from '../artist/accounts.js'
import { notify, PLAY_MILESTONES } from '../artist/notifications.js'

const PlayerCtx = createContext(null)
const TimeCtx = createContext({ time: 0, duration: 0 })
const LibraryCtx = createContext(null)

const load = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback }
}
const save = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* private mode */ }
}

export function PlayerProvider({ children }) {
  const audioRef = useRef(null)
  const analyserRef = useRef(null)
  if (!audioRef.current && typeof Audio !== 'undefined') {
    // Sahifada bitta <audio> bo'lsin (React dev rejimida komponent ikki marta chizilsa ham)
    let el = document.getElementById('am-audio')
    if (!el) {
      el = new Audio()
      el.id = 'am-audio'
      el.preload = 'metadata'
      if (needsCrossOrigin()) el.crossOrigin = 'anonymous'
      // iOS Safari sahifaga biriktirilgan <audio> ni fonda (ekran qulflanganda) ishonchliroq chaladi
      el.setAttribute('playsinline', '')
      el.setAttribute('webkit-playsinline', '')
      el.hidden = true
      document.body?.appendChild(el)
    }
    audioRef.current = el
    analyserRef.current = createAnalyser(el)
  }
  const audio = audioRef.current

  const [queue, setQueue] = useState(() => load('am.queue', []))
  const [index, setIndex] = useState(() => load('am.index', 0))
  const [playing, setPlaying] = useState(false)
  const [loading, setLoading] = useState(false)
  const [shuffle, setShuffle] = useState(() => load('am.shuffle', false))
  const [repeat, setRepeat] = useState(() => load('am.repeat', 'off')) // off | all | one
  const [volume, setVolumeState] = useState(() => load('am.volume', 0.8))
  const [muted, setMuted] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)

  const [liked, setLiked] = useState(() => new Set(load('am.liked', [])))
  const [recent, setRecent] = useState(() => load('am.recent', []))

  const current = queue[index] ? getTrack(queue[index]) : null

  // refs so audio event handlers always see fresh state
  const stateRef = useRef({})
  stateRef.current = { queue, index, shuffle, repeat }

  useEffect(() => save('am.queue', queue.slice(0, 500)), [queue])
  useEffect(() => save('am.index', index), [index])
  useEffect(() => save('am.shuffle', shuffle), [shuffle])
  useEffect(() => save('am.repeat', repeat), [repeat])
  useEffect(() => save('am.volume', volume), [volume])
  useEffect(() => save('am.liked', [...liked]), [liked])
  useEffect(() => save('am.recent', recent), [recent])

  useEffect(() => {
    if (!audio) return
    audio.volume = volume
    audio.muted = muted
  }, [audio, volume, muted])

  // load source when the current track changes
  const autoplayRef = useRef(false)
  useEffect(() => {
    if (!audio || !current) return
    if (audio.dataset.trackId === current.id) return
    audio.dataset.trackId = current.id
    setTime(0)
    setDuration(current.duration)
    if (!current.audio) {
      // demo trek: audio fayl yo'q — chalinmaydi, pleyerda "audio yo'q" ko'rinadi
      audio.pause()
      audio.removeAttribute('src')
      audio.load()
      setPlaying(false)
      setLoading(false)
      return
    }
    audio.src = current.audio
    if (autoplayRef.current) {
      setLoading(true)
      audio.play().catch(() => setPlaying(false))
    }
  }, [audio, current])

  // Trek almashganda: "yaqinda tinglangan", tinglash soni va bosqich bildirishnomasi
  const countedRef = useRef(null)
  useEffect(() => {
    if (!current?.audio || !autoplayRef.current || countedRef.current === current.id) return
    countedRef.current = current.id
    setRecent((r) => [current.id, ...r.filter((id) => id !== current.id)].slice(0, 50))
    current.plays = current.uploaded || current.real ? addPlay(current.id) : current.plays // ijodkor statistikasi uchun
    if (current.ownerId && PLAY_MILESTONES.includes(current.plays)) {
      notify(current.ownerId, { type: 'plays', title: `«${current.title}» ${current.plays.toLocaleString('ru-RU')} marta tinglandi 🎧`, text: 'Tabriklaymiz! Qo\'shig\'ingiz tinglovchilarga yoqmoqda.', link: '/studio/tracks' })
    }
  }, [current])

  // Trekni darhol (shu hodisa ichida) yuklab boshlash. iOS'da ekran qulf bo'lsa, qo'shiq tugagach
  // JavaScript deyarli to'xtatiladi — React render'ini kutsak, keyingi trek chalinmay qoladi.
  const startNow = useCallback((id) => {
    const t = getTrack(id)
    if (!t?.audio) return
    audio.dataset.trackId = id
    audio.src = t.audio
    setTime(0)
    setDuration(t.duration)
    audio.play().catch(() => setPlaying(false))
  }, [audio])

  const pickNext = useCallback((dir) => {
    const { queue, index, shuffle, repeat } = stateRef.current
    if (!queue.length) return null
    if (shuffle && dir > 0 && queue.length > 1) {
      let n = index
      while (n === index) n = Math.floor(Math.random() * queue.length)
      return n
    }
    const n = index + dir
    if (n >= queue.length) return repeat === 'all' ? 0 : null
    if (n < 0) return 0
    return n
  }, [])

  const next = useCallback(() => {
    const n = pickNext(1)
    if (n === null) { audio.pause(); audio.currentTime = 0; return }
    autoplayRef.current = true
    if (n === stateRef.current.index) { audio.currentTime = 0; audio.play().catch(() => {}); return }
    startNow(stateRef.current.queue[n])
    setIndex(n)
  }, [audio, pickNext, startNow])

  const prev = useCallback(() => {
    if (audio.currentTime > 3) { audio.currentTime = 0; return }
    autoplayRef.current = true
    const n = pickNext(-1)
    if (n !== stateRef.current.index) startNow(stateRef.current.queue[n])
    setIndex(n)
  }, [audio, pickNext, startNow])

  useEffect(() => {
    if (!audio) return
    const on = {
      play: () => {
        setPlaying(true)
        if (canAnalyse(audio.src)) analyserRef.current.ensure()
      },
      pause: () => setPlaying(false),
      playing: () => setLoading(false),
      waiting: () => setLoading(true),
      timeupdate: () => setTime(audio.currentTime),
      loadedmetadata: () => setDuration(audio.duration),
      ended: () => {
        if (stateRef.current.repeat === 'one') { audio.currentTime = 0; audio.play(); return }
        next()
      },
      error: () => { setLoading(false); setPlaying(false) },
    }
    for (const [k, fn] of Object.entries(on)) audio.addEventListener(k, fn)
    return () => { for (const [k, fn] of Object.entries(on)) audio.removeEventListener(k, fn) }
  }, [audio, next])

  const toggle = useCallback(() => {
    if (!current || !current.audio) return
    if (audio.paused) {
      autoplayRef.current = true
      audio.play().catch(() => {})
    } else audio.pause()
  }, [audio, current])

  const playList = useCallback((list, start = 0) => {
    if (!list.length) return
    const ids = list.map((t) => t.id)
    const same = ids.length === queue.length && ids.every((id, i) => id === queue[i])
    if (same && start === index && current) { toggle(); return }
    autoplayRef.current = true
    setQueue(ids)
    setIndex(start)
    // o'sha trek allaqachon yuklangan bo'lsa, effekt qayta yuklamaydi — o'zimiz boshlaymiz
    if (ids[start] === audio.dataset.trackId) audio.play().catch(() => {})
  }, [audio, queue, index, current, toggle])

  const playAt = useCallback((i) => {
    autoplayRef.current = true
    setIndex(i)
    if (stateRef.current.queue[i] === audio.dataset.trackId) audio.play().catch(() => {})
  }, [audio])

  const seek = useCallback((t) => { audio.currentTime = t; setTime(t) }, [audio])

  // { bass, mid, high } 0..1 yoki null (tahlil mavjud emas)
  const getLevels = useCallback(() => analyserRef.current?.levels() ?? null, [])
  if (import.meta.env.DEV) window.__amLevels = getLevels

  const setVolume = useCallback((v) => { setVolumeState(v); setMuted(v === 0) }, [])
  const toggleMute = useCallback(() => setMuted((m) => !m), [])
  const toggleShuffle = useCallback(() => setShuffle((s) => !s), [])
  const cycleRepeat = useCallback(() => setRepeat((r) => (r === 'off' ? 'all' : r === 'all' ? 'one' : 'off')), [])

  const addNext = useCallback((track) => {
    setQueue((q) => {
      const copy = q.filter((id) => id !== track.id)
      const at = Math.min(stateRef.current.index + 1, copy.length)
      copy.splice(at, 0, track.id)
      return copy
    })
  }, [])

  const likedRef = useRef(liked)
  likedRef.current = liked
  const toggleLike = useCallback((id) => {
    const adding = !likedRef.current.has(id)
    setLiked((s) => {
      const n = new Set(s)
      if (adding) n.add(id); else n.delete(id)
      return n
    })
    const t = adding && getTrack(id)
    if (t?.ownerId) notify(t.ownerId, { type: 'like', title: `«${t.title}» sevimlilarga qo'shildi ❤️`, text: "Bir tinglovchi qo'shig'ingizni sevimlilariga qo'shdi.", link: '/studio/tracks' })
  }, [])

  // Media Session — telefon qulf ekrani, bildirishnoma paneli va klaviatura media tugmalari
  useEffect(() => {
    if (!('mediaSession' in navigator) || !current) return
    const ms = navigator.mediaSession
    const art = current.cover?.src // ijodkor yuklagan muqova bo'lsa — o'sha
    ms.metadata = new MediaMetadata({
      title: current.title,
      artist: trackArtists(current).map((a) => a.name).join(', '),
      album: 'Art Music',
      artwork: art
        ? [{ src: art, sizes: '600x600', type: 'image/jpeg' }]
        : [{ src: `${import.meta.env.BASE_URL}logo.svg`, sizes: '512x512', type: 'image/svg+xml' }],
    })
    const set = (action, fn) => { try { ms.setActionHandler(action, fn) } catch { /* brauzer qo'llamaydi */ } }
    set('play', () => { autoplayRef.current = true; audio.play().catch(() => {}) })
    set('pause', () => audio.pause())
    set('nexttrack', next)
    set('previoustrack', prev)
    set('seekto', (d) => { audio.currentTime = d.seekTime; setTime(d.seekTime) })
    set('seekbackward', (d) => { audio.currentTime = Math.max(0, audio.currentTime - (d.seekOffset || 10)) })
    set('seekforward', (d) => { audio.currentTime = Math.min(audio.duration || 0, audio.currentTime + (d.seekOffset || 10)) })
  }, [audio, current, next, prev])

  // Qulf ekranidagi holat va progress
  useEffect(() => {
    if (!('mediaSession' in navigator)) return
    navigator.mediaSession.playbackState = playing ? 'playing' : 'paused'
  }, [playing])
  useEffect(() => {
    if (!('mediaSession' in navigator) || !navigator.mediaSession.setPositionState || !duration || !Number.isFinite(duration)) return
    try { navigator.mediaSession.setPositionState({ duration, position: Math.min(audio.currentTime, duration), playbackRate: audio.playbackRate || 1 }) } catch { /* */ }
  }, [audio, duration, playing])

  // Probel — ijro/pauza (matn kiritilayotganda emas)
  useEffect(() => {
    const onKey = (e) => {
      if (e.code !== 'Space' || e.target.closest('input, textarea, button, [contenteditable]')) return
      e.preventDefault()
      toggle()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [toggle])

  const player = useMemo(() => ({
    queue, index, current, playing, loading, shuffle, repeat, volume, muted,
    playList, playAt, toggle, next, prev, seek, setVolume, toggleMute, toggleShuffle, cycleRepeat, addNext, getLevels,
  }), [queue, index, current, playing, loading, shuffle, repeat, volume, muted,
    playList, playAt, toggle, next, prev, seek, setVolume, toggleMute, toggleShuffle, cycleRepeat, addNext, getLevels])

  const library = useMemo(() => ({ liked, recent, toggleLike }), [liked, recent, toggleLike])
  const timeValue = useMemo(() => ({ time, duration }), [time, duration])

  return (
    <PlayerCtx.Provider value={player}>
      <LibraryCtx.Provider value={library}>
        <TimeCtx.Provider value={timeValue}>{children}</TimeCtx.Provider>
      </LibraryCtx.Provider>
    </PlayerCtx.Provider>
  )
}

export const usePlayer = () => useContext(PlayerCtx)
export const useTime = () => useContext(TimeCtx)
export const useLibrary = () => useContext(LibraryCtx)

// Ushbu ro'yxat hozir ijro etilyaptimi?
export function useIsListPlaying(list) {
  const { queue, playing } = usePlayer()
  const active = list.length > 0 && list.length === queue.length && list.every((t, i) => t.id === queue[i])
  return { active, playing: active && playing }
}
