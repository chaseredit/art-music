import { loadPublished } from './admin/store.js'
import { applyPrefs } from './prefs.js'

// Avval admin e'lon qilgan o'zgarishlar (site-data.json) yuklanadi, keyin sayt chiziladi
applyPrefs()
loadPublished().finally(() => import('./boot.jsx'))
