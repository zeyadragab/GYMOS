import AsyncStorage from '@react-native-async-storage/async-storage'
import { useSyncExternalStore } from 'react'
import type { MealType } from './healthStore'

/**
 * The member's own meal plan: for each weekday (0 = Sunday ... 6 = Saturday, like Date.getDay()) and each meal
 * of the day, a list of foods with grams. Kept on the phone; a coach-made plan can fill the same shape later.
 */
export type PlanItem = { id: string; foodId: string; grams: number }
export type DayPlan = Record<MealType, PlanItem[]>
export type Plan = Record<number, DayPlan>

const KEY = 'gymos-meal-plan-v1'
export const emptyDay = (): DayPlan => ({ breakfast: [], lunch: [], dinner: [], snack: [] })

let plan: Plan = {}
const subs = new Set<() => void>()
const emit = () => subs.forEach(f => f())
const save = () => AsyncStorage.setItem(KEY, JSON.stringify(plan)).catch(() => {})
const uid = () => `p${Date.now()}${Math.random().toString(36).slice(2, 6)}`

AsyncStorage.getItem(KEY)
  .then(r => {
    if (r) {
      plan = JSON.parse(r) as Plan
      emit()
    }
  })
  .catch(() => {})

const dayOf = (d: number): DayPlan => ({ ...emptyDay(), ...(plan[d] ?? {}) })
const put = (d: number, v: DayPlan) => {
  plan = { ...plan, [d]: v }
  emit()
  save()
}

export const mealPlan = {
  add(d: number, type: MealType, foodId: string, grams: number) {
    const day = dayOf(d)
    put(d, { ...day, [type]: [...day[type], { id: uid(), foodId, grams }] })
  },
  setGrams(d: number, type: MealType, id: string, grams: number) {
    const day = dayOf(d)
    put(d, { ...day, [type]: day[type].map(x => (x.id === id ? { ...x, grams: Math.max(10, Math.min(2000, grams)) } : x)) })
  },
  remove(d: number, type: MealType, id: string) {
    const day = dayOf(d)
    put(d, { ...day, [type]: day[type].filter(x => x.id !== id) })
  },
  clear(d: number) {
    put(d, emptyDay())
  },
  /** Copy one day's meals onto other days (replaces them). */
  copy(from: number, to: number[]) {
    const src = dayOf(from)
    const next = { ...plan }
    for (const d of to) {
      next[d] = {
        breakfast: src.breakfast.map(x => ({ ...x, id: uid() })),
        lunch: src.lunch.map(x => ({ ...x, id: uid() })),
        dinner: src.dinner.map(x => ({ ...x, id: uid() })),
        snack: src.snack.map(x => ({ ...x, id: uid() })),
      }
    }
    plan = next
    emit()
    save()
  },
  day: dayOf,
}

export const useMealPlan = () => useSyncExternalStore(cb => { subs.add(cb); return () => subs.delete(cb) }, () => plan)
