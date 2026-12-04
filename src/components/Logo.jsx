import { useState } from 'react'
import { Link } from 'react-router-dom'

// Belgi: "A" shaklidagi ekvalayzer ustunlari
export function LogoMark({ size = 28 }) {
  return (
    <svg className="logo-mark" width={size} height={size} viewBox="0 0 28 28" aria-hidden="true">
      <rect x="1.5" y="17" width="3.4" height="9" rx="1.7" fill="currentColor" opacity=".55" />
      <rect x="7" y="10" width="3.4" height="16" rx="1.7" fill="currentColor" opacity=".8" />
      <rect x="12.3" y="2" width="3.4" height="24" rx="1.7" fill="currentColor" />
      <rect x="17.6" y="10" width="3.4" height="16" rx="1.7" fill="currentColor" opacity=".8" />
      <rect x="23.1" y="17" width="3.4" height="9" rx="1.7" fill="currentColor" opacity=".55" />
      <rect x="5" y="18.6" width="18" height="2.6" rx="1.3" fill="currentColor" />
    </svg>
  )
}

// Agar public/logo.png qo'yilgan bo'lsa — o'sha ishlatiladi, aks holda chizilgan wordmark.
export default function Logo() {
  const [usePng, setUsePng] = useState(true)
  return (
    <Link to="/" className="brand" aria-label="Art Music — bosh sahifa">
      {usePng ? (
        <>
          <img className="brand-logo" src={`${import.meta.env.BASE_URL}logo.png`} alt="Art Music" onError={() => setUsePng(false)} />
          <span className="brand-compact"><LogoMark /></span>
        </>
      ) : (
        <>
          <LogoMark />
          <b className="wordmark">ART<span>MUSIC</span></b>
        </>
      )}
    </Link>
  )
}
