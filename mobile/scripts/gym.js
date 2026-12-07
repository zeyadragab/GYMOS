#!/usr/bin/env node
// Run any Expo CLI command as a given gym:  npm run gym -- <gym-id> <expo args...>
// e.g.  npm run gym -- demo-iron start --web
const { spawnSync } = require('child_process')
const { existsSync } = require('fs')
const { join } = require('path')

const [id, ...args] = process.argv.slice(2)
if (!id || !args.length) {
  console.error('Usage: npm run gym -- <gym-id> <expo command...>   e.g. npm run gym -- demo-iron start --web')
  process.exit(1)
}
if (!existsSync(join(__dirname, '..', 'tenants', id, 'brand.json'))) {
  console.error(`No tenants/${id}/brand.json. Create it with: npm run gym:new -- ${id} "<Gym name>" <bundle.id>`)
  process.exit(1)
}
// Metro caches the transformed app config, so switching gyms without --clear can show the previous gym's theme.
if (args[0] === 'start' && !args.includes('--clear') && !args.includes('-c')) args.push('--clear')
const r = spawnSync('npx', ['expo', ...args], { stdio: 'inherit', shell: true, env: { ...process.env, GYM_ID: id } })
process.exit(r.status ?? 1)
