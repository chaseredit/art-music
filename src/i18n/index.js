import { DICT, PATTERNS } from './dict.js'
import { getPrefs, usePrefs } from '../prefs.js'

// Tarjima: sahifadagi matnlar o'zbekcha yoziladi, tanlangan tilga shu yerda almashtiriladi.
// Komponentlarga tegmaydi — DOM'dagi matn va atributlarni kuzatib, lug'atdagi bo'lsa tarjima qiladi.
// [data-no-i18n] ichidagilar (admin panel, kabinet, ariza) o'zbekcha qoladi.

const IDX = { ru: 0, en: 1 }
const ATTRS = ['placeholder', 'aria-label', 'title']

export function tr(text, lang = getPrefs().lang) {
  if (lang === 'uz' || !text) return text
  const i = IDX[lang]
  const m = text.match(/^(\s*)([\s\S]*?)(\s*)$/)
  const core = m[2]
  if (!core) return text
  let out = DICT[core]?.[i]
  if (out == null) {
    for (const p of PATTERNS) {
      const r = core.match(p[0])
      if (r) {
        out = p[1 + i].replace(/\{\$(\d)\}/g, (_, n) => tr(r[n], lang)).replace(/\$(\d)/g, (_, n) => r[n])
        break
      }
    }
  }
  return out == null ? text : m[1] + out + m[3]
}

export const useT = () => { const { lang } = usePrefs(); return (s) => tr(s, lang) }

const origText = new WeakMap() // text node -> asl o'zbekcha matn
const setText = new WeakMap() // text node -> biz yozgan matn
const origAttr = new WeakMap() // element -> { attr: asl }
let lang = 'uz'

const skip = (el) => !el || el.closest?.('[data-no-i18n], script, style, textarea, [contenteditable]')

function doText(node) {
  if (skip(node.parentElement)) return
  const cur = node.nodeValue
  if (setText.get(node) !== cur) origText.set(node, cur) // React yangi matn yozdi
  const src = origText.get(node) ?? cur
  const next = lang === 'uz' ? src : tr(src, lang)
  if (next !== cur) { setText.set(node, next); node.nodeValue = next } else setText.set(node, cur)
}

function doAttrs(el) {
  if (!el || el.closest('[data-no-i18n]')) return
  let o = origAttr.get(el)
  for (const a of ATTRS) {
    const v = el.getAttribute(a)
    if (v == null) continue
    if (!o) origAttr.set(el, (o = {}))
    const mine = o['_' + a]
    if (mine !== v) o[a] = v
    const next = lang === 'uz' ? o[a] : tr(o[a], lang)
    o['_' + a] = next
    if (next !== v) el.setAttribute(a, next)
  }
}

function walk(root) {
  if (root.nodeType === 3) return doText(root)
  if (root.nodeType !== 1) return
  doAttrs(root)
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT)
  let n
  while ((n = w.nextNode())) n.nodeType === 3 ? doText(n) : doAttrs(n)
}

let origTitle = document.title
let lastTitle = null
function doTitle() {
  const cur = document.title
  if (cur !== lastTitle) origTitle = cur
  const next = lang === 'uz' ? origTitle : tr(origTitle, lang)
  lastTitle = next
  if (next !== cur) document.title = next
}

export function startI18n() {
  lang = getPrefs().lang
  const obs = new MutationObserver((list) => {
    for (const m of list) {
      if (m.type === 'characterData') doText(m.target)
      else if (m.type === 'attributes') doAttrs(m.target)
      else m.addedNodes.forEach(walk)
    }
    doTitle()
  })
  obs.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS })
  const t = document.querySelector("title")
  if (t) new MutationObserver(doTitle).observe(t, { childList: true, characterData: true, subtree: true })
  walk(document.body)
  doTitle()
  return (next) => { lang = next; walk(document.body); doTitle() }
}
