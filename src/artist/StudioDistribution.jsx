import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Contract from '../components/Contract.jsx'
import { downloadContractPdf } from '../components/contractPdf.js'
import { Close, Disc, Plus } from '../components/Icons.jsx'
import { LABEL } from '../data/label.js'
import { loadDist, setDistStatus } from '../admin/store.js'
import { DIST_STATUS, accountBalance, addPayout, downloadText, earningsToCsv, fmtSum, maskCard, normalizeApp, relTitle, useFileUrl, useMoney } from '../dist/model.js'

function Modal({ title, onClose, children, wide }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])
  return (
    <div className="a-modal-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="a-modal panel" style={wide ? { width: 'min(760px, 100%)' } : undefined} role="dialog" aria-modal="true" aria-label={title}>
        <div className="a-modal-head"><h3>{title}</h3><button className="round-btn" onClick={onClose} aria-label="Yopish"><Close /></button></div>
        {children}
      </div>
    </div>
  )
}

export const StatusBadge = ({ status }) => <span className={`a-badge ${DIST_STATUS[status]?.[1] ?? ''}`}>{DIST_STATUS[status]?.[0] ?? status}</span>

export function CoverThumb({ coverKey, size = 56 }) {
  const url = useFileUrl(coverKey)
  return <span className="dt-thumb" style={{ width: size, height: size }}>{url ? <img src={url} alt="" /> : <Disc />}</span>
}

export function History({ items }) {
  if (!items?.length) return null
  return (
    <ol className="dt-history">
      {[...items].reverse().map((h, i) => (
        <li key={i}><StatusBadge status={h.status} /><span>{new Date(h.at).toLocaleString('uz')}</span>{h.note && <p>{h.note}</p>}</li>
      ))}
    </ol>
  )
}

function ReleaseModal({ app, onClose, onChanged }) {
  const approved = ['approved', 'sent', 'released', 'takedown_requested'].includes(app.status)
  const [takedown, setTakedown] = useState(false)
  const [reason, setReason] = useState('')
  const requestTakedown = () => {
    setDistStatus(app.id, 'takedown_requested', reason.trim() || "Ijodkor so'rovi")
    onChanged()
    onClose()
  }
  return (
    <Modal title={`${app.id} — ${relTitle(app)}`} onClose={onClose} wide>
      <div className="dt-modal-top">
        <CoverThumb coverKey={app.coverKey} size={88} />
        <div>
          <StatusBadge status={app.status} />
          <p className="dt-meta">{app.release.type} · {app.tracks.length} ta trek · {app.release.releaseDate || 'sana belgilanmagan'}{app.release.upc ? ` · UPC ${app.release.upc}` : ''}</p>
          {app.adminNote && ['needs_changes', 'rejected'].includes(app.status) && <p className="dt-note">Leybl izohi: {app.adminNote}</p>}
        </div>
      </div>
      <History items={app.history} />
      <div className="contract-box scrollbar" id="studio-contract" style={{ maxHeight: 300 }}>
        <Contract app={app} date={new Date(app.signedAt ?? app.createdAt)} approved={approved} />
      </div>
      {takedown ? (
        <div className="dt-takedown">
          <label className="field"><span>Nega olib tashlamoqchisiz?</span><textarea rows={3} value={reason} onChange={(e) => setReason(e.target.value)} /></label>
          <div className="a-modal-foot"><button className="btn btn-ghost btn-sm" onClick={() => setTakedown(false)}>Bekor qilish</button><button className="btn btn-primary btn-sm a-danger-bg" onClick={requestTakedown}>So'rov yuborish</button></div>
        </div>
      ) : (
        <div className="a-modal-foot" style={{ flexWrap: 'wrap' }}>
          {['approved', 'sent', 'released'].includes(app.status) && <button className="btn btn-ghost btn-sm a-danger" onClick={() => setTakedown(true)}>Olib tashlashni so'rash</button>}
          <span style={{ flex: 1 }} />
          <Link to={`/r/${app.id}`} className="btn btn-ghost btn-sm">Reliz sahifasi ↗</Link>
          <button className="btn btn-primary btn-sm" onClick={() => downloadContractPdf(document.querySelector('#studio-contract .contract'), `Shartnoma-${app.id}.pdf`)}>Shartnoma (PDF)</button>
        </div>
      )}
    </Modal>
  )
}

// ---------------- Relizlar ----------------
export function MyDistribution({ acc }) {
  const [rev, setRev] = useState(0)
  const apps = loadDist().filter((d) => d.accountId === acc.id).map(normalizeApp)
  const [open, setOpen] = useState(null)
  void rev
  const D = LABEL.distribution
  return (
    <>
      <div className="studio-dist-head">
        <p>Relizingizni {D.platforms.length} ta platformaga chiqaring. Daromadning {D.artistShare}% — sizniki.</p>
        <Link to="/distribution" className="btn btn-primary btn-sm"><Plus /> Yangi reliz</Link>
      </div>
      {apps.length ? (
        <div className="dt-list">
          {apps.map((a) => (
            <article key={a.id} className="a-card dt-item">
              <CoverThumb coverKey={a.coverKey} />
              <div className="dt-item-info">
                <b>{relTitle(a)}</b>
                <small>{a.id} · {a.release.type} · {a.tracks.length} ta trek{a.release.releaseDate ? ` · ${new Date(a.release.releaseDate).toLocaleDateString('uz')}` : ''}</small>
                {a.adminNote && ['needs_changes', 'rejected'].includes(a.status) && <p className="dt-note">{a.adminNote}</p>}
              </div>
              <StatusBadge status={a.status} />
              <div className="dt-item-actions">
                {['needs_changes', 'new'].includes(a.status) && <Link to={`/distribution?edit=${a.id}`} className="btn btn-primary btn-sm">{a.status === 'needs_changes' ? 'Tuzatish' : 'Tahrirlash'}</Link>}
                <button className="btn btn-ghost btn-sm" onClick={() => setOpen(a)}>Batafsil</button>
              </div>
            </article>
          ))}
        </div>
      ) : <div className="a-card"><p className="a-empty">Hali reliz yo'q. <Link to="/distribution">Birinchi relizingizni chiqaring</Link></p></div>}
      {open && <ReleaseModal app={open} onClose={() => setOpen(null)} onChanged={() => setRev((r) => r + 1)} />}
    </>
  )
}

// ---------------- Daromad ----------------
export function Earnings({ acc }) {
  useMoney() // hisobot/to'lov o'zgarsa qayta chiziladi
  const apps = loadDist().map(normalizeApp)
  const b = accountBalance(acc.id, apps)
  const appTitle = (id) => relTitle(apps.find((a) => a.id === id) ?? {}) || id
  const D = LABEL.distribution
  const [f, setF] = useState({ amount: '', method: 'Uzcard', card: '', holder: acc.name })
  const [err, setErr] = useState('')
  const [sent, setSent] = useState(false)

  const request = (e) => {
    e.preventDefault()
    const amount = Math.round(Number(f.amount.replace(/\s/g, '')))
    const digits = f.card.replace(/\D/g, '')
    if (!amount || amount < D.minPayout) return setErr(`Eng kam miqdor — ${fmtSum(D.minPayout)}`)
    if (amount > b.available) return setErr(`Mavjud balans — ${fmtSum(b.available)}`)
    if (digits.length !== 16) return setErr('Karta raqami 16 ta raqamdan iborat bo\'lishi kerak')
    if (f.holder.trim().length < 3) return setErr('Karta egasining ismini yozing')
    // Demo: karta raqamining faqat oxirgi 4 raqami saqlanadi
    addPayout({ accountId: acc.id, amount, method: f.method, card: maskCard(digits), holder: f.holder.trim() })
    setF((x) => ({ ...x, amount: '', card: '' }))
    setErr('')
    setSent(true)
  }

  return (
    <>
      <div className="a-stats">
        <div className="a-stat"><b>{fmtSum(b.earned)}</b><small>Jami ishlangan</small></div>
        <div className="a-stat"><b>{fmtSum(b.available)}</b><small>Yechish mumkin</small></div>
        <div className="a-stat"><b>{fmtSum(b.pending)}</b><small>Ko'rib chiqilmoqda</small></div>
        <div className="a-stat"><b>{fmtSum(b.paid)}</b><small>To'langan</small></div>
      </div>
      <div className="a-grid2">
        <section className="a-card">
          <div className="a-card-head"><h3>Hisobotlar</h3>{b.rows.length > 0 ? <button className="btn btn-ghost btn-sm" onClick={() => downloadText(`art-music-daromad-${new Date().toISOString().slice(0, 10)}.csv`, earningsToCsv(b.rows, appTitle))}>CSV yuklab olish</button> : <small>Leybl distribyutor hisobotidan kiritadi</small>}</div>
          {b.rows.length ? (
            <table className="a-table compact">
              <thead><tr><th>Davr</th><th>Reliz</th><th>Platforma</th><th className="a-right">Tinglash</th><th className="a-right">Sizga</th></tr></thead>
              <tbody>
                {b.rows.map((r) => (
                  <tr key={r.id}><td>{r.period}</td><td>{appTitle(r.appId)}</td><td>{r.platform}</td><td className="a-right">{Number(r.streams || 0).toLocaleString('ru-RU')}</td><td className="a-right"><b>{fmtSum(r.earned)}</b></td></tr>
                ))}
              </tbody>
            </table>
          ) : <p className="a-empty">Hali hisobot yo'q. Relizingiz chiqqach, leybl har chorakda hisobot kiritadi.</p>}
        </section>
        <section className="a-card">
          <div className="a-card-head"><h3>Pul yechish</h3><small>Eng kami {fmtSum(D.minPayout)}</small></div>
          <form className="dt-payout" onSubmit={request}>
            <label className="field"><span>Miqdor (so'm)</span><input value={f.amount} onChange={(e) => { setF({ ...f, amount: e.target.value.replace(/[^\d\s]/g, '') }); setSent(false) }} inputMode="numeric" placeholder={String(D.minPayout)} /></label>
            <div className="field-row">
              <label className="field"><span>Karta turi</span><select value={f.method} onChange={(e) => setF({ ...f, method: e.target.value })}><option>Uzcard</option><option>Humo</option><option>Visa</option></select></label>
              <label className="field"><span>Karta raqami</span><input value={f.card} onChange={(e) => setF({ ...f, card: e.target.value.replace(/[^\d\s]/g, '').slice(0, 19) })} inputMode="numeric" autoComplete="cc-number" placeholder="8600 •••• •••• ••••" /></label>
            </div>
            <label className="field"><span>Karta egasi</span><input value={f.holder} onChange={(e) => setF({ ...f, holder: e.target.value })} autoComplete="cc-name" /></label>
            {err && <p className="auth-error">{err}</p>}
            {sent && <p className="a-saved">So'rov yuborildi — leybl ko'rib chiqadi</p>}
            <button className="btn btn-primary" type="submit" disabled={b.available < D.minPayout}>So'rov yuborish</button>
          </form>
          {b.payouts.length > 0 && (
            <ul className="a-list" style={{ marginTop: 12 }}>
              {b.payouts.map((p) => (
                <li key={p.id}><div><b>{fmtSum(p.amount)}</b><small>{p.method} {p.card} · {new Date(p.createdAt).toLocaleDateString('uz')}</small></div>
                  <span className={`a-badge ${p.status === 'paid' ? 'ok' : p.status === 'rejected' ? 's-rejected' : 's-new'}`}>{p.status === 'paid' ? "To'landi" : p.status === 'rejected' ? 'Rad etildi' : 'Kutilmoqda'}</span></li>
              ))}
            </ul>
          )}
        </section>
      </div>
      <p className="studio-note">Daromad = platformalardan tushgan summa × {D.artistShare}% (ijodkor ulushi) × sizning splits ulushingiz.</p>
    </>
  )
}
