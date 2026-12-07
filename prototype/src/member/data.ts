// Sample data for the member app prototype. Everything here is illustrative.
import type { HueName } from './tokens'

export const ME = {
  id: 'me',
  name: 'أحمد سامي',
  first: 'أحمد',
  code: 'GX-10421',
  level: 7,
  points: 2340,
  nextLevelAt: 3000,
  streak: 12,
  memberSince: '2025-03-14',
  coach: 'كابتن محمود رضا',
  branch: 'التجمع الخامس',
  plan: '3 شهور',
  endDate: '2027-01-01',
  goal: 'نزول دهون وبناء عضل',
}

export const inbody = [
  { date: '2026-06-20', label: 'يونيو', weight: 89.6, fat: 25.4, muscle: 34.2 },
  { date: '2026-07-22', label: 'يوليو', weight: 87.9, fat: 24.1, muscle: 34.8 },
  { date: '2026-08-24', label: 'أغسطس', weight: 86.1, fat: 22.9, muscle: 35.3 },
  { date: '2026-09-21', label: 'سبتمبر', weight: 84.8, fat: 21.6, muscle: 35.9 },
  { date: '2026-10-20', label: 'أكتوبر', weight: 83.5, fat: 20.6, muscle: 36.6 },
  { date: '2026-11-20', label: 'نوفمبر', weight: 82.4, fat: 19.8, muscle: 37.1 },
]

/** Share of the planned workout finished each day this week (Sat → Fri). null = rest day / not yet */
export const weekCompletion: (number | null)[] = [100, 85, null, 100, 70, 62, null]
export const weekLabels = ['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج']

export const records = [
  { lift: 'Bench Press', from: 80, to: 95, unit: 'كجم' },
  { lift: 'Squat', from: 100, to: 125, unit: 'كجم' },
  { lift: 'Deadlift', from: 120, to: 150, unit: 'كجم' },
  { lift: 'Pull-ups', from: 6, to: 14, unit: 'عدة' },
]

export const badges = [
  { id: 'b1', name: 'أسبوع كامل', got: true },
  { id: 'b2', name: '100 زيارة', got: true },
  { id: 'b3', name: 'بطل الفجر', got: true },
  { id: 'b4', name: 'شهر من غير غياب', got: false },
  { id: 'b5', name: 'رقم قياسي', got: true },
  { id: 'b6', name: 'كابتن الصحاب', got: false },
]

export type Exercise = { id: string; name: string; sets: number; reps: string; weight?: string; muscle: string }
export type DayPlan = { id: string; title: string; focus: string; minutes: number; exercises: Exercise[] }

export const library: Exercise[] = [
  { id: 'x1', name: 'Bench Press', sets: 4, reps: '8', weight: '85 كجم', muscle: 'صدر' },
  { id: 'x2', name: 'Incline Dumbbell Press', sets: 3, reps: '10', weight: '30 كجم', muscle: 'صدر' },
  { id: 'x3', name: 'Overhead Press', sets: 4, reps: '8', weight: '50 كجم', muscle: 'كتف' },
  { id: 'x4', name: 'Lateral Raises', sets: 3, reps: '15', weight: '10 كجم', muscle: 'كتف' },
  { id: 'x5', name: 'Cable Fly', sets: 3, reps: '12', weight: '20 كجم', muscle: 'صدر' },
  { id: 'x6', name: 'Triceps Pushdown', sets: 3, reps: '12', weight: '35 كجم', muscle: 'تراي' },
  { id: 'x7', name: 'Plank', sets: 3, reps: '60 ث', muscle: 'بطن' },
  { id: 'x8', name: 'Treadmill Incline Walk', sets: 1, reps: '15 د', muscle: 'كارديو' },
  { id: 'x9', name: 'Dips', sets: 3, reps: '10', muscle: 'تراي' },
]

export const todayPlan: DayPlan = {
  id: 'push',
  title: 'Push Day',
  focus: 'صدر · كتف · تراي',
  minutes: 70,
  exercises: ['x1', 'x2', 'x3', 'x4', 'x6', 'x8'].map(id => library.find(e => e.id === id)!),
}

export type ClassItem = { id: string; name: string; coach: string; time: string; day: number; booked: number; capacity: number; studio: string; kind: string; hue: HueName }
export const classes: ClassItem[] = [
  { id: 'c1', name: 'HIIT', coach: 'محمود رضا', time: '07:00', day: 0, booked: 18, capacity: 20, studio: 'استوديو 1', kind: 'كارديو', hue: 'orange' },
  { id: 'c2', name: 'Spinning', coach: 'حسام نبيل', time: '09:30', day: 0, booked: 20, capacity: 20, studio: 'الدراجات', kind: 'كارديو', hue: 'cyan' },
  { id: 'c3', name: 'Yoga Flow', coach: 'ياسمين فؤاد', time: '18:00', day: 0, booked: 9, capacity: 16, studio: 'استوديو 2', kind: 'مرونة', hue: 'lilac' },
  { id: 'c4', name: 'Body Pump', coach: 'محمود رضا', time: '20:00', day: 0, booked: 14, capacity: 22, studio: 'استوديو 1', kind: 'قوة', hue: 'pink' },
  { id: 'c5', name: 'Pilates', coach: 'ياسمين فؤاد', time: '08:00', day: 1, booked: 6, capacity: 14, studio: 'استوديو 2', kind: 'مرونة', hue: 'lilac' },
  { id: 'c6', name: 'CrossFit', coach: 'حسام نبيل', time: '19:00', day: 1, booked: 12, capacity: 15, studio: 'الفانكشنال', kind: 'قوة', hue: 'pink' },
  { id: 'c7', name: 'Boxing', coach: 'عمرو جمال', time: '21:00', day: 1, booked: 10, capacity: 12, studio: 'استوديو 1', kind: 'كارديو', hue: 'orange' },
  { id: 'c8', name: 'Mobility', coach: 'ياسمين فؤاد', time: '10:00', day: 2, booked: 3, capacity: 16, studio: 'استوديو 2', kind: 'مرونة', hue: 'lilac' },
]

export const plans = [
  { id: 'm1', name: 'شهر', months: 1, price: 1800 },
  { id: 'm3', name: '3 شهور', months: 3, price: 4800, tag: 'الأكثر طلبًا' },
  { id: 'm6', name: '6 شهور', months: 6, price: 8500 },
  { id: 'm12', name: 'سنة', months: 12, price: 15000, tag: 'وفّر 30%' },
]

// Thursday occupancy forecast 11:00 → 18:00
export const forecast = [{ h: 11, v: 38 }, { h: 12, v: 31 }, { h: 13, v: 24 }, { h: 14, v: 19 }, { h: 15, v: 27 }, { h: 16, v: 44 }, { h: 17, v: 63 }, { h: 18, v: 81 }]
