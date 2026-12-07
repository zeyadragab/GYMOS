/// <reference types="node" />
import { existsSync, readFileSync } from 'fs'
import { join } from 'path'
import type { ConfigContext, ExpoConfig } from 'expo/config'

/**
 * One codebase, one store app per gym. Pick the gym with the GYM_ID env var (default: gymos).
 * Brand data lives in tenants/<GYM_ID>/brand.json; see tenants/README.md.
 * app.json stays the shared base; this file only swaps what differs per gym.
 */

type Brand = {
  id: string
  name: string
  slug: string
  scheme: string
  bundleId: string
  version: string
  easProjectId?: string
  splashBackground: string
  androidIconBackground?: string
  /** Languages this gym's app offers; the first is the default when the phone's language is not offered. */
  languages?: ('ar' | 'en')[]
  /** glass (default) or flat (Figma style: light page, white cards, black buttons). */
  look?: 'glass' | 'flat'
  /** auto follows the phone; light or dark locks the app to one. */
  appearance?: 'auto' | 'light' | 'dark'
  theme: { dark?: Record<string, unknown>; light?: Record<string, unknown> }
}

const GYM_ID = process.env.GYM_ID || 'gymos'
const dir = join(__dirname, 'tenants', GYM_ID)
const brandFile = join(dir, 'brand.json')
if (!existsSync(brandFile)) throw new Error(`GYM_ID "${GYM_ID}": ${brandFile} not found. Run: npm run gym:new -- ${GYM_ID} "<Gym name>" <bundle.id>`)
const brand = JSON.parse(readFileSync(brandFile, 'utf8')) as Brand
if (brand.id !== GYM_ID) throw new Error(`tenants/${GYM_ID}/brand.json has id "${brand.id}"; it must match the folder name.`)

/** Tenant asset if the gym supplied one, else the shared default. */
const asset = (file: string, fallback: string) => (existsSync(join(dir, file)) ? `./tenants/${GYM_ID}/${file}` : fallback)

export default ({ config }: ConfigContext): ExpoConfig => {
  const plugins = (config.plugins ?? []).map(p => {
    if (Array.isArray(p) && p[0] === 'expo-splash-screen') {
      return ['expo-splash-screen', { ...p[1], backgroundColor: brand.splashBackground, image: asset('splash-icon.png', p[1]?.image) }]
    }
    return p
  }) as ExpoConfig['plugins']

  const tenantIcon = existsSync(join(dir, 'icon.png'))

  return {
    ...config,
    name: brand.name,
    slug: brand.slug,
    scheme: brand.scheme,
    version: brand.version,
    userInterfaceStyle: brand.appearance === 'light' || brand.appearance === 'dark' ? brand.appearance : 'automatic',
    icon: asset('icon.png', config.icon ?? './assets/images/icon.png'),
    ios: {
      ...config.ios,
      bundleIdentifier: brand.bundleId,
      // The default brand uses the Icon Composer file; a gym with its own icon.png uses that.
      icon: tenantIcon ? `./tenants/${GYM_ID}/icon.png` : config.ios?.icon,
    },
    android: {
      ...config.android,
      package: brand.bundleId,
      adaptiveIcon: {
        ...config.android?.adaptiveIcon,
        backgroundColor: brand.androidIconBackground ?? config.android?.adaptiveIcon?.backgroundColor,
        foregroundImage: asset('android-icon-foreground.png', config.android?.adaptiveIcon?.foregroundImage ?? ''),
        backgroundImage: asset('android-icon-background.png', config.android?.adaptiveIcon?.backgroundImage ?? ''),
        monochromeImage: asset('android-icon-monochrome.png', config.android?.adaptiveIcon?.monochromeImage ?? ''),
      },
    },
    web: { ...config.web, favicon: asset('favicon.png', config.web?.favicon ?? '') },
    plugins,
    extra: {
      ...config.extra,
      gymId: brand.id,
      gymName: brand.name,
      languages: brand.languages ?? ['ar', 'en'],
      theme: brand.theme,
      look: brand.look ?? 'glass',
      appearance: brand.appearance ?? 'auto',
      ...(brand.easProjectId ? { eas: { projectId: brand.easProjectId } } : {}),
    },
  }
}
