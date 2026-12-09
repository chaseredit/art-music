// Sayt shu yerdan boshlanadi (main.jsx avval e'lon qilingan sozlamalarni yuklaydi)
import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { PlayerProvider } from './player/PlayerContext.jsx'
import { loadUserContent } from './data/userContent.js'
import './styles/app.css'
import './styles/dist.css'
import './artist/artist.css'
import './dist/dist2.css'
import { applyPrefs, getPrefs, setPrefDefaults, subscribePrefs } from './prefs.js'
import { LABEL } from './data/label.js'
import { startI18n } from './i18n/index.js'

// Admin tanlagan standart mavzu/qor (foydalanuvchi o'zi tanlamagan bo'lsa)
setPrefDefaults({ theme: LABEL.site.defaultTheme, snow: LABEL.site.snow })
applyPrefs()

// PWA: ilova kabi o'rnatish va tez ochilish (faqat tayyor build'da — dev rejimida kesh xalaqit beradi)
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {}))
}

// Ijodkorlar yuklagan qo'shiqlar katalogga qo'shilgach chiziladi
loadUserContent().finally(() => {
  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
        <PlayerProvider>
          <App />
        </PlayerProvider>
      </BrowserRouter>
    </React.StrictMode>,
  )
  // Til: sahifa matnlarini tanlangan tilga almashtirish
  const setLang = startI18n()
  subscribePrefs(() => setLang(getPrefs().lang))
})
