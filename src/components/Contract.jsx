import { LABEL } from '../data/label.js'

// Distributsiya shartnomasi (NAMUNA matn). Ariza ma'lumotlari bilan to'ldiriladi;
// ariza sahifasida, kabinetda va admin panelda bir xil ko'rinadi.
export default function Contract({ app, date = new Date(), approved = false }) {
  const d = LABEL.distribution
  const who = app.name || '________________'
  const alias = app.alias ? ` («${app.alias}»)` : ''
  const r = app.release ?? { title: app.releaseTitle, type: app.releaseType }
  const release = r.title || '________________'
  const tracks = (app.tracks ?? []).filter((t) => t.title)
  const splits = (app.splits ?? []).filter((s) => s.name)
  return (
    <article className="contract">
      <h3>Musiqiy asarni tarqatish (distributsiya) shartnomasi</h3>
      <p className="contract-meta">№ {app.id ?? '—'} · {date.toLocaleDateString('uz')}</p>

      <p><b>{LABEL.name}</b> musiqa leybli (keyingi o'rinlarda — «Leybl») bir tomondan va <b>{who}</b>{alias} (keyingi o'rinlarda — «Ijodkor») ikkinchi tomondan quyidagilar haqida kelishdilar:</p>

      <h4>1. Shartnoma predmeti</h4>
      <p>Ijodkor «<b>{release}</b>» nomli {r.type ? r.type.toLowerCase() : 'reliz'}ni{r.upc ? ` (UPC ${r.upc})` : ''} (keyingi o'rinlarda — «Reliz») raqamli platformalarda tarqatish huquqini Leyblga beradi: {app.platforms?.length ? app.platforms.join(', ') : 'tanlangan platformalar'}{app.contentId ? ', shuningdek YouTube Content ID orqali monetizatsiya' : ''}. Tarqatish hududi: <b>{r.territory || 'Butun dunyo'}</b>.</p>
      {tracks.length > 0 && (
        <ol className="contract-tracks">
          {tracks.map((t, i) => (
            <li key={i}>
              <b>{t.title}</b>{t.feat ? ` (feat. ${t.feat})` : ''}{t.isrc ? ` — ISRC ${t.isrc}` : ''}
              {(t.credits?.composer || t.credits?.lyricist) && <span> · musiqa: {t.credits?.composer || '—'}{t.credits?.lyricist ? `, matn: ${t.credits.lyricist}` : ''}</span>}
            </li>
          ))}
        </ol>
      )}
      {r.releaseDate && <p>Chiqish sanasi: <b>{new Date(r.releaseDate).toLocaleDateString('uz')}</b>.</p>}

      <h4>2. Huquqlar</h4>
      <p>Ijodkor Relizdagi musiqa, matn, ovoz yozuvi va muqova unga tegishli ekanini yoki ulardan foydalanishga ruxsati borligini kafolatlaydi. Mualliflik huquqi Ijodkorda qoladi.{r.pLine ? ` ℗ ${r.pLine}.` : ''}{r.cLine ? ` © ${r.cLine}.` : ''}</p>

      <h4>3. Daromad taqsimoti</h4>
      <p>Platformalardan tushgan sof daromadning <b>{d.artistShare}%</b> qismi Ijodkorga, <b>{100 - d.artistShare}%</b> qismi Leyblga tegishli. Hisob-kitob har chorakda amalga oshiriladi.{splits.length > 1 ? ' Ijodkor ulushi Reliz ishtirokchilari o\'rtasida quyidagicha taqsimlanadi:' : ''}</p>
      {splits.length > 1 && (
        <ul className="contract-tracks">
          {splits.map((s, i) => <li key={i}><b>{s.name}</b> ({s.role}) — {s.share}%</li>)}
        </ul>
      )}

      <h4>4. Muddat</h4>
      <p>Shartnoma imzolangan kundan boshlab <b>{d.termYears} yil</b> amal qiladi va tomonlardan biri 30 kun oldin yozma xabar bermasa, avtomatik uzaytiriladi.</p>

      <h4>5. Leybl majburiyatlari</h4>
      <p>Leybl arizani {d.reviewDays} ish kuni ichida ko'rib chiqadi, Relizni platformalarga yuklaydi va Ijodkorga tinglanishlar hamda daromad haqida hisobot beradi.</p>

      <h4>6. Bekor qilish</h4>
      <p>Ijodkor Relizni platformalardan olib tashlashni so'rashi mumkin; Leybl buni 14 kun ichida bajaradi.</p>

      <div className="contract-signs">
        <div>
          <small>Ijodkor</small>
          <div className="contract-sign-box">{app.signatureImg && <img src={app.signatureImg} alt="Ijodkor imzosi" />}</div>
          <b>{who}</b>
        </div>
        <div>
          <small>Leybl</small>
          <div className="contract-sign-box">{approved && <span className="contract-stamp">{LABEL.name}<br />TASDIQLANDI</span>}</div>
          <b>{LABEL.name}</b>
        </div>
      </div>
    </article>
  )
}
