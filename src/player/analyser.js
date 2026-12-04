// Ijro etilayotgan audioning chastota tahlili (bass / o'rta / baland).
//
// Diqqat: createMediaElementSource() ulangandan keyin audio faqat shu graf orqali eshitiladi.
// Agar fayl boshqa domendan CORS'siz kelsa, brauzer uni "jim" qiladi — shuning uchun tahlil
// faqat audio o'z domenimizdan (yoki CORS ruxsati bilan) kelganda yoqiladi.

const CORS_OK = import.meta.env.VITE_AUDIO_CORS === 'true'

export function canAnalyse(url) {
  if (!url || typeof AudioContext === 'undefined') return false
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
