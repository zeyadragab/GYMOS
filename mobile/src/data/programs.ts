import type { Loc } from '@/i18n'
import type { IconName } from '@/ui/Icon'
import { library, type Exercise } from './data'

/**
 * Workout programs the gym offers, grouped by category (Figma "Strength · All workouts").
 * Sample data; in production the gym's coaches publish these from the admin app.
 */

export type CategoryId = 'strength' | 'cardio' | 'core' | 'hiit'
export type Category = { id: CategoryId; name: Loc; sub: Loc; icon: IconName }
export type Program = {
  id: string
  cat: CategoryId
  title: Loc
  coach: Loc
  level: 1 | 2 | 3
  minutes: number
  kcal: number
  exercises: Exercise[]
}

export const CATEGORIES: Category[] = [
  { id: 'strength', icon: 'dumbbell', name: { ar: 'قوة', en: 'Strength' }, sub: { ar: 'كبّر عضلك وقوّي جسمك. اتمرن بانتظام وشوف الفرق.', en: 'Build bigger, stronger muscles. Train regularly and see the change.' } },
  { id: 'cardio', icon: 'pulse', name: { ar: 'كارديو', en: 'Cardio' }, sub: { ar: 'نفس أطول وقلب أقوى.', en: 'Longer breath, stronger heart.' } },
  { id: 'core', icon: 'target', name: { ar: 'بطن وثبات', en: 'Core' }, sub: { ar: 'وسط قوي يحمي ضهرك.', en: 'A strong core protects your back.' } },
  { id: 'hiit', icon: 'flame', name: { ar: 'HIIT', en: 'HIIT' }, sub: { ar: 'تمرين قصير وحرق عالي.', en: 'Short sessions, high burn.' } },
]

const ex = (...ids: string[]) => ids.map(id => library.find(e => e.id === id)!).filter(Boolean)
const mahmoud = { ar: 'كوتش محمود رضا', en: 'Coach Mahmoud Reda' }
const yasmin = { ar: 'كوتش ياسمين فؤاد', en: 'Coach Yasmin Fouad' }
const hossam = { ar: 'كوتش حسام نبيل', en: 'Coach Hossam Nabil' }

export const PROGRAMS: Program[] = [
  { id: 'push', cat: 'strength', title: { ar: 'يوم الدفع', en: 'Push Day' }, coach: mahmoud, level: 2, minutes: 70, kcal: 420, exercises: ex('x1', 'x2', 'x3', 'x4', 'x6', 'x8') },
  { id: 'chest', cat: 'strength', title: { ar: 'صدر وتراي', en: 'Chest & Triceps' }, coach: mahmoud, level: 2, minutes: 55, kcal: 360, exercises: ex('x1', 'x2', 'x5', 'x6', 'x9') },
  { id: 'shoulders', cat: 'strength', title: { ar: 'أكتاف عريضة', en: 'Broad Shoulders' }, coach: hossam, level: 1, minutes: 45, kcal: 290, exercises: ex('x3', 'x4', 'x5') },
  { id: 'upper', cat: 'strength', title: { ar: 'قوة الجزء العلوي', en: 'Upper Strength' }, coach: hossam, level: 3, minutes: 65, kcal: 450, exercises: ex('x1', 'x3', 'x9', 'x6') },
  { id: 'walk', cat: 'cardio', title: { ar: 'مشي على ميل', en: 'Incline Walk' }, coach: yasmin, level: 1, minutes: 30, kcal: 240, exercises: ex('x8', 'x7') },
  { id: 'burn', cat: 'cardio', title: { ar: 'حرق الصبح', en: 'Morning Burn' }, coach: yasmin, level: 2, minutes: 40, kcal: 380, exercises: ex('x8', 'x9', 'x7') },
  { id: 'abs', cat: 'core', title: { ar: 'بطن 20 دقيقة', en: '20-min Abs' }, coach: yasmin, level: 1, minutes: 20, kcal: 150, exercises: ex('x7', 'x9') },
  { id: 'hiit20', cat: 'hiit', title: { ar: 'HIIT سريع', en: 'Quick HIIT' }, coach: hossam, level: 3, minutes: 25, kcal: 330, exercises: ex('x9', 'x7', 'x8') },
]

/** Total sets in a program. */
export const setsOf = (p: Program) => p.exercises.reduce((a, e) => a + e.sets, 0)
