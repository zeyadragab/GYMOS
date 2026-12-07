import { useSyncExternalStore } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { provider } from '@/health/provider'
import type { DayActivity, HealthStatus, WorkoutSummary } from '@/health/types'
import { dayKey } from '@/health/types'

/**
 * Watch / phone activity, read from Apple Health or Android Health Connect.
 * Same store pattern as workoutStore. Health data stays on the phone for now; only the derived daily
 * summary (steps, kcal, points) is meant to be synced to Supabase later, never raw heart-rate samples.
 */

const KEY = 'gymos-activity-v1'
const WINDOW_DAYS = 7

type AState = {
  status: HealthStatus
  days: DayActivity[]
  workouts: WorkoutSummary[]
  syncedAt: number | null
  syncing: boolean
}

let as: AState = { status: 'idle', days: [], workouts: [], syncedAt: null, syncing: false }
const subs = new Set<() => void>()
const set = (n: Partial<AState>) => {
  as = { ...as, ...n }
  subs.forEach(s => s())
}
const persist = () => AsyncStorage.setItem(KEY, JSON.stringify({ status: as.status, days: as.days, workouts: as.workouts, syncedAt: as.syncedAt })).catch(() => {})

/** Points are deliberately simple so a member can see why they got them. */
export const POINTS = { perStep: 1 / 100, perKcal: 1 / 10, perWorkoutMin: 1 }
export const pointsOf = (day: DayActivity, workoutMinutes = 0) =>
  Math.round(day.steps * POINTS.perStep + day.activeKcal * POINTS.perKcal + workoutMinutes * POINTS.perWorkoutMin)

export function useActivity() {
  const s = useSyncExternalStore(cb => { subs.add(cb); return () => subs.delete(cb) }, () => as)
  const today = s.days.find(d => d.date === dayKey(new Date()))
  const minutesOn = (date: string) => s.workouts.filter(w => dayKey(new Date(w.startedAt)) === date).reduce((a, w) => a + w.minutes, 0)
  const weekPoints = s.days.reduce((a, d) => a + pointsOf(d, minutesOn(d.date)), 0)
  return { ...s, today, weekPoints, available: provider !== null }
}

export const activity = {
  /** Call once at app start: restores the last summary and, if already connected, refreshes it quietly. */
  async load() {
    if (!provider) return set({ status: 'unsupported' })
    try {
      const r = await AsyncStorage.getItem(KEY)
      if (r) set(JSON.parse(r) as Partial<AState>)
    } catch { /* corrupt cache: start clean */ }
    const s = await provider.status()
    if (s !== 'available') return set({ status: s })
    if (as.status === 'connected') await activity.sync()
    else set({ status: 'idle' })
  },

  /** Shows the OS permission sheet, then pulls the first data. */
  async connect() {
    if (!provider) return
    const ok = await provider.requestAccess().catch(() => false)
    set({ status: ok ? 'connected' : 'denied' })
    if (ok) await activity.sync()
    persist()
  },

  async sync() {
    if (!provider || as.syncing) return
    set({ syncing: true })
    try {
      const [days, workouts] = await Promise.all([provider.readDays(WINDOW_DAYS), provider.readWorkouts(WINDOW_DAYS)])
      set({ days, workouts, syncedAt: Date.now() })
      persist()
    } catch {
      // Permission revoked in system settings, or the store is unavailable: surface it instead of showing stale numbers as live.
      set({ status: 'denied' })
    } finally {
      set({ syncing: false })
    }
  },
}
