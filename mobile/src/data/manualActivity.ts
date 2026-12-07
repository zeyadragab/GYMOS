import AsyncStorage from '@react-native-async-storage/async-storage'
import { useSyncExternalStore } from 'react'
import type { Loc } from '@/i18n'
import type { IconName } from '@/ui/Icon'

/**
 * Activities the member logs by hand with the in-app timer (run, walk, swim...).
 * Watch workouts come from activityStore; these are kept on the phone only.
 */
export type ActKind = 'run' | 'walk' | 'cycle' | 'strength' | 'hiit' | 'yoga' | 'swim' | 'other'
export type LoggedAct = { id: string; kind: ActKind; startedAt: number; minutes: number; kcal: number }

/** kcalPerMin: rough average for a 75–85 kg adult, shown as "about". */
export const ACT_KINDS: { id: ActKind; name: Loc; icon: IconName; kcalPerMin: number }[] = [
  { id: 'run', name: { ar: 'جري', en: 'Running' }, icon: 'bolt', kcalPerMin: 11 },
  { id: 'walk', name: { ar: 'مشي', en: 'Walking' }, icon: 'pulse', kcalPerMin: 5 },
  { id: 'cycle', name: { ar: 'عجلة', en: 'Cycling' }, icon: 'timer', kcalPerMin: 8 },
  { id: 'strength', name: { ar: 'حديد', en: 'Strength' }, icon: 'dumbbell', kcalPerMin: 6 },
  { id: 'hiit', name: { ar: 'هيت', en: 'HIIT' }, icon: 'flame', kcalPerMin: 12 },
  { id: 'yoga', name: { ar: 'يوجا', en: 'Yoga' }, icon: 'heart', kcalPerMin: 4 },
  { id: 'swim', name: { ar: 'سباحة', en: 'Swimming' }, icon: 'drop', kcalPerMin: 9 },
  { id: 'other', name: { ar: 'تاني', en: 'Other' }, icon: 'star', kcalPerMin: 6 },
]
export const kindOf = (k: ActKind) => ACT_KINDS.find(x => x.id === k)!

const KEY = 'gymos-manual-acts-v1'
let list: LoggedAct[] = []
const subs = new Set<() => void>()
const emit = () => subs.forEach(f => f())

AsyncStorage.getItem(KEY)
  .then(r => {
    if (!r) return
    list = JSON.parse(r) as LoggedAct[]
    emit()
  })
  .catch(() => {})

export const manualActs = {
  add(a: Omit<LoggedAct, 'id'>) {
    list = [{ ...a, id: `a${a.startedAt}` }, ...list].slice(0, 100)
    emit()
    AsyncStorage.setItem(KEY, JSON.stringify(list)).catch(() => {})
  },
  remove(id: string) {
    list = list.filter(x => x.id !== id)
    emit()
    AsyncStorage.setItem(KEY, JSON.stringify(list)).catch(() => {})
  },
}

export function useManualActs() {
  return useSyncExternalStore(cb => { subs.add(cb); return () => subs.delete(cb) }, () => list)
}
