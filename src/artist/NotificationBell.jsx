import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { markAllRead, timeAgo, useNotifs } from './notifications.js'

const Bell = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
  </svg>
)

// Yuqori paneldagi qo'ng'iroqcha: o'qilmaganlar soni + ochiladigan ro'yxat
export default function NotificationBell({ accountId }) {
  const list = useNotifs(accountId)
  const unread = list.filter((n) => !n.read).length
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return
    const close = (e) => { if (!ref.current?.contains(e.target)) setOpen(false) }
    const esc = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc) }
  }, [open])

  const toggle = () => {
    setOpen((o) => !o)
    if (!open && unread) setTimeout(() => markAllRead(accountId), 1500) // ochilgach o'qilgan deb belgilanadi
  }

  return (
    <div className="bell" ref={ref}>
      <button className="round-btn" onClick={toggle} aria-label={`Bildirishnomalar${unread ? `, ${unread} ta yangi` : ''}`} aria-expanded={open}>
        <Bell />
        {unread > 0 && <span className="bell-badge">{unread > 9 ? '9+' : unread}</span>}
      </button>
      {open && (
        <div className="bell-pop panel" role="dialog" aria-label="Bildirishnomalar">
          <div className="bell-head">
            <b>Bildirishnomalar</b>
            {unread > 0 && <button onClick={() => markAllRead(accountId)}>Hammasini o'qildi</button>}
          </div>
          {list.length ? (
            <ul className="notif-list scrollbar">
              {list.map((n) => (
                <li key={n.id} className={n.read ? '' : 'unread'}>
                  <Link to={n.link || '/studio'} onClick={() => setOpen(false)}>
                    <b>{n.title}</b>{n.text && <small>{n.text}</small>}<em>{timeAgo(n.at)}</em>
                  </Link>
                </li>
              ))}
            </ul>
          ) : <p className="bell-empty">Hozircha xabar yo'q</p>}
        </div>
      )}
    </div>
  )
}
