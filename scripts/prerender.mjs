// `vite build` dan keyin: har bir sahifa uchun o'z sarlavhasi bilan alohida HTML + sitemap.xml + robots.txt.
// GitHub Pages /artist/ra2 so'rovini artist/ra2.html dan 200 holati bilan beradi (busiz 404 qaytaradi va Google indekslamaydi).
import fs from 'node:fs'
import path from 'node:path'
import { createServer } from 'vite'

const BASE = process.env.BASE_PATH || '/'
// O'z domeningiz ulanganda shu manzilni almashtiring (yoki SITE_URL muhit o'zgaruvchisini bering)
const SITE = (process.env.SITE_URL || 'https://chaseredit.github.io').replace(/\/$/, '')
const ROOT = SITE + BASE

// Katalog brauzer uchun yozilgan: localStorage va e'lon qilingan admin sozlamalarini shu yerda beramiz
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} }
globalThis.fetch = async () => ({ ok: true, json: async () => JSON.parse(fs.readFileSync('public/site-data.json', 'utf8').replace(/^\uFEFF/, '')) })

const vite = await createServer({ configFile: false, base: BASE, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, optimizeDeps: { noDiscovery: true, include: [] } })
try {
  await (await vite.ssrLoadModule('/src/admin/store.js')).loadPublished()
  const { seoFor, seoPaths } = await vite.ssrLoadModule('/src/seo.js')

  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
  const tpl = fs.readFileSync('dist/index.html', 'utf8')
  const setMeta = (html, attr, name, v) => {
    const re = new RegExp(`(<meta ${attr}="${name}" content=")[^"]*(")`)
    if (!re.test(html)) throw new Error(`index.html da ${name} yo'q`)
    return html.replace(re, (_, a, b) => a + esc(v) + b)
  }
  const sitemap = []
  const paths = seoPaths()
  for (const p of paths) {
    const m = seoFor(p)
    const url = ROOT + p.slice(1)
    const abs = m.image && !m.image.startsWith('data:') ? new URL(m.image, SITE).href : null
    let html = tpl.replace(/<title>[^<]*<\/title>/, () => `<title>${esc(m.title)}</title>`)
    html = setMeta(html, 'name', 'description', m.desc)
    html = setMeta(html, 'property', 'og:title', m.title)
    html = setMeta(html, 'property', 'og:description', m.desc)
    html = setMeta(html, 'property', 'og:url', url)
    html = setMeta(html, 'property', 'og:image', abs ?? `${ROOT}og.png`)
    html = setMeta(html, 'name', 'twitter:image', abs ?? `${ROOT}og.png`)
    if (abs) html = html.replace(/\s*<meta property="og:image:(width|height)"[^>]*>/g, '') // o'lcham faqat og.png uchun
    const ld = m.ld && JSON.stringify({ '@context': 'https://schema.org', ...m.ld(url) }).replace(/</g, '\\u003c')
    html = html.replace('</head>', () => `  <link rel="canonical" href="${esc(url)}" />\n    <meta name="robots" content="${m.index ? 'index, follow' : 'noindex'}" />\n${ld ? `    <script type="application/ld+json">${ld}</script>\n` : ''}  </head>`)
    const songs = m.songs?.length ? `<ul>${m.songs.slice(0, 100).map((t) => `<li>${esc(t.title)}</li>`).join('')}</ul>` : ''
    html = html.replace('<div id="root">', () => `<noscript><h1>${esc(m.heading)}</h1><p>${esc(m.desc)}</p>${songs}</noscript>\n    <div id="root">`)
    const file = p === '/' ? 'dist/index.html' : `dist${p}.html`
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file, html)
    if (m.index) sitemap.push(url)
  }
  const day = new Date().toISOString().slice(0, 10)
  fs.writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemap.map((u) => `  <url><loc>${esc(u)}</loc><lastmod>${day}</lastmod></url>`).join('\n')}\n</urlset>\n`)
  fs.writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${ROOT}sitemap.xml\n`)
  console.log(`SEO: ${paths.length} sahifa, sitemap'da ${sitemap.length} ta manzil`)
} finally {
  await vite.close()
}
