import { useSyncExternalStore } from 'react'
import { todayPlan, type Exercise } from './data'

/* ───────── Workout state (shared with Home) ───────── */
type WState = { list: Exercise[]; done: Record<string, number>; startedAt: number | null; finished: boolean }
const KEY = 'gymos-workout-v2' // v2: exercise text is bilingual
const init: WState = { list: todayPlan.exercises, done: { x1: 4, x2: 3, x3: 2 }, startedAt: null, finished: false }
let ws: WState = (() => { try { const r = localStorage.getItem(KEY); return r ? (JSON.parse(r) as WState) : init } catch { return init } })()
const subs = new Set<() => void>()
export const setWs = (n: Partial<WState>) => {
  ws = { ...ws, ...n }
  try { localStorage.setItem(KEY, JSON.stringify(ws)) } catch { /* blocked */ }
  subs.forEach(s => s())
}
export function useWorkout() {
  const s = useSyncExternalStore(cb => { subs.add(cb); return () => subs.delete(cb) }, () => ws)
  const doneSets = s.list.reduce((a, e) => a + Math.min(e.sets, s.done[e.id] ?? 0), 0)
  return { ...s, doneSets }
}

