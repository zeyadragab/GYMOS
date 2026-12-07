#!/usr/bin/env node
// Validate every tenants/<gym>/brand.json:  npm run gym:check
const fs = require('fs')
const path = require('path')

const root = path.join(__dirname, '..', 'tenants')
const HEX = /^#[0-9a-fA-F]{6}$/
const COLOR = /^(#[0-9a-fA-F]{6}|#[0-9a-fA-F]{8}|rgba?\([^)]*\)|transparent)$/
const MUST_BE_HEX = ['acc', 'acc2', 'accInk', 'good', 'warn', 'bad']
const BRAND_KEYS = ['acc', 'acc2', 'accInk', 'base']

/** WCAG contrast between two 6-digit hex colours. */
const lum = h => {
  const [r, g, b] = [1, 3, 5]
    .map(i => parseInt(h.slice(i, i + 2), 16) / 255)
    .map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}

let errors = 0
let warnings = 0
const err = (g, m) => { console.error(`x ${g}: ${m}`); errors++ }
const warn = (g, m) => { console.warn(`! ${g}: ${m}`); warnings++ }
const slugs = new Map()
const bundles = new Map()

const checkColours = (g, where, v) => {
  for (const c of [].concat(v)) if (typeof c !== 'string' || !COLOR.test(c)) err(g, `${where} "${c}" is not a colour`)
}

for (const g of fs.readdirSync(root).filter(d => fs.statSync(path.join(root, d)).isDirectory())) {
  const file = path.join(root, g, 'brand.json')
  if (!fs.existsSync(file)) { err(g, 'missing brand.json'); continue }
  let b
  try { b = JSON.parse(fs.readFileSync(file, 'utf8')) } catch (e) { err(g, `brand.json is not valid JSON: ${e.message}`); continue }

  for (const k of ['id', 'name', 'slug', 'scheme', 'bundleId', 'version', 'splashBackground', 'theme']) if (b[k] == null) err(g, `missing "${k}"`)
  if (b.id !== g) err(g, `id "${b.id}" must match the folder name`)
  if (b.bundleId && !/^[a-z][a-z0-9]*(\.[a-z][a-z0-9]*)+$/.test(b.bundleId)) err(g, `bundleId "${b.bundleId}" must look like com.company.app`)
  if (b.splashBackground && !HEX.test(b.splashBackground)) err(g, 'splashBackground must be #RRGGBB')
  if (b.languages != null) {
    if (!Array.isArray(b.languages) || !b.languages.length) err(g, 'languages must be a non-empty list, e.g. ["ar", "en"]')
    else for (const l of b.languages) if (!['ar', 'en'].includes(l)) err(g, `languages: "${l}" is not supported (use ar, en)`)
  }
  if (bundles.has(b.bundleId)) err(g, `bundleId also used by ${bundles.get(b.bundleId)}`); else bundles.set(b.bundleId, g)
  if (slugs.has(b.slug)) err(g, `slug also used by ${slugs.get(b.slug)}`); else slugs.set(b.slug, g)

  for (const mode of ['dark', 'light']) {
    const t = (b.theme || {})[mode] || {}
    for (const [k, v] of Object.entries(t)) {
      if (typeof v === 'string') {
        if (MUST_BE_HEX.includes(k) && !HEX.test(v)) err(g, `theme.${mode}.${k} must be #RRGGBB (components add transparency to it)`)
        else checkColours(g, `theme.${mode}.${k}`, v)
      } else if (Array.isArray(v)) {
        checkColours(g, `theme.${mode}.${k}`, v)
      } else if (v && typeof v === 'object') {
        for (const [kk, vv] of Object.entries(v)) checkColours(g, `theme.${mode}.${k}.${kk}`, vv)
      }
    }
    // White text sits on the accent (buttons, chips): warn when it is hard to read.
    if (t.acc && HEX.test(t.acc)) {
      const c = contrast(t.acc, '#ffffff')
      if (c < 3) warn(g, `theme.${mode}.acc ${t.acc} with white text has contrast ${c.toFixed(2)} (aim for 3 or more)`)
    }
  }
  const dark = (b.theme || {}).dark || {}
  const light = (b.theme || {}).light || {}
  for (const k of BRAND_KEYS) if (dark[k] && !light[k]) warn(g, `theme.dark.${k} is set but theme.light.${k} is not, so light mode keeps the default colour`)
  for (const f of ['icon.png', 'splash-icon.png']) if (!fs.existsSync(path.join(root, g, f))) console.log(`  ${g}: no ${f}, using the default`)
  console.log(`ok ${g} (${b.name}, ${b.bundleId})`)
}
console.log(`\n${errors} error(s), ${warnings} warning(s)`)
process.exit(errors ? 1 : 0)
