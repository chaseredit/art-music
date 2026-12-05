// Ijro etilayotgan audioning chastota tahlili (bass / o'rta / baland).
//
// Diqqat: createMediaElementSource() ulangandan keyin audio faqat shu graf orqali eshitiladi.
// Agar fayl boshqa domendan CORS'siz kelsa, brauzer uni "jim" qiladi — shuning uchun tahlil
// faqat audio o'z domenimizdan (yoki CORS ruxsati bilan) kelganda yoqiladi.

const CORS_OK = import.meta.env.VITE_AUDIO_CORS === 'true'

// Telefon/planshetda sahifa fonga o'tganda (ekran qulflansa, boshqa ilovaga o'tilsa) brauzer
// AudioContext'ni to'xtatadi — tahlil grafi orqali o'tgan musiqa ham jim bo'lib qoladi.
// Shuning uchun mobil qurilmalarda tahlil yoqilmaydi: audio to'g'ridan-to'g'ri chalinadi va fonda davom etadi.
const IS_MOBILE = typeof navigator !== 'undefined' && (
  /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)
  || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) // iPadOS o'zini Mac deb ko'rsatadi
)

export function canAnalyse(url) {
  if (!url || IS_MOBILE || typeof AudioContext === 'undefined') return false
  try {
    return CORS_OK || new URL(url, location.href).origin === location.origin
  } catch {
    return false
  }
}

export const needsCrossOrigin = () => CORS_OK

export function createAnalyser(audio) {
  let ctx = null
  let analyser = null
  let data = null

  const ensure = () => {
    if (!ctx) {
      ctx = new AudioContext()
      const src = ctx.createMediaElementSource(audio)
      analyser = ctx.createAnalyser()
      analyser.fftSize = 512
      analyser.smoothingTimeConstant = 0.6
      src.connect(analyser)
      analyser.connect(ctx.destination)
      data = new Uint8Array(analyser.frequencyBinCount)
      // Sahifaga qaytilganda to'xtab qolgan kontekstni qayta yoqamiz (aks holda ovoz jim qoladi)
      document.addEventListener('visibilitychange', () => {
        if (ctx.state !== 'running' && !audio.paused) ctx.resume().catch(() => {})
      })
      ctx.onstatechange = () => {
        if (ctx.state !== 'running' && !audio.paused && document.visibilityState === 'visible') ctx.resume().catch(() => {})
      }
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {})
  }

  const avg = (from, to) => {
    let s = 0
    for (let i = from; i < to; i++) s += data[i]
    return s / ((to - from) * 255)
  }

  // ~86 Hz har bir bin (44.1 kHz / 512)
  const levels = () => {
    if (!analyser) return null
    analyser.getByteFrequencyData(data)
    return { bass: avg(1, 4), mid: avg(4, 32), high: avg(32, 120) }
  }

  return { ensure, levels }
}
