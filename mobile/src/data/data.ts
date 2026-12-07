// Sample data for the member app prototype. Everything here is illustrative.
// Text shown to the member is a Loc ({ ar, en }); render it with useLang().tx(...).
import type { Loc } from '@/i18n'
import type { HueName } from '@/ui/theme'

export const ME = {
  id: 'me',
  name: { ar: 'أحمد سامي', en: 'Ahmed Samy' } as Loc,
  first: { ar: 'أحمد', en: 'Ahmed' } as Loc,
  code: 'GX-10421',
  level: 7,
  points: 2340,
  nextLevelAt: 3000,
  streak: 12,
  memberSince: '2025-03-14',
  coach: { ar: 'كابتن محمود رضا', en: 'Coach Mahmoud Reda' } as Loc,
  branch: { ar: 'التجمع الخامس', en: 'Fifth Settlement' } as Loc,
  plan: { ar: '3 شهور', en: '3 months' } as Loc,
  endDate: '2027-01-01',
  goal: { ar: 'نزول دهون وبناء عضل', en: 'Lose fat, build muscle' } as Loc,
}

export const inbody = [
  { date: '2026-06-20', label: { ar: 'يونيو', en: 'Jun' }, weight: 89.6, fat: 25.4, muscle: 34.2 },
  { date: '2026-07-22', label: { ar: 'يوليو', en: 'Jul' }, weight: 87.9, fat: 24.1, muscle: 34.8 },
  { date: '2026-08-24', label: { ar: 'أغسطس', en: 'Aug' }, weight: 86.1, fat: 22.9, muscle: 35.3 },
  { date: '2026-09-21', label: { ar: 'سبتمبر', en: 'Sep' }, weight: 84.8, fat: 21.6, muscle: 35.9 },
  { date: '2026-10-20', label: { ar: 'أكتوبر', en: 'Oct' }, weight: 83.5, fat: 20.6, muscle: 36.6 },
  { date: '2026-11-20', label: { ar: 'نوفمبر', en: 'Nov' }, weight: 82.4, fat: 19.8, muscle: 37.1 },
] satisfies { date: string; label: Loc; weight: number; fat: number; muscle: number }[]

/** Share of the planned workout finished each day this week (Sat → Fri). null = rest day / not yet */
export const weekCompletion: (number | null)[] = [100, 85, null, 100, 70, 62, null]
export const weekLabels: Loc[] = [
  { ar: 'س', en: 'Sa' }, { ar: 'ح', en: 'Su' }, { ar: 'ن', en: 'Mo' }, { ar: 'ث', en: 'Tu' }, { ar: 'ر', en: 'We' }, { ar: 'خ', en: 'Th' }, { ar: 'ج', en: 'Fr' },
]

/** Units, so screens can say "85 kg" / "85 كجم". */
export const units = {
  kg: { ar: 'كجم', en: 'kg' } as Loc,
  reps: { ar: 'عدة', en: 'reps' } as Loc,
  sec: { ar: 'ث', en: 's' } as Loc,
  min: { ar: 'د', en: 'min' } as Loc,
}

export const records = [
  { lift: 'Bench Press', from: 80, to: 95, unit: units.kg },
  { lift: 'Squat', from: 100, to: 125, unit: units.kg },
  { lift: 'Deadlift', from: 120, to: 150, unit: units.kg },
  { lift: 'Pull-ups', from: 6, to: 14, unit: units.reps },
]

export const badges: { id: string; name: Loc; got: boolean }[] = [
  { id: 'b1', name: { ar: 'أسبوع كامل', en: 'Full week' }, got: true },
  { id: 'b2', name: { ar: '100 زيارة', en: '100 visits' }, got: true },
  { id: 'b3', name: { ar: 'بطل الفجر', en: 'Dawn hero' }, got: true },
  { id: 'b4', name: { ar: 'شهر من غير غياب', en: 'Perfect month' }, got: false },
  { id: 'b5', name: { ar: 'رقم قياسي', en: 'New record' }, got: true },
  { id: 'b6', name: { ar: 'كابتن الصحاب', en: 'Squad captain' }, got: false },
]

const muscle = {
  chest: { ar: 'صدر', en: 'Chest' },
  shoulders: { ar: 'كتف', en: 'Shoulders' },
  triceps: { ar: 'تراي', en: 'Triceps' },
  abs: { ar: 'بطن', en: 'Abs' },
  cardio: { ar: 'كارديو', en: 'Cardio' },
} satisfies Record<string, Loc>

/** Exercise names stay in English (that is how they are said in the gym). */
export type Exercise = { id: string; name: string; sets: number; reps: string; weight?: number; unit?: 'sec' | 'min'; muscle: Loc }
export type DayPlan = { id: string; title: string; focus: Loc; minutes: number; exercises: Exercise[] }

export const library: Exercise[] = [
  { id: 'x1', name: 'Bench Press', sets: 4, reps: '8', weight: 85, muscle: muscle.chest },
  { id: 'x2', name: 'Incline Dumbbell Press', sets: 3, reps: '10', weight: 30, muscle: muscle.chest },
  { id: 'x3', name: 'Overhead Press', sets: 4, reps: '8', weight: 50, muscle: muscle.shoulders },
  { id: 'x4', name: 'Lateral Raises', sets: 3, reps: '15', weight: 10, muscle: muscle.shoulders },
  { id: 'x5', name: 'Cable Fly', sets: 3, reps: '12', weight: 20, muscle: muscle.chest },
  { id: 'x6', name: 'Triceps Pushdown', sets: 3, reps: '12', weight: 35, muscle: muscle.triceps },
  { id: 'x7', name: 'Plank', sets: 3, reps: '60', unit: 'sec', muscle: muscle.abs },
  { id: 'x8', name: 'Treadmill Incline Walk', sets: 1, reps: '15', unit: 'min', muscle: muscle.cardio },
  { id: 'x9', name: 'Dips', sets: 3, reps: '10', muscle: muscle.triceps },
]

export const todayPlan: DayPlan = {
  id: 'push',
  title: 'Push Day',
  focus: { ar: 'صدر · كتف · تراي', en: 'Chest · Shoulders · Triceps' },
  minutes: 70,
  exercises: ['x1', 'x2', 'x3', 'x4', 'x6', 'x8'].map(id => library.find(e => e.id === id)!),
}

const coach = {
  mahmoud: { ar: 'محمود رضا', en: 'Mahmoud Reda' },
  hossam: { ar: 'حسام نبيل', en: 'Hossam Nabil' },
  yasmin: { ar: 'ياسمين فؤاد', en: 'Yasmin Fouad' },
  amr: { ar: 'عمرو جمال', en: 'Amr Gamal' },
} satisfies Record<string, Loc>
const studio = {
  s1: { ar: 'استوديو 1', en: 'Studio 1' },
  s2: { ar: 'استوديو 2', en: 'Studio 2' },
  bikes: { ar: 'الدراجات', en: 'Bike room' },
  functional: { ar: 'الفانكشنال', en: 'Functional zone' },
} satisfies Record<string, Loc>
export const classKinds = {
  cardio: { ar: 'كارديو', en: 'Cardio' },
  flex: { ar: 'مرونة', en: 'Mobility' },
  strength: { ar: 'قوة', en: 'Strength' },
} satisfies Record<string, Loc>

export type ClassKind = keyof typeof classKinds
export type ClassItem = { id: string; name: string; coach: Loc; time: string; day: number; booked: number; capacity: number; studio: Loc; kind: ClassKind; hue: HueName }
export const classes: ClassItem[] = [
  { id: 'c1', name: 'HIIT', coach: coach.mahmoud, time: '07:00', day: 0, booked: 18, capacity: 20, studio: studio.s1, kind: 'cardio', hue: 'orange' },
  { id: 'c2', name: 'Spinning', coach: coach.hossam, time: '09:30', day: 0, booked: 20, capacity: 20, studio: studio.bikes, kind: 'cardio', hue: 'cyan' },
  { id: 'c3', name: 'Yoga Flow', coach: coach.yasmin, time: '18:00', day: 0, booked: 9, capacity: 16, studio: studio.s2, kind: 'flex', hue: 'lilac' },
  { id: 'c4', name: 'Body Pump', coach: coach.mahmoud, time: '20:00', day: 0, booked: 14, capacity: 22, studio: studio.s1, kind: 'strength', hue: 'pink' },
  { id: 'c5', name: 'Pilates', coach: coach.yasmin, time: '08:00', day: 1, booked: 6, capacity: 14, studio: studio.s2, kind: 'flex', hue: 'lilac' },
  { id: 'c6', name: 'CrossFit', coach: coach.hossam, time: '19:00', day: 1, booked: 12, capacity: 15, studio: studio.functional, kind: 'strength', hue: 'pink' },
  { id: 'c7', name: 'Boxing', coach: coach.amr, time: '21:00', day: 1, booked: 10, capacity: 12, studio: studio.s1, kind: 'cardio', hue: 'orange' },
  { id: 'c8', name: 'Mobility', coach: coach.yasmin, time: '10:00', day: 2, booked: 3, capacity: 16, studio: studio.s2, kind: 'flex', hue: 'lilac' },
]

export const plans: { id: string; name: Loc; months: number; price: number; tag?: Loc }[] = [
  { id: 'm1', name: { ar: 'شهر', en: '1 month' }, months: 1, price: 1800 },
  { id: 'm3', name: { ar: '3 شهور', en: '3 months' }, months: 3, price: 4800, tag: { ar: 'الأكثر طلبًا', en: 'Most popular' } },
  { id: 'm6', name: { ar: '6 شهور', en: '6 months' }, months: 6, price: 8500 },
  { id: 'm12', name: { ar: 'سنة', en: '1 year' }, months: 12, price: 15000, tag: { ar: 'وفّر 30%', en: 'Save 30%' } },
]

// Thursday occupancy forecast 11:00 → 18:00
export const forecast = [{ h: 11, v: 38 }, { h: 12, v: 31 }, { h: 13, v: 24 }, { h: 14, v: 19 }, { h: 15, v: 27 }, { h: 16, v: 44 }, { h: 17, v: 63 }, { h: 18, v: 81 }]
