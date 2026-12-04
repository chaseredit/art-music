// Sahifalar uchun qulay kirish nuqtasi: akkaunt funksiyalari + katalog bilan bog'lash.
import { rebuildIndex, registerArtistAccount } from '../data/api.js'

export { signUp, logIn, logOut, updateAccount, useAccount, currentAccount, getPlays, imageToDataUrl, imageToBanner } from './accounts.js'

// Akkaunt ma'lumoti o'zgargach (ro'yxatdan o'tish, profil) — ijodkor sahifasi va qidiruv yangilansin
export function registerAccountInCatalog(acc) {
  const a = registerArtistAccount(acc)
  rebuildIndex()
  return a
}
