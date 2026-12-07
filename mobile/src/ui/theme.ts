import Constants from 'expo-constants'
import { useColorScheme } from 'react-native'
import { usePrefs } from '@/data/prefs'

/**
 * Design tokens. "After hours" palette: a dark gym lit by one warm spotlight. Light = warm daylight.
 * Token names match the web member app (prototype/src/member/member.css: --m-*, --w-*).
 *
 * Rule: screens never hard-code a colour. Every colour comes from `useTheme()`.
 * A tenant (gym) theme is just another `Theme` object, so white-label apps swap this data, not code.
 * acc, accInk, good, warn, bad and medal must be 6-digit hex: components append an alpha suffix (e.g. `c + '26'`).
 */

/** A gradient: at least two colour stops. */
export type Grad = readonly [string, string, ...string[]]

/** Named gradients. Data (challenges, etc.) stores the name, never the colours. */
export type GradName = 'action' | 'ember' | 'gold' | 'cool' | 'royal' | 'good' | 'teal' | 'magenta' | 'avatar' | 'spectrum'

/** Categorical colours for classes, payment methods, stats. Data stores the name. */
export type HueName = 'orange' | 'pink' | 'rose' | 'cyan' | 'lilac' | 'violet' | 'blue' | 'amber' | 'emerald' | 'gold'

export type Theme = {
  scheme: 'dark' | 'light'
  /** glass = frosted cards on a lit wallpaper. flat = plain background, solid white cards, black buttons (the Figma style). */
  look: 'glass' | 'flat'
  blurTint: 'dark' | 'light'

  /* Wallpaper */
  base: string
  spot: string
  spot2: string
  rim: string
  beam: string

  /* Text */
  fg: string
  fg2: string
  fg3: string

  /* Surfaces */
  /** Solid card colour (flat look). */
  card: string
  /** Main button fill and its text (flat look: black on light, white on dark). */
  cta: string
  onCta: string
  line: string
  fill: string
  fill2: string
  glass: string
  glassThick: string
  rimHi: string
  sheen: string
  bar: string
  shadow: string

  /* Brand + status */
  acc: string
  acc2: string
  accInk: string
  cyan: string
  good: string
  warn: string
  bad: string

  /* Content on top of accent / gradient cards (always light) */
  onAcc: string
  onAcc2: string
  onAccFill: string
  onAccSheen: string
  onGood: string

  /* Overlays and photos */
  scrim: string
  photoShade: string
  photoShadeTop: string
  photoPill: string

  /* White "paper" surfaces (QR card, pills on gradient cards) and the ink on them */
  paper: string
  paperInk: string

  grad: Record<GradName, Grad>
  hue: Record<HueName, string>
  /** Activity rings: [light end, dark end]. move = workout, time = minutes, water = hydration. */
  ring: { move: [string, string]; time: [string, string]; water: [string, string] }
  /** 1st, 2nd, 3rd place. */
  medal: [string, string, string]
  /** Placeholder cover-photo artwork, back to front. */
  art: [string, string, string]
}

const dark: Theme = {
  scheme: 'dark',
  look: 'glass',
  card: '#1c1a20',
  cta: '#ff6a2b',
  onCta: '#ffffff',
  blurTint: 'dark',

  base: '#0f0d12',
  spot: '#ff7a3c',
  spot2: '#b8361a',
  rim: '#5b4bff',
  beam: '#ffe6d4',

  fg: '#f7f4f2',
  fg2: 'rgba(247,240,236,0.72)',
  fg3: 'rgba(247,240,236,0.5)',

  line: 'rgba(255,255,255,0.09)',
  fill: 'rgba(255,255,255,0.07)',
  fill2: 'rgba(255,255,255,0.14)',
  glass: 'rgba(255,250,246,0.06)',
  glassThick: 'rgba(26,22,28,0.96)',
  rimHi: 'rgba(255,255,255,0.22)',
  sheen: 'rgba(255,255,255,0.07)',
  bar: 'rgba(20,16,22,0.55)',
  shadow: '#000',

  acc: '#ff6a2b',
  acc2: '#ff2d6f',
  accInk: '#ffb08a',
  cyan: '#2ec5f0',
  good: '#4ade80',
  warn: '#fbbf24',
  bad: '#ff6b6b',

  onAcc: '#ffffff',
  onAcc2: 'rgba(255,255,255,0.85)',
  onAccFill: 'rgba(255,255,255,0.22)',
  onAccSheen: 'rgba(255,255,255,0.28)',
  onGood: '#04170e',

  scrim: 'rgba(6,3,12,0.55)',
  photoShade: 'rgba(10,4,30,0.88)',
  photoShadeTop: 'rgba(10,4,30,0.3)',
  photoPill: 'rgba(0,0,0,0.45)',

  paper: '#ffffff',
  paperInk: '#141a22',

  grad: {
    action: ['#ff8a3d', '#ff6a2b', '#ff2d6f'],
    ember: ['#ff8a3d', '#e0245e'],
    gold: ['#fbbf24', '#f97316'],
    cool: ['#2ec5f0', '#6a3df0'],
    royal: ['#6a3df0', '#2f55e0'],
    good: ['#4ade80', '#16a34a'],
    teal: ['#4ade80', '#0e7490'],
    magenta: ['#ff7aa8', '#c026d3'],
    avatar: ['#6a3df0', '#e0245e'],
    spectrum: ['#ff8a3d', '#ff2d6f', '#6a3df0', '#2ec5f0'],
  },
  hue: {
    orange: '#ff6a2b',
    pink: '#ff2d6f',
    rose: '#e0245e',
    cyan: '#2ec5f0',
    lilac: '#a78bfa',
    violet: '#6a3df0',
    blue: '#2f55e0',
    amber: '#f59e0b',
    emerald: '#10b981',
    gold: '#fbbf24',
  },
  ring: {
    move: ['#ffb36b', '#ff6a2b'],
    time: ['#ff7aa8', '#ff2d6f'],
    water: ['#7ee3ff', '#2ec5f0'],
  },
  medal: ['#fbbf24', '#cbd5e1', '#f59e0b'],
  art: ['#3b1d8f', '#a0216a', '#ff6a2b'],
}

const light: Theme = {
  ...dark,
  scheme: 'light',
  blurTint: 'light',

  base: '#f5efe9',
  spot: '#ffb27a',
  spot2: '#ff7a45',
  rim: '#b8a6ff',
  beam: '#ffffff',

  fg: '#1b1512',
  fg2: 'rgba(27,21,18,0.72)',
  fg3: 'rgba(27,21,18,0.52)',

  line: 'rgba(60,35,20,0.1)',
  fill: 'rgba(60,35,20,0.06)',
  fill2: 'rgba(60,35,20,0.12)',
  glass: 'rgba(255,255,255,0.62)',
  glassThick: 'rgba(255,252,249,0.97)',
  rimHi: 'rgba(255,255,255,0.9)',
  sheen: 'rgba(255,255,255,0.55)',
  bar: 'rgba(255,255,255,0.7)',
  shadow: '#5a2d0f',

  acc: '#f0560f',
  acc2: '#e0185c',
  accInk: '#c2410c',
  cyan: '#0891b2',
  good: '#15803d',
  warn: '#b45309',
  bad: '#dc2626',
}

/* ───────── Flat look (Figma "Fitness App" style) ─────────
 * Light grey page, white cards, black buttons, one solid orange. No gradients: every gradient is a single colour,
 * so screens that draw `t.grad.*` come out flat without code changes. */
const solid = (c: string): Grad => [c, c]
const ORANGE = '#ff7a1a'
const flatShared = {
  look: 'flat' as const,
  acc: ORANGE,
  acc2: ORANGE,
  cyan: '#2f6bff',
  grad: {
    action: solid(ORANGE), ember: solid(ORANGE), gold: solid('#ffb020'), cool: solid('#2f6bff'), royal: solid('#2f6bff'),
    good: solid('#6cc24a'), teal: solid('#6cc24a'), magenta: solid('#9b7bf7'), avatar: solid(ORANGE), spectrum: solid(ORANGE),
  },
  hue: { orange: ORANGE, pink: '#ff5c8a', rose: '#e8456b', cyan: '#2fb5f0', lilac: '#b9a4fa', violet: '#9b7bf7', blue: '#2f6bff', amber: '#ffb020', emerald: '#6cc24a', gold: '#ffb020' },
  ring: { move: [ORANGE, ORANGE] as [string, string], time: ['#9b7bf7', '#9b7bf7'] as [string, string], water: ['#2f6bff', '#2f6bff'] as [string, string] },
  art: ['#2a2a2a', '#555555', ORANGE] as [string, string, string],
}

const flatLight: Theme = {
  ...light,
  ...flatShared,
  base: '#f4f4f4',
  fg: '#111111',
  fg2: 'rgba(17,17,17,0.66)',
  fg3: 'rgba(17,17,17,0.46)',
  line: 'rgba(0,0,0,0.08)',
  fill: 'rgba(0,0,0,0.045)',
  fill2: 'rgba(0,0,0,0.08)',
  glass: '#ffffff',
  glassThick: '#ffffff',
  rimHi: 'rgba(0,0,0,0.06)',
  sheen: 'rgba(255,255,255,0)',
  bar: '#ffffff',
  shadow: '#000000',
  card: '#ffffff',
  cta: '#111111',
  onCta: '#ffffff',
  accInk: '#c2410c',
  good: '#15803d',
  warn: '#b45309',
  bad: '#dc2626',
  onAccSheen: 'rgba(255,255,255,0)',
}

const flatDark: Theme = {
  ...dark,
  ...flatShared,
  base: '#0e0e0e',
  fg: '#f5f5f5',
  fg2: 'rgba(245,245,245,0.7)',
  fg3: 'rgba(245,245,245,0.48)',
  line: 'rgba(255,255,255,0.08)',
  fill: 'rgba(255,255,255,0.06)',
  fill2: 'rgba(255,255,255,0.11)',
  glass: '#1c1c1e',
  glassThick: '#1c1c1e',
  rimHi: 'rgba(255,255,255,0.06)',
  sheen: 'rgba(255,255,255,0)',
  bar: '#1c1c1e',
  card: '#1c1c1e',
  cta: '#ffffff',
  onCta: '#111111',
  accInk: '#ff9a4d',
  onAccSheen: 'rgba(255,255,255,0)',
}

/* ───────── Gym (tenant) brand ─────────
 * app.config.ts puts tenants/<GYM_ID>/brand.json → theme into expo extra. We layer it on the defaults once, at startup.
 * Overrides are partial: only the tokens a gym changes. Nested maps (grad, hue, ring) merge key by key.
 */
type Overrides = Partial<{ [K in keyof Theme]: Theme[K] extends string ? string : Partial<Theme[K]> }>

function merge(base: Theme, o: Overrides | undefined): Theme {
  if (!o) return base
  const out: Record<string, unknown> = { ...base }
  for (const [k, v] of Object.entries(o)) {
    if (v == null || !(k in base)) continue
    const b = (base as Record<string, unknown>)[k]
    out[k] = typeof v === 'object' && !Array.isArray(v) && typeof b === 'object' && !Array.isArray(b) ? { ...b, ...v } : v
  }
  return out as Theme
}

const extra = Constants.expoConfig?.extra as { gymId?: string; gymName?: string; look?: 'glass' | 'flat'; appearance?: 'auto' | 'light' | 'dark'; theme?: { dark?: Overrides; light?: Overrides } } | undefined
const flat = extra?.look === 'flat'
const brandDark = merge(flat ? flatDark : dark, extra?.theme?.dark)
// Light inherits the gym's dark overrides first (e.g. gradients), then its own light ones.
const brandLight = merge(merge(flat ? flatLight : light, { grad: extra?.theme?.dark?.grad, hue: extra?.theme?.dark?.hue, ring: extra?.theme?.dark?.ring, medal: extra?.theme?.dark?.medal, art: extra?.theme?.dark?.art } as Overrides), extra?.theme?.light)

/** The gym this build is for. */
export const gym = { id: extra?.gymId ?? 'gymos', name: extra?.gymName ?? 'GymOS' }

/** Default (un-branded) themes, for tooling and previews. */
export const themes = { dark, light, flatDark, flatLight }

export function useTheme(): Theme {
  const phone = useColorScheme()
  const { appearance } = usePrefs()
  // Member choice (Settings) wins, then the gym's brand rule, then the phone.
  const mode = appearance !== 'system' ? appearance : extra?.appearance === 'light' || extra?.appearance === 'dark' ? extra.appearance : phone
  return mode === 'light' ? brandLight : brandDark
}

export const font = {
  regular: 'IBMPlexSansArabic_400Regular',
  medium: 'IBMPlexSansArabic_500Medium',
  semibold: 'IBMPlexSansArabic_600SemiBold',
  bold: 'IBMPlexSansArabic_700Bold',
  display: 'ReadexPro_700Bold',
  displayMedium: 'ReadexPro_600SemiBold',
}

export const radius = { sm: 14, md: 20, lg: 28, xl: 34, pill: 999 }
