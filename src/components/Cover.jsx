// Generativ muqova: har bir albom/ijodkor uchun o'ziga xos gradient-art.
// Haqiqiy rasm bo'lsa `src` beriladi va gradient fon sifatida qoladi.
export default function Cover({ art, src, label, initials, round, className = '', style, labelSize, initialsSize }) {
  const vars = art ? { '--h1': art.h1, '--h2': art.h2, '--h3': art.h3 } : {}
  return (
    <div
      className={`cover p${art?.pattern ?? 0}${round ? ' round' : ''} ${className}`}
      style={{ ...vars, ...(labelSize && { '--label-size': labelSize }), ...(initialsSize && { '--initials-size': initialsSize }), ...style }}
    >
      {src && <img src={src} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
      {!src && initials && <span className="cover-initials">{initials}</span>}
      {!src && label && <span className="cover-label">{label}</span>}
    </div>
  )
}

export const artVars = (art) => (art ? { '--h1': art.h1, '--h2': art.h2, '--h3': art.h3 } : {})

export const initialsOf = (name) =>
  name.replace(/[^\p{L}\s]/gu, '').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()
