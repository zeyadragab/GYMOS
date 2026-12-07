#!/usr/bin/env node
// Scaffold a gym:  npm run gym:new -- <gym-id> "<Gym name>" <bundle.id>
// Creates tenants/<gym-id>/brand.json and an EAS build profile with the same name.
const fs = require('fs')
const path = require('path')

const [id, name, bundleId] = process.argv.slice(2)
if (!id || !name || !bundleId) {
  console.error('Usage: npm run gym:new -- <gym-id> "<Gym name>" <bundle.id>   e.g. npm run gym:new -- iron-house "Iron House" com.gymos.ironhouse')
  process.exit(1)
}
if (!/^[a-z0-9-]+$/.test(id)) {
  console.error('gym-id: lowercase letters, digits and dashes only')
  process.exit(1)
}
if (!/^[a-z][a-z0-9]*(\.[a-z][a-z0-9]*)+$/.test(bundleId)) {
  console.error('bundle.id: like com.company.app (lowercase, no dashes)')
  process.exit(1)
}

const root = path.join(__dirname, '..')
const dir = path.join(root, 'tenants', id)
if (fs.existsSync(dir)) {
  console.error(`tenants/${id} already exists`)
  process.exit(1)
}
fs.mkdirSync(dir, { recursive: true })
const brand = {
  $schema: '../brand.schema.json',
  id,
  name,
  slug: id,
  scheme: id.replace(/[^a-z0-9]/g, ''),
  bundleId,
  version: '1.0.0',
  languages: ['ar', 'en'],
  splashBackground: '#0f0d12',
  androidIconBackground: '#0f0d12',
  theme: { dark: {}, light: {} },
}
fs.writeFileSync(path.join(dir, 'brand.json'), JSON.stringify(brand, null, 2) + '\n')

const easFile = path.join(root, 'eas.json')
const eas = JSON.parse(fs.readFileSync(easFile, 'utf8'))
eas.build[id] = { extends: 'production', env: { GYM_ID: id } }
fs.writeFileSync(easFile, JSON.stringify(eas, null, 2) + '\n')

console.log(`Created tenants/${id}/brand.json and EAS build profile "${id}".
Next:
  1. Add icon.png (1024x1024) and splash-icon.png to tenants/${id}/ (optional; defaults are used otherwise)
  2. Put the gym's colours in brand.json -> theme.dark / theme.light
  3. npm run gym:check
  4. npm run gym -- ${id} start --web`)
