import { LABEL } from '../data/label.js'

// Distributsiya shartnomasi (NAMUNA matn). Ariza ma'lumotlari bilan to'ldiriladi;
// ham ariza sahifasida, ham admin panelda bir xil ko'rinadi.
export default function Contract({ app, date = new Date(), approved = false }) {
  const d = LABEL.distribution
  const who = app.name || '________________'
  const alias = app.alias ? ` («${app.alias}»)` : ''
  const release = app.releaseTitle || '________________'
  return (
    <article className="contract">
      <h3>Musiqiy asarni tarqatish (distributsiya) shartnomasi</h3>
      <p className="contract-meta">№ {app.id ?? '—'} · {date.toLocaleDateString('uz')}</p>

      <p><b>{LABEL.name}</b> musiqa leybli (keyingi o'rinlarda — «Leybl») bir tomondan va <b>{who}</b>{alias} (keyingi o'rinlarda — «Ijodkor») ikkinchi tomondan quyidagilar haqida kelishdilar:</p>

      <h4>1. Shartnoma predmeti</h4>
      <p>Ijodkor «<b>{release}</b>» nomli {app.releaseType ? app.releaseType.toLowerCase() : 'reliz'}ni (keyingi o'rinlarda — «Reliz») raqamli platformalarda tarqatish huquqini Leyblga beradi: {app.platforms?.length ? app.platforms.join(', ') : 'tanlangan platformalar'}.</p>

      <h4>2. Huquqlar</h4>
      <p>Ijodkor Relizdagi musiqa, matn, ovoz yozuvi va muqova unga tegishli ekanini yoki ulardan foydalanishga ruxsati borligini kafolatlaydi. Mualliflik huquqi Ijodkorda qoladi.</p>

      <h4>3. Daromad taqsimoti</h4>
      <p>Platformalardan tushgan sof daromadning <b>{d.artistShare}%</b> qismi Ijodkorga, <b>{100 - d.artistShare}%</b> qismi Leyblga tegishli. Hisob-kitob har chorakda amalga oshiriladi.</p>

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
