import AsyncStorage from '@react-native-async-storage/async-storage'
import { useSyncExternalStore } from 'react'

/**
 * Member settings kept on the phone.
 * appearance: 'system' follows the gym's brand rule (or the phone), 'light'/'dark' override it.
 */
export type Appearance = 'system' | 'light' | 'dark'
/** avatar: null = initials, 'preset:<id>' = a built-in avatar, anything else = a photo uri on this phone. */
export type Prefs = { appearance: Appearance; notify: boolean; reminders: boolean; sounds: boolean; avatar: string | null }

const KEY = 'gymos-prefs-v1'
const init: Prefs = { appearance: 'system', notify: true, reminders: true, sounds: true, avatar: null }
let prefs: Prefs = init
const subs = new Set<() => void>()
const emit = () => subs.forEach(f => f())

AsyncStorage.getItem(KEY)
  .then(r => {
    if (!r) return
    prefs = { ...init, ...(JSON.parse(r) as Partial<Prefs>) }
    emit()
  })
  .catch(() => {})

export function setPrefs(n: Partial<Prefs>) {
  prefs = { ...prefs, ...n }
  emit()
  AsyncStorage.setItem(KEY, JSON.stringify(prefs)).catch(() => {})
}

export const getPrefs = () => prefs

export function usePrefs() {
  return useSyncExternalStore(cb => { subs.add(cb); return () => subs.delete(cb) }, () => prefs)
}
