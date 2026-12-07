import { useSyncExternalStore } from 'react'
import type { Loc } from '@/i18n'
import type { GradName } from '@/ui/theme'
import type { IconName } from '@/ui/Icon'

/**
 * Health state: water today, the fitness assessment result, notifications.
 * Same pattern as workoutStore: one object, persisted to localStorage when allowed. In production: Supabase.
 */

export type Goal = 'lose' | 'muscle' | 'endurance' | 'health'
export type Gender = 'male' | 'female' | 'none'
export type Assessment = { goal: Goal; age: number; weight: number; level: number; score: number; at: string; gender?: Gender; focus?: string[] }
export type Drink = { id: string; ml: number; at: number }
export type Note = { id: string; icon: IconName; g: GradName; title: Loc; body: Loc; when: Loc; today: boolean; read: boolean; href?: string }

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack'
/** One logged meal. Macros in grams; kcal = 4·protein + 4·carbs + 9·fat. `name` is the member's own text. */
export type Meal = { id: string; date: string; type: MealType; name: string | Loc; grams: number; protein: number; carbs: number; fat: number; at: number }
export const kcalOf = (m: { protein: number; carbs: number; fat: number }) => Math.round(m.protein * 4 + m.carbs * 4 + m.fat * 9)

type HState = { day: string; drinks: Drink[]; goalMl: number; assessment: Assessment | null; notes: Note[]; meals: Meal[]; kcalGoal: number }

const KEY = 'gymos-health-v1'
const today = () => new Date().toISOString().slice(0, 10)
const minsAgo = (m: number) => Date.now() - m * 60_000

const seedNotes: Note[] = [
  { id: 'n1', icon: 'trophy', g: 'gold', today: true, read: false, href: '/challenge/dec-iron', title: { ar: 'طلعت المركز التالت', en: 'You moved up to 3rd' }, body: { ar: 'في تحدي ديسمبر الحديد. فاضل 40 نقطة على التاني.', en: 'In the December Iron Challenge. 40 points behind 2nd place.' }, when: { ar: 'من 10 دقايق', en: '10 min ago' } },
  { id: 'n2', icon: 'drop', g: 'cool', today: true, read: false, href: '/water', title: { ar: 'اشرب مية', en: 'Time for water' }, body: { ar: 'شربت 750 مل بس النهارده. هدفك 2.5 لتر.', en: 'Only 750 ml so far today. Your goal is 2.5 L.' }, when: { ar: 'من ساعة', en: '1 h ago' } },
  { id: 'n3', icon: 'calendar', g: 'magenta', today: true, read: false, href: '/classes', title: { ar: 'كلاس الـ HIIT الساعة 7', en: 'HIIT class at 7 pm' }, body: { ar: 'فاضل 3 أماكن بس. احجز مكانك.', en: 'Only 3 spots left. Book your place.' }, when: { ar: 'من ساعتين', en: '2 h ago' } },
  { id: 'n4', icon: 'check', g: 'good', today: false, read: true, href: '/workout', title: { ar: 'خلصت تمرينة الضهر', en: 'Back workout complete' }, body: { ar: '48 دقيقة · 410 سعرة. أحسن من المرة اللي فاتت.', en: '48 min · 410 kcal. Better than last time.' }, when: { ar: 'امبارح', en: 'Yesterday' } },
  { id: 'n5', icon: 'card', g: 'royal', today: false, read: true, href: '/renew', title: { ar: 'اشتراكك بيخلص قريب', en: 'Membership ending soon' }, body: { ar: 'فاضل 28 يوم. جدد بخصم 10%.', en: '28 days left. Renew now for 10% off.' }, when: { ar: 'من يومين', en: '2 days ago' } },
  { id: 'n6', icon: 'gift', g: 'action', today: false, read: true, href: '/invite', title: { ar: 'صاحبك اشترك', en: 'Your friend joined' }, body: { ar: 'يوسف اشترك بكود الدعوة بتاعك. كسبت 200 نقطة.', en: 'Youssef joined with your invite code. You earned 200 points.' }, when: { ar: 'من 3 أيام', en: '3 days ago' } },
]

const init = (): HState => ({
  day: today(),
  drinks: [{ id: 'd1', ml: 250, at: minsAgo(260) }, { id: 'd2', ml: 500, at: minsAgo(95) }],
  goalMl: 2500,
  assessment: null,
  notes: seedNotes,
  meals: seedMeals(),
  kcalGoal: 2400,
})

/** Date key N days from today (local time). */
export function dayKey(offset = 0) {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function seedMeals(): Meal[] {
  const m = (id: string, off: number, type: MealType, name: Loc, grams: number, protein: number, carbs: number, fat: number, h: number): Meal =>
    ({ id, date: dayKey(off), type, name, grams, protein, carbs, fat, at: new Date().setHours(h, 0, 0, 0) + off * 86_400_000 })
  return [
    m('m1', 0, 'breakfast', { ar: 'سندوتش فول وبيض', en: 'Eggs & foul sandwich' }, 320, 28, 42, 16, 8),
    m('m2', 0, 'breakfast', { ar: 'زبادي يوناني وشوفان', en: 'Greek yogurt + oats' }, 250, 18, 36, 6, 10),
    m('m3', 0, 'lunch', { ar: 'فراخ مشوية ورز وسلطة', en: 'Grilled chicken, rice & salad' }, 450, 48, 62, 14, 14),
    m('m4', 0, 'snack', { ar: 'بروتين شيك وموزة', en: 'Protein shake + banana' }, 400, 30, 32, 4, 17),
    m('m5', -1, 'breakfast', { ar: 'شوفان بزبدة الفول السوداني', en: 'Oatmeal with peanut butter' }, 280, 16, 54, 18, 8),
    m('m6', -1, 'lunch', { ar: 'كشري صغير', en: 'Koshari (small)' }, 400, 18, 96, 12, 14),
    m('m7', -1, 'dinner', { ar: 'سلطة تونة', en: 'Tuna salad' }, 300, 34, 12, 10, 21),
    m('m8', -2, 'lunch', { ar: 'كفتة وعيش', en: 'Beef kofta & bread' }, 380, 40, 48, 22, 15),
  ]
}

let hs: HState = (() => {
  try {
    const r = localStorage.getItem(KEY)
    if (!r) return init()
    const s = { ...init(), ...(JSON.parse(r) as Partial<HState>) } as HState
    // New day: water starts again.
    return s.day === today() ? s : { ...s, day: today(), drinks: [] }
  } catch {
    return init()
  }
})()

const subs = new Set<() => void>()
const set = (n: Partial<HState>) => {
  hs = { ...hs, ...n }
  try { localStorage.setItem(KEY, JSON.stringify(hs)) } catch { /* storage blocked */ }
  subs.forEach(s => s())
}

export function useHealth() {
  const s = useSyncExternalStore(cb => { subs.add(cb); return () => subs.delete(cb) }, () => hs)
  const waterMl = s.drinks.reduce((a, d) => a + d.ml, 0)
  const unread = s.notes.filter(n => !n.read).length
  return { ...s, waterMl, unread }
}

export const health = {
  drink: (ml: number) => set({ drinks: [...hs.drinks, { id: `d${Date.now()}`, ml, at: Date.now() }] }),
  undoDrink: () => set({ drinks: hs.drinks.slice(0, -1) }),
  saveAssessment: (a: Assessment) => set({ assessment: a }),
  readNote: (id: string) => set({ notes: hs.notes.map(n => (n.id === id ? { ...n, read: true } : n)) }),
  readAll: () => set({ notes: hs.notes.map(n => ({ ...n, read: true })) }),
  addMeal: (m: Omit<Meal, 'id' | 'at'>) => set({ meals: [...hs.meals, { ...m, id: `m${Date.now()}`, at: Date.now() }] }),
  removeMeal: (id: string) => set({ meals: hs.meals.filter(m => m.id !== id) }),
  setKcalGoal: (k: number) => set({ kcalGoal: Math.round(Math.min(4500, Math.max(1200, k)) / 50) * 50 }),
}

/** Fitness score 0–100 from the assessment answers. Simple and explainable on purpose. */
export function scoreOf(a: { age: number; weight: number; level: number; goal: Goal }) {
  const level = a.level * 12 // 12–60
  const age = Math.max(0, 20 - Math.abs(a.age - 27) * 0.6) // best around 27
  const weight = Math.max(0, 20 - Math.abs(a.weight - 75) * 0.5)
  return Math.round(Math.min(100, level + age + weight))
}

/* ───────── Stats sample data (illustrative) ───────── */
export const weekKcal: { d: Loc; v: number }[] = [
  { d: { ar: 'س', en: 'Sa' }, v: 420 }, { d: { ar: 'ح', en: 'Su' }, v: 610 }, { d: { ar: 'ن', en: 'Mo' }, v: 180 },
  { d: { ar: 'ث', en: 'Tu' }, v: 540 }, { d: { ar: 'ر', en: 'We' }, v: 380 }, { d: { ar: 'خ', en: 'Th' }, v: 690 }, { d: { ar: 'ج', en: 'Fr' }, v: 0 },
]
export const monthKcal: { d: Loc; v: number }[] = [
  { d: { ar: 'أ1', en: 'W1' }, v: 2450 }, { d: { ar: 'أ2', en: 'W2' }, v: 2980 }, { d: { ar: 'أ3', en: 'W3' }, v: 2210 }, { d: { ar: 'أ4', en: 'W4' }, v: 2820 },
]

export const MEAL_TYPES: { id: MealType; icon: IconName; name: Loc }[] = [
  { id: 'breakfast', icon: 'sun', name: { ar: 'فطار', en: 'Breakfast' } },
  { id: 'lunch', icon: 'flame', name: { ar: 'غدا', en: 'Lunch' } },
  { id: 'dinner', icon: 'moon', name: { ar: 'عشا', en: 'Dinner' } },
  { id: 'snack', icon: 'star', name: { ar: 'سناك', en: 'Snack' } },
]
/** Meal type that fits the current hour, for new entries. */
export const typeForNow = (): MealType => {
  const h = new Date().getHours()
  return h < 11 ? 'breakfast' : h < 16 ? 'lunch' : h < 19 ? 'snack' : 'dinner'
}
