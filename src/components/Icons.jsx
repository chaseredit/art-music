const base = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.9, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }
const solid = { viewBox: '0 0 24 24', fill: 'currentColor', 'aria-hidden': true }

export const Home = () => <svg {...base}><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" /></svg>
export const Search = () => <svg {...base}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
export const Library = () => <svg {...base}><path d="M4 4v16M9 4v16M14 4l6 16" /></svg>
export const Users = () => <svg {...base}><circle cx="9" cy="8" r="4" /><path d="M2 21a7 7 0 0 1 14 0M16 4a4 4 0 0 1 0 8M22 21a7 7 0 0 0-4-6.3" /></svg>
export const Grid = () => <svg {...base}><rect x="3" y="3" width="7" height="7" rx="2" /><rect x="14" y="3" width="7" height="7" rx="2" /><rect x="3" y="14" width="7" height="7" rx="2" /><rect x="14" y="14" width="7" height="7" rx="2" /></svg>
export const Note = () => <svg {...base}><path d="M9 18V5l11-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="17" cy="16" r="3" /></svg>
export const Play = () => <svg {...solid}><path d="M7 4.8v14.4a1 1 0 0 0 1.5.86l12-7.2a1 1 0 0 0 0-1.72l-12-7.2A1 1 0 0 0 7 4.8z" /></svg>
export const Pause = () => <svg {...solid}><rect x="6" y="4" width="4" height="16" rx="1.2" /><rect x="14" y="4" width="4" height="16" rx="1.2" /></svg>
export const Next = () => <svg {...solid}><path d="M5 5.6v12.8a1 1 0 0 0 1.53.85L16 13.1V18a1 1 0 0 0 2 0V6a1 1 0 0 0-2 0v4.9L6.53 4.75A1 1 0 0 0 5 5.6z" /></svg>
export const Prev = () => <svg {...solid}><path d="M19 5.6v12.8a1 1 0 0 1-1.53.85L8 13.1V18a1 1 0 0 1-2 0V6a1 1 0 0 1 2 0v4.9l9.47-6.15A1 1 0 0 1 19 5.6z" /></svg>
export const Shuffle = () => <svg {...base}><path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5" /></svg>
export const Repeat = () => <svg {...base}><path d="m17 2 4 4-4 4" /><path d="M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4" /><path d="M21 13v1a4 4 0 0 1-4 4H3" /></svg>
export const Heart = ({ filled }) => (
  <svg {...base} fill={filled ? 'currentColor' : 'none'}><path d="M19.5 12.6 12 20l-7.5-7.4A4.9 4.9 0 0 1 12 6a4.9 4.9 0 0 1 7.5 6.6z" /></svg>
)
export const Volume = ({ level = 1 }) => (
  <svg {...base}>
    <path d="M11 5 6 9H2v6h4l5 4z" />
    {level === 0 ? <path d="m22 9-6 6M16 9l6 6" /> : <>
      <path d="M15.5 8.5a5 5 0 0 1 0 7" />
      {level > 0.5 && <path d="M19 5a10 10 0 0 1 0 14" />}
    </>}
  </svg>
)
export const Queue = () => <svg {...base}><path d="M3 6h13M3 12h13M3 18h9M17 15v6l4-3z" /></svg>
export const ChevronLeft = () => <svg {...base}><path d="m15 18-6-6 6-6" /></svg>
export const ChevronRight = () => <svg {...base}><path d="m9 18 6-6-6-6" /></svg>
export const ChevronDown = () => <svg {...base}><path d="m6 9 6 6 6-6" /></svg>
export const Plus = () => <svg {...base}><path d="M12 5v14M5 12h14" /></svg>
export const Check = () => <svg {...base}><path d="M20 6 9 17l-5-5" /></svg>
export const Share = () => <svg {...base}><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" /></svg>
export const Clock = () => <svg {...base}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
export const Verified = () => <svg viewBox="0 0 24 24" aria-hidden="true"><g fill="#2f8ff5"><circle cx="12" cy="12" r="8" /><circle cx="18.60" cy="12.00" r="4.4" /><circle cx="16.67" cy="16.67" r="4.4" /><circle cx="12.00" cy="18.60" r="4.4" /><circle cx="7.33" cy="16.67" r="4.4" /><circle cx="5.40" cy="12.00" r="4.4" /><circle cx="7.33" cy="7.33" r="4.4" /><circle cx="12.00" cy="5.40" r="4.4" /><circle cx="16.67" cy="7.33" r="4.4" /></g><path d="m8 12.2 2.8 2.8 5.2-5.6" fill="none" stroke="#fff" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" /></svg>
export const Wave = () => <svg {...base}><path d="M2 12h2M6 8v8M10 4v16M14 7v10M18 10v4M22 12h-2" /></svg>
export const Sparkle = () => <svg {...solid}><path d="M12 2c.4 4.6 2.4 6.6 7 7-4.6.4-6.6 2.4-7 7-.4-4.6-2.4-6.6-7-7 4.6-.4 6.6-2.4 7-7zM19 15c.2 2.1 1 2.9 3 3-2 .2-2.8 1-3 3-.2-2-1-2.8-3-3 2-.1 2.8-.9 3-3z" /></svg>
export const Close = () => <svg {...base}><path d="M18 6 6 18M6 6l12 12" /></svg>
export const More = () => <svg {...solid}><circle cx="5" cy="12" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="19" cy="12" r="1.8" /></svg>
export const Disc = () => <svg {...base}><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="2.5" /><path d="M12 3a9 9 0 0 1 9 9" opacity=".5" /></svg>
export const Mic = () => <svg {...base}><rect x="9" y="2" width="6" height="12" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8" /></svg>
export const Star = () => <svg {...base}><path d="m12 3 2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z" /></svg>

// Ijtimoiy tarmoq belgilari (havola tugmalari uchun)
export const Instagram = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none" />
  </svg>
)
export const Telegram = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M21.4 3.6 2.9 10.8c-1.1.4-1.1 1.5 0 1.8l4.6 1.4 1.8 5.5c.2.7.9.9 1.4.4l2.6-2.4 4.8 3.5c.7.5 1.6.1 1.8-.8l3.1-14.6c.2-1.2-.6-1.8-1.6-1.4zM9.8 14.3l-.5 3.4-1.3-4.1 9.6-6.1-7.8 6.8z" />
  </svg>
)
export const YouTube = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M22.5 7.2a2.8 2.8 0 0 0-2-2C18.8 4.8 12 4.8 12 4.8s-6.8 0-8.5.4a2.8 2.8 0 0 0-2 2C1.1 8.9 1.1 12 1.1 12s0 3.1.4 4.8a2.8 2.8 0 0 0 2 2c1.7.4 8.5.4 8.5.4s6.8 0 8.5-.4a2.8 2.8 0 0 0 2-2c.4-1.7.4-4.8.4-4.8s0-3.1-.4-4.8zM9.8 15.2V8.8l5.6 3.2-5.6 3.2z" />
  </svg>
)
