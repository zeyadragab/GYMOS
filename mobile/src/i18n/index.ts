import AsyncStorage from '@react-native-async-storage/async-storage'
import Constants from 'expo-constants'
import { getLocales } from 'expo-localization'
import { useSyncExternalStore } from 'react'
import { Platform } from 'react-native'

/**
 * Languages.
 *
 * - UI text lives next to each screen as `strings({ ar: {...}, en: {...} })`. TypeScript makes `en` match `ar` key for key.
 * - Content that comes with data (class names, challenge titles...) is a `Loc` ({ ar, en }); show it with `tx()`.
 * - Direction is applied in-app (root view `direction` style + document `dir` on web), so switching is instant
 *   and needs no restart. The native RTL flag is never flipped (Expo Go resets it, and it would need a reload).
 * - Each gym chooses its languages in tenants/<gym>/brand.json → `languages` (first = default).
 */

export type Lang = 'ar' | 'en'
export type Loc = { ar: string; en: string }

export const LANGS: { id: Lang; name: string; dir: 'rtl' | 'ltr' }[] = [
  { id: 'ar', name: 'العربية', dir: 'rtl' },
  { id: 'en', name: 'English', dir: 'ltr' },
]

const KEY = 'gymos-lang'
const extra = Constants.expoConfig?.extra as { languages?: Lang[] } | undefined
/** Languages this gym's app offers. The first one is the fallback. */
export const available: Lang[] = (extra?.languages?.filter(l => LANGS.some(x => x.id === l)) as Lang[] | undefined)?.length ? extra!.languages! : ['ar', 'en']

/** Device language if this gym offers it, else the gym's first language. */
function deviceLang(): Lang {
  const code = getLocales()[0]?.languageCode
  return available.includes(code as Lang) ? (code as Lang) : available[0]
}

let lang: Lang = deviceLang()
let ready = false
const subs = new Set<() => void>()
const emit = () => subs.forEach(f => f())

function applyDocument() {
  if (Platform.OS === 'web' && typeof document !== 'undefined') {
    document.documentElement.dir = dirOf(lang)
    document.documentElement.lang = lang
  }
}
applyDocument()

/** Load the saved choice once at startup (the root layout waits for this before hiding the splash). */
export async function loadLang() {
  try {
    const saved = (await AsyncStorage.getItem(KEY)) as Lang | null
    if (saved && available.includes(saved)) lang = saved
  } catch {
    // Storage unavailable: keep the device language.
  }
  ready = true
  applyDocument()
  emit()
}

export function setLang(next: Lang) {
  if (next === lang || !available.includes(next)) return
  lang = next
  applyDocument()
  emit()
  AsyncStorage.setItem(KEY, next).catch(() => {})
}

export const getLang = () => lang
export const isLangReady = () => ready
// A function declaration (hoisted), because applyDocument() runs at module load, above this line.
export function dirOf(l: Lang): 'rtl' | 'ltr' {
  return l === 'ar' ? 'rtl' : 'ltr'
}

const subscribe = (f: () => void) => {
  subs.add(f)
  return () => { subs.delete(f) }
}

/** Current language plus helpers. Re-renders when the language changes. */
export function useLang() {
  const l = useSyncExternalStore(subscribe, getLang, getLang)
  const rtl = l === 'ar'
  return {
    lang: l,
    rtl,
    dir: dirOf(l),
    /** Text alignment for the start of a line in this language. */
    start: (rtl ? 'right' : 'left') as 'right' | 'left',
    setLang,
    tx: (v: Loc) => v[l],
    /** Format a number with Western digits and this language's grouping. */
    num: (n: number, digits = 0) => n.toLocaleString(rtl ? 'ar-EG-u-nu-latn' : 'en-US', { maximumFractionDigits: digits, minimumFractionDigits: digits }),
  }
}

/** Translate data content outside React (e.g. in stores). Prefer `useLang().tx` in components. */
export const tx = (v: Loc) => v[lang]

/**
 * Declare a screen's UI strings. `en` must have exactly the same keys and value types as `ar`
 * (plain strings, or functions for text with numbers/names in it).
 */
export function strings<T extends Record<string, string | ((...a: never[]) => string)>>(d: { ar: T; en: { [K in keyof T]: T[K] } }) {
  return d
}

/** Pick a screen's strings for the current language. */
export function useStrings<T>(d: { ar: T; en: T }): T {
  const l = useSyncExternalStore(subscribe, getLang, getLang)
  return d[l]
}
