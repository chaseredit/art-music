import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import Sidebar, { NAV } from './Sidebar.jsx'
import RightPanel from './RightPanel.jsx'
import PlayerBar, { MobilePlayer } from './PlayerBar.jsx'
import Logo from './Logo.jsx'
import { ChevronLeft, ChevronRight, Close, Search } from './Icons.jsx'
import { GENRES, STATS, fmtNum } from '../data/api.js'
import Cover, { initialsOf } from './Cover.jsx'
import { useAccount } from '../artist/accounts.js'
import NotificationBell from '../artist/NotificationBell.jsx'
import { Toaster } from './share.jsx'
import PrefsMenu from './PrefsMenu.jsx'
import Snow, { Garland } from './Snow.jsx'
import { LABEL } from '../data/label.js'
import { usePlayer } from '../player/PlayerContext.jsx'

function AccountButton() {
  const acc = useAccount()
  if (!acc) return <Link to="/login" className="acc-btn login"><span>Ijodkor kirishi</span></Link>
  const name = acc.alias || acc.name
  return (
    <>
    <NotificationBell accountId={acc.id} />
    <Link to="/studio" className="acc-btn" title="Ijodkor kabineti">
      <Cover art={{ h1: 275, h2: 320, h3: 210, pattern: 0, ...(acc.avatar && { src: acc.avatar }) }} round initials={initialsOf(name)} initialsSize="11px" />
      <span>{name}</span>
    </Link>
    </>
  )
}

function Topbar({ scrolled }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [params] = useSearchParams()
  const onSearch = pathname === '/search'
  const [value, setValue] = useState(onSearch ? params.get('q') ?? '' : '')
  const inputRef = useRef(null)

  useEffect(() => {
    if (onSearch) {
      setValue(params.get('q') ?? '')
      inputRef.current?.focus()
    } else setValue('')
  }, [onSearch]) // eslint-disable-line react-hooks/exhaustive-deps

  const change = (v) => {
    setValue(v)
    navigate(v ? `/search?q=${encodeURIComponent(v)}` : '/search', { replace: onSearch })
  }

  return (
    <div className={`topbar${scrolled ? ' scrolled' : ''}`}>
      <span className="m-logo"><Logo /></span>
      <button className="round-btn nav-hist" onClick={() => navigate(-1)} aria-label="Orqaga"><ChevronLeft /></button>
      <button className="round-btn nav-hist" onClick={() => navigate(1)} aria-label="Oldinga"><ChevronRight /></button>
      <label className="search-box">
        <Search />
        <span className="sr-only">Qidiruv</span>
        <input
          ref={inputRef}
          value={value}
          onChange={(e) => change(e.target.value)}
          placeholder={`Qo'shiq, ijodkor yoki albom — ${fmtNum(STATS.tracks)} ta trek ichidan`}
          type="search"
          enterKeyHint="search"
        />
        {value && <button type="button" onClick={() => change('')} aria-label="Tozalash" style={{ display: 'grid' }}><Close /></button>}
      </label>
      <span className="topbar-spacer" />
      <PrefsMenu />
      <AccountButton />
    </div>
  )
}

// Bosh sahifa tepasi: qidiruv o'rniga oddiy havolalar
const LAND_NAV = [['/distribution', 'Distributsiya'], ['/label', 'Leybl haqida'], ['/artists', 'Ijodkorlar'], ['/music', 'Tinglash']]
function LandTopbar({ scrolled }) {
  return (
    <div className={`topbar land-top${scrolled ? ' scrolled' : ''}`}>
      <Logo />
      <nav aria-label="Asosiy menyu">{LAND_NAV.map(([to, label]) => <Link key={to} to={to}>{label}</Link>)}</nav>
      <span className="topbar-spacer" />
      <PrefsMenu />
      <AccountButton />
    </div>
  )
}

function Footer() {
  return (
    <footer className="footer">
      <div>
        <Logo />
        <p>Art Music — musiqa leybli. {fmtNum(STATS.tracks)} qo'shiq, {STATS.artists} ijodkor — hammasi bir joyda.</p>
      </div>
      <div>
        <b>Musiqa</b>
        <Link to="/playlist/top100">Top 100</Link>
        <Link to="/playlist/new">Yangi qo'shiqlar</Link>
        <Link to="/tracks">Barcha treklar</Link>
        <Link to="/artists">Ijodkorlar</Link>
      </div>
      <div>
        <b>Janrlar</b>
        {GENRES.slice(0, 4).map((g) => <Link key={g.id} to={`/genre/${g.id}`}>{g.name}</Link>)}
      </div>
      <div>
        <b>Art Music</b>
        <Link to="/label">Leybl haqida</Link>
        <Link to="/releases">Relizlar</Link>
        <Link to="/distribution">Distributsiya</Link>
        <Link to="/demo">Demo yuborish</Link>
        <Link to="/label#contact">Bog'lanish</Link>
        <Link to="/faq">FAQ</Link>
        <Link to="/terms">Foydalanish shartlari</Link>
        <Link to="/privacy">Maxfiylik siyosati</Link>
        <Link to="/admin">Admin panel</Link>
      </div>
      <div className="footer-copy">© {new Date().getFullYear()} Art Music. Barcha huquqlar himoyalangan.</div>
    </footer>
  )
}

function MobileNav() {
  return (
    <nav className="mnav" aria-label="Mobil menyu">
      {NAV.filter((n) => n.mobile).map(({ to, label, short, icon: Icon, end }) => (
        <NavLink key={to} to={to} end={end}><Icon />{short ?? label}</NavLink>
      ))}
    </nav>
  )
}

export default function Layout() {
  const ref = useRef(null)
  const { pathname, hash } = useLocation()
  const [scrolled, setScrolled] = useState(false)
  // Bosh sahifada pleyer faqat shu safar musiqa qo'yilgan bo'lsa ko'rinadi
  const { playing } = usePlayer()
  const [used, setUsed] = useState(false)
  useEffect(() => { if (playing) setUsed(true) }, [playing])
  const landing = pathname === '/'
  const showPlayer = !landing || used

  useEffect(() => {
    if (!ref.current) return
    const target = hash && document.getElementById(hash.slice(1))
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    else ref.current.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, hash])

  return (
    <div className={`app${landing ? ` app--land${used ? ' with-player' : ''}` : ''}`}>
      {!landing && <Sidebar />}
      <main className="main panel">
        <Garland />
        <div className="main-scroll scrollbar" ref={ref} onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 8)}>
          {landing ? <LandTopbar scrolled={scrolled} /> : <Topbar scrolled={scrolled} />}
          {LABEL.site.announcement && <div className="announce">{LABEL.site.announcement}</div>}
          <Outlet />
          <div className="page" style={{ paddingTop: 0 }}><Footer /></div>
        </div>
      </main>
      {!landing && <RightPanel />}
      {showPlayer && <PlayerBar />}
      {showPlayer && <MobilePlayer />}
      <MobileNav />
      <Toaster />
      <Snow />
    </div>
  )
}
