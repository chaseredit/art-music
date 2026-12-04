// Sayt ochilganda: ro'yxatdan o'tgan ijodkorlar va yuklangan qo'shiqlarni katalogga qo'shadi.
import { loadAccounts, getPlays } from '../artist/accounts.js'
import { listUploads } from '../admin/store.js'
import { rebuildIndex, registerArtistAccount, registerUpload } from './api.js'

export async function loadUserContent() {
  try {
    for (const acc of loadAccounts()) registerArtistAccount(acc)
    const recs = await listUploads()
    for (const r of recs) registerUpload(r, URL.createObjectURL(r.blob), getPlays(r.id))
  } catch (e) {
    console.warn('Foydalanuvchi kontenti yuklanmadi', e)
  }
  rebuildIndex()
}
