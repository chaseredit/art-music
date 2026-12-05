import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Contract from '../components/Contract.jsx'
import { downloadContractPdf } from '../components/contractPdf.js'
import { Close, Search } from '../components/Icons.jsx'
import { fmtTime, getGenre, normalize } from '../data/api.js'
import { LABEL } from '../data/label.js'
import { loadDist, removeDist, setDistStatus, updateDist } from './store.js'
import { DIST_MESSAGES, notify } from '../artist/notifications.js'
import { CoverThumb, History, StatusBadge } from '../artist/StudioDistribution.jsx'
import {
  DIST_STATUS, addRoyalty, downloadText, fmtSum, isIsrc, isUpc, normalizeApp, normIsrc, ownerShare, qcRelease,
  relTitle, releasesToCsv, removeRoyalty, updatePayout, useFileUrl, useMoney, importRoyaltyCsv, ROYALTY_CSV_TEMPLATE,
} from '../dist/model.js'

const D = LABEL.distribution

function Modal({ title, onClose, children }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])
  return (
    <div className="a-modal-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="a-modal panel" style={{ width: 'min(860px, 100%)' }} role="dialog" aria-modal="true" aria-label={title}>
        <div className="a-modal-head"><h3>{title}</h3><button className="round-btn" onClick={onClose} aria-label="Yopish"><Close /></button></div>
        {children}
      </div>
    </div>
  )
}

function TrackAudio({ fileKey }) {
  const url = useFileUrl(fileKey)
  return url ? <audio controls preload="none" src={url} className="adm-audio" /> : null
}

function QcReport({ app }) {
  const qc = qcRelease(app)
  const errors = qc.filter((q) => q.level === 'error').length
  return (
    <div className={`dt-qc ${errors ? 'bad' : 'ok'}`}>
      <b>{errors ? `QC: ${errors} ta xato` : qc.length ? `QC: xato yo'q, ${qc.length} ta ogohlantirish` : 'QC: hammasi joyida ✓'}</b>
      {qc.length > 0 && <ul>{qc.map((q, i) => <li key={i} className={q.level}>{q.level === 'error' ? '✕' : '!'} {q.text}</li>)}</ul>}
    </div>
  )
}

function DistDetail({ app, onClose, onChanged }) {
  const [note, setNote] = useState('')
  const [mode, setMode] = useState(null) // 'changes' | 'reject'
  const [codes, setCodes] = useState(() => ({ upc: app.release.upc ?? '', isrc: app.tracks.map((t) => t.isrc ?? '') }))
  const [links, setLinks] = useState(() => ({ ...(app.links ?? {}) }))
  const [msg, setMsg] = useState('')
  const r = app.release

  const go = (status, text = '', patch = {}) => {
    setDistStatus(app.id, status, text, patch)
    const m = DIST_MESSAGES[status]
    if (app.accountId && m) notify(app.accountId, { type: 'dist', title: m[0], text: text ? `${m[1](relTitle(app))} Izoh: ${text}` : m[1](relTitle(app)), link: status === 'released' ? `/r/${app.id}` : '/studio/distribution' })
    onChanged()
    onClose()
  }

  const saveCodes = () => {
    if (codes.upc && !isUpc(codes.upc)) return setMsg("UPC noto'g'ri")
    if (codes.isrc.some((c) => c && !isIsrc(c))) return setMsg("ISRC formati noto'g'ri (masalan: UZABC2600001)")
    const others = loadDist().filter((d) => d.id !== app.id).map(normalizeApp)
    const upc = codes.upc.replace(/s/g, '')
    const clashUpc = upc && others.find((d) => d.release.upc === upc)
    if (clashUpc) return setMsg(`UPC ${upc} allaqachon ${clashUpc.id} da ishlatilgan`)
    const mine = codes.isrc.filter(Boolean).map(normIsrc)
    if (new Set(mine).size !== mine.length) return setMsg('Bir xil ISRC ikki trekka berilgan')
    const clashIsrc = others.find((d) => d.tracks.some((t) => t.isrc && mine.includes(normIsrc(t.isrc))))
    if (clashIsrc) return setMsg(`ISRC allaqachon ${clashIsrc.id} da ishlatilgan`)
    updateDist(app.id, { release: { ...r, upc: codes.upc.replace(/\s/g, '') }, tracks: app.tracks.map((t, i) => ({ ...t, isrc: codes.isrc[i] ? normIsrc(codes.isrc[i]) : '' })) })
    setMsg('Kodlar saqlandi')
    onChanged()
  }
  const saveLinks = () => { updateDist(app.id, { links }); setMsg('Havolalar saqlandi'); onChanged() }

  return (
    <Modal title={`${app.id} — ${relTitle(app)}`} onClose={onClose}>
      <div className="dt-modal-top">
        <CoverThumb coverKey={app.coverKey} size={110} />
        <div>
          <StatusBadge status={app.status} />
          <p className="dt-meta"><b>{app.alias || app.name}</b> · {app.phone}{app.email ? ` · ${app.email}` : ''}</p>
          <p className="dt-meta">{r.type} · {getGenre(r.genre)?.name} · {r.language} · chiqish: {r.releaseDate || '—'}</p>
          <p className="dt-meta">{r.labelName} · ℗ {r.pLine || '—'} · © {r.cLine || '—'}{app.coverInfo ? ` · muqova ${app.coverInfo.w}×${app.coverInfo.h}` : ''}</p>
        </div>
      </div>
      <QcReport app={app} />

      <div className="adm-section">
        <h4>Treklar</h4>
        {app.tracks.map((t, i) => (
          <div key={i} className="adm-track">
            <div><b>{i + 1}. {t.title}</b>{t.feat && <small> feat. {t.feat}</small>}{t.explicit && <span className="a-badge">18+</span>}</div>
            <small>Musiqa: {t.credits?.composer || '—'} · Matn: {t.instrumental ? 'instrumental' : t.credits?.lyricist || '—'} · Prodyuser: {t.credits?.producer || '—'}</small>
            <small>{t.info ? `${t.info.format?.toUpperCase()}${t.info.sampleRate ? ` ${t.info.sampleRate / 1000} kHz` : ''}${t.info.bitDepth ? ` ${t.info.bitDepth}-bit` : ''} · ${fmtTime(t.info.duration)}` : t.link ? <a href={t.link} target="_blank" rel="noreferrer">Havola ↗</a> : ''}{t.isrc ? ` · ISRC ${t.isrc}` : ''}</small>
            {t.fileKey && <TrackAudio fileKey={t.fileKey} />}
          </div>
        ))}
      </div>

      <div className="adm-section adm-cols">
        <div>
          <h4>Daromad bo'linishi</h4>
          {app.splits.length ? <ul className="a-list">{app.splits.map((s, i) => <li key={i}><span>{s.name} <small>({s.role})</small></span><b>{s.share}%</b></li>)}</ul> : <p className="a-empty">Ko'rsatilmagan</p>}
        </div>
        <div>
          <h4>Platformalar</h4>
          <p className="dt-meta">{app.platforms?.join(', ')}{app.contentId ? ' · YouTube Content ID' : ''}</p>
        </div>
      </div>

      {['approved', 'sent', 'released'].includes(app.status) && (
        <div className="adm-section">
          <h4>Kodlar (distribyutordan olingan)</h4>
          <div className="dist-grid">
            <label className="field"><span>UPC</span><input value={codes.upc} onChange={(e) => setCodes({ ...codes, upc: e.target.value })} inputMode="numeric" /></label>
            {app.tracks.map((t, i) => (
              <label key={i} className="field"><span>ISRC — {t.title}</span><input value={codes.isrc[i]} onChange={(e) => setCodes({ ...codes, isrc: codes.isrc.map((c, j) => (j === i ? e.target.value.toUpperCase() : c)) })} /></label>
            ))}
          </div>
          <button className="btn btn-ghost btn-sm" onClick={saveCodes}>Kodlarni saqlash</button>
        </div>
      )}

      {['sent', 'released'].includes(app.status) && (
        <div className="adm-section">
          <h4>Platforma havolalari (reliz sahifasida chiqadi)</h4>
          <div className="dist-grid">
            {D.linkPlatforms.map(([k, label]) => (
              <label key={k} className="field"><span>{label}</span><input value={links[k] ?? ''} onChange={(e) => setLinks({ ...links, [k]: e.target.value })} placeholder="https://..." /></label>
            ))}
          </div>
          <button className="btn btn-ghost btn-sm" onClick={saveLinks}>Havolalarni saqlash</button>
        </div>
      )}

      <div className="adm-section"><h4>Tarix</h4><History items={app.history} /></div>
      <div className="contract-box scrollbar" id="admin-contract" style={{ maxHeight: 240 }}>
        <Contract app={app} date={new Date(app.signedAt ?? app.createdAt)} approved={['approved', 'sent', 'released', 'takedown_requested', 'taken_down'].includes(app.status)} />
      </div>
      {msg && <p className="a-saved">{msg}</p>}

      {mode ? (
        <div className="dt-takedown">
          <label className="field"><span>{mode === 'reject' ? 'Rad etish sababi' : 'Nimani tuzatish kerak?'} *</span>
            <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder={mode === 'reject' ? 'Masalan: qo\'shiq boshqa ijodkorga tegishli' : 'Masalan: muqova 1500×1500 — 3000×3000 kerak'} autoFocus /></label>
          <div className="a-modal-foot">
            <button className="btn btn-ghost btn-sm" onClick={() => setMode(null)}>Bekor qilish</button>
            <button className="btn btn-primary btn-sm" disabled={!note.trim()} onClick={() => go(mode === 'reject' ? 'rejected' : 'needs_changes', note.trim())}>{mode === 'reject' ? 'Rad etish' : "Tuzatishni so'rash"}</button>
          </div>
        </div>
      ) : (
        <div className="a-modal-foot" style={{ flexWrap: 'wrap' }}>
          <button className="btn btn-ghost btn-sm a-danger" onClick={() => { if (confirm("Ariza butunlay o'chirilsinmi?")) { removeDist(app.id); onChanged(); onClose() } }}>O'chirish</button>
          <button className="btn btn-ghost btn-sm" onClick={() => downloadText(`${app.id}.csv`, releasesToCsv([app]))}>CSV</button>
          <button className="btn btn-ghost btn-sm" onClick={() => downloadContractPdf(document.querySelector('#admin-contract .contract'), `Shartnoma-${app.id}.pdf`)}>PDF</button>
          <Link className="btn btn-ghost btn-sm" to={`/r/${app.id}`} target="_blank">Reliz sahifasi ↗</Link>
          <span style={{ flex: 1 }} />
          {app.status === 'new' && <>
            <button className="btn btn-ghost btn-sm a-danger" onClick={() => setMode('reject')}>Rad etish</button>
            <button className="btn btn-ghost btn-sm" onClick={() => setMode('changes')}>Tuzatish so'rash</button>
            <button className="btn btn-primary btn-sm" onClick={() => go('approved')}>Shartnomani tasdiqlash</button>
          </>}
          {app.status === 'approved' && <button className="btn btn-primary btn-sm" onClick={() => go('sent')}>Platformalarga yuborildi</button>}
          {app.status === 'sent' && <button className="btn btn-primary btn-sm" onClick={() => go('released', '', { links })}>Reliz chiqdi</button>}
          {app.status === 'takedown_requested' && <button className="btn btn-primary btn-sm" onClick={() => go('taken_down')}>Olib tashlandi</button>}
        </div>
      )}
    </Modal>
  )
}

export function DistPage() {
  const [rev, setRev] = useState(0)
  const [filter, setFilter] = useState('all')
  const [q, setQ] = useState('')
  const [openId, setOpenId] = useState(null)
  const all = useMemo(() => loadDist().map(normalizeApp), [rev]) // eslint-disable-line react-hooks/exhaustive-deps
  const list = all.filter((a) => (filter === 'all' || a.status === filter) && (!q || normalize(`${a.id} ${relTitle(a)} ${a.alias} ${a.name}`).includes(normalize(q))))
  const open = openId && all.find((a) => a.id === openId)
  const count = (s) => all.filter((a) => a.status === s).length

  return (
    <>
      <div className="a-head">
        <div><h1>Distributsiya</h1><p>{all.length} ta ariza · {count('new')} ta yangi · {count('takedown_requested')} ta olib tashlash so'rovi</p></div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-ghost btn-sm" disabled={!list.length} onClick={() => downloadText(`art-music-relizlar-${new Date().toISOString().slice(0, 10)}.csv`, releasesToCsv(list))}>CSV eksport ({list.length})</button>
          <Link to="/distribution" className="btn btn-ghost btn-sm">Ariza formasi ↗</Link>
        </div>
      </div>
      <div className="a-toolbar">
        <label className="search-box"><Search /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Raqam, reliz yoki ijodkor" /></label>
        <div className="chips" style={{ margin: 0 }}>
          <button className={`chip${filter === 'all' ? ' active' : ''}`} onClick={() => setFilter('all')}>Hammasi</button>
          {Object.entries(DIST_STATUS).map(([k, [label]]) => count(k) > 0 && (
            <button key={k} className={`chip${filter === k ? ' active' : ''}`} onClick={() => setFilter(k)}>{label} · {count(k)}</button>
          ))}
        </div>
      </div>
      {list.length ? (
        <div className="a-card a-table-wrap">
          <table className="a-table">
            <thead><tr><th /><th>Reliz</th><th>Ijodkor</th><th>Chiqish</th><th>QC</th><th>Holat</th><th /></tr></thead>
            <tbody>
              {list.map((a) => {
                const qc = qcRelease(a)
                const e = qc.filter((x) => x.level === 'error').length
                return (
                  <tr key={a.id}>
                    <td><CoverThumb coverKey={a.coverKey} size={42} /></td>
                    <td><b>{relTitle(a)}</b><small>{a.id} · {a.release.type} · {a.tracks.length} trek</small></td>
                    <td><b>{a.alias || a.name}</b><small>{a.phone}</small></td>
                    <td>{a.release.releaseDate || '—'}</td>
                    <td>{e ? <span className="a-badge s-rejected">{e} xato</span> : qc.length ? <span className="a-badge s-seen">{qc.length} ogoh.</span> : <span className="a-badge ok">OK</span>}</td>
                    <td><StatusBadge status={a.status} /></td>
                    <td className="a-actions"><button className="btn btn-ghost btn-sm" onClick={() => setOpenId(a.id)}>Ochish</button></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      ) : <div className="a-card"><p className="a-empty">Ariza yo'q.</p></div>}
      {open && <DistDetail app={open} onClose={() => setOpenId(null)} onChanged={() => setRev((r) => r + 1)} />}
    </>
  )
}

// ---------------- Daromad va to'lovlar ----------------
export function MoneyPage() {
  const { royalties, payouts } = useMoney()
  const apps = loadDist().map(normalizeApp).filter((a) => ['sent', 'released', 'takedown_requested', 'taken_down'].includes(a.status))
  const byId = new Map(loadDist().map((a) => [a.id, normalizeApp(a)]))
  const [f, setF] = useState({ appId: '', period: '', platform: D.platforms[0], streams: '', amount: '' })
  const [err, setErr] = useState('')
  const [importMsg, setImportMsg] = useState(null)

  const importCsv = async (file) => {
    if (!file) return
    const res = importRoyaltyCsv(await file.text(), loadDist().map(normalizeApp))
    setImportMsg(res)
  }

  const add = (e) => {
    e.preventDefault()
    const amount = Math.round(Number(f.amount.replace(/\s/g, '')))
    if (!f.appId) return setErr('Relizni tanlang')
    if (!f.period.trim()) return setErr('Davrni yozing (masalan: 2026 IV chorak)')
    if (!amount) return setErr('Summani yozing')
    const app = byId.get(f.appId)
    addRoyalty({ appId: f.appId, period: f.period.trim(), platform: f.platform, streams: Number(f.streams.replace(/\s/g, '')) || 0, amount })
    if (app?.accountId) notify(app.accountId, { type: 'money', title: 'Yangi daromad hisoboti 💰', text: `«${relTitle(app)}» — ${f.platform}, ${f.period}: ${fmtSum(amount * ownerShare(app))}`, link: '/studio/earnings' })
    setF({ ...f, streams: '', amount: '' })
    setErr('')
  }
  const payout = (p, status) => {
    updatePayout(p.id, { status, doneAt: new Date().toISOString() })
    notify(p.accountId, { type: 'money', title: status === 'paid' ? "Pul o'tkazildi ✅" : "To'lov so'rovi rad etildi", text: `${fmtSum(p.amount)} — ${p.method} ${p.card}`, link: '/studio/earnings' })
  }
  const pending = payouts.filter((p) => p.status === 'pending')

  return (
    <>
      <div className="a-head">
        <div><h1>Daromad va to'lovlar</h1><p>Distribyutor hisobotlarini kiriting — ijodkorlar kabinetida ko'rinadi</p></div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className="btn btn-ghost btn-sm" onClick={() => downloadText('daromad-namuna.csv', ROYALTY_CSV_TEMPLATE)}>Namuna CSV</button>
          <label className="btn btn-primary btn-sm adm-file">CSV yuklash<input type="file" accept=".csv,text/csv" onChange={(e) => { importCsv(e.target.files[0]); e.target.value = '' }} /></label>
        </div>
      </div>
      {importMsg && (
        <div className={`dt-qc ${importMsg.skipped.length ? 'bad' : 'ok'}`} style={{ marginBottom: 14 }}>
          <b>{importMsg.added} ta qator qo'shildi{importMsg.skipped.length ? `, ${importMsg.skipped.length} ta o'tkazib yuborildi` : ''}</b>
          {importMsg.skipped.length > 0 && <ul>{importMsg.skipped.slice(0, 10).map((s) => <li key={s.line} className="error">{s.line}-qator: {s.reason}</li>)}</ul>}
        </div>
      )}
      <div className="a-grid2">
        <section className="a-card">
          <div className="a-card-head"><h3>Hisobot qo'shish</h3></div>
          {apps.length ? (
            <form className="dt-payout" onSubmit={add}>
              <label className="field"><span>Reliz</span><select value={f.appId} onChange={(e) => setF({ ...f, appId: e.target.value })}><option value="">— tanlang —</option>{apps.map((a) => <option key={a.id} value={a.id}>{a.id} · {relTitle(a)} — {a.alias || a.name}</option>)}</select></label>
              <div className="field-row">
                <label className="field"><span>Davr</span><input value={f.period} onChange={(e) => setF({ ...f, period: e.target.value })} placeholder="2026 IV chorak" /></label>
                <label className="field"><span>Platforma</span><select value={f.platform} onChange={(e) => setF({ ...f, platform: e.target.value })}>{D.platforms.map((p) => <option key={p}>{p}</option>)}</select></label>
                <label className="field"><span>Tinglashlar</span><input value={f.streams} onChange={(e) => setF({ ...f, streams: e.target.value.replace(/[^\d\s]/g, '') })} inputMode="numeric" /></label>
                <label className="field"><span>Sof daromad (so'm)</span><input value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value.replace(/[^\d\s]/g, '') })} inputMode="numeric" /></label>
              </div>
              {err && <p className="auth-error">{err}</p>}
              <button className="btn btn-primary" type="submit">Qo'shish</button>
            </form>
          ) : <p className="a-empty">Platformalarga yuborilgan reliz hali yo'q.</p>}
        </section>
        <section className="a-card">
          <div className="a-card-head"><h3>To'lov so'rovlari</h3><small>{pending.length} ta kutilmoqda</small></div>
          {payouts.length ? (
            <ul className="a-list">
              {payouts.map((p) => (
                <li key={p.id}>
                  <div><b>{fmtSum(p.amount)}</b><small>{p.holder} · {p.method} {p.card} · {new Date(p.createdAt).toLocaleDateString('uz')}</small></div>
                  {p.status === 'pending' ? (
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-ghost btn-sm a-danger" onClick={() => payout(p, 'rejected')}>Rad</button>
                      <button className="btn btn-primary btn-sm" onClick={() => payout(p, 'paid')}>To'landi</button>
                    </div>
                  ) : <span className={`a-badge ${p.status === 'paid' ? 'ok' : 's-rejected'}`}>{p.status === 'paid' ? "To'landi" : 'Rad etildi'}</span>}
                </li>
              ))}
            </ul>
          ) : <p className="a-empty">So'rov yo'q</p>}
        </section>
      </div>
      <section className="a-card a-table-wrap">
        <div className="a-card-head" style={{ padding: '6px 8px 0' }}><h3>Kiritilgan hisobotlar</h3><small>{fmtSum(royalties.reduce((s, r) => s + r.amount, 0))} jami</small></div>
        {royalties.length ? (
          <table className="a-table">
            <thead><tr><th>Davr</th><th>Reliz</th><th>Platforma</th><th className="a-right">Tinglash</th><th className="a-right">Sof daromad</th><th className="a-right">Ijodkorga</th><th /></tr></thead>
            <tbody>
              {royalties.map((r) => {
                const app = byId.get(r.appId)
                return (
                  <tr key={r.id}>
                    <td>{r.period}</td><td><b>{app ? relTitle(app) : r.appId}</b><small>{app?.alias || app?.name}</small></td><td>{r.platform}</td>
                    <td className="a-right">{Number(r.streams || 0).toLocaleString('ru-RU')}</td><td className="a-right">{fmtSum(r.amount)}</td>
                    <td className="a-right">{app ? fmtSum(r.amount * ownerShare(app)) : '—'}</td>
                    <td className="a-actions"><button className="btn btn-ghost btn-sm a-danger" onClick={() => { if (confirm("Hisobot o'chirilsinmi?")) removeRoyalty(r.id) }}>O'chirish</button></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        ) : <p className="a-empty">Hali hisobot kiritilmagan</p>}
      </section>
    </>
  )
}
