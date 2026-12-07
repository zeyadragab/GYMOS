// Sample data for the MVP prototype. All names, prices and numbers are illustrative only.

export type SubStatus = 'active' | 'expiring' | 'expired' | 'frozen'
export type Member = {
  id: string
  code: string
  name: string
  phone: string
  gender: 'm' | 'f'
  plan: string
  branch: string
  startDate: string
  endDate: string
  status: SubStatus
  dueAmount: number
  coach?: string
  visits30: number
  lastVisit: string
  birthdayToday?: boolean
  level: number
  points: number
  churnRisk: number // 0..100
  lastInbody?: { date: string; weight: number; fat: number; muscle: number }
}

export const TODAY = '2026-12-04'

export const branches = [
  { id: 'tgm', name: 'التجمع الخامس', capacity: 180 },
  { id: 'zyd', name: 'الشيخ زايد', capacity: 150 },
  { id: 'mad', name: 'المعادي', capacity: 120 },
]

export const plans = [
  { id: 'm1', name: 'شهر', months: 1, price: 1800 },
  { id: 'm3', name: '3 شهور', months: 3, price: 4800, tag: 'الأكثر طلبًا' },
  { id: 'm6', name: '6 شهور', months: 6, price: 8500 },
  { id: 'm12', name: 'سنة', months: 12, price: 15000, tag: 'أوفر' },
]

export const members: Member[] = [
  { id: '1', code: 'GX-10421', name: 'أحمد سامي', phone: '010 2345 6789', gender: 'm', plan: '3 شهور', branch: 'التجمع الخامس', startDate: '2026-10-01', endDate: '2027-01-01', status: 'active', dueAmount: 0, coach: 'كابتن محمود رضا', visits30: 18, lastVisit: '2026-12-03', level: 7, points: 2340, churnRisk: 12, lastInbody: { date: '2026-11-20', weight: 82.4, fat: 19.8, muscle: 37.1 } },
  { id: '2', code: 'GX-10388', name: 'منة الله حسن', phone: '011 8765 4321', gender: 'f', plan: 'شهر', branch: 'التجمع الخامس', startDate: '2026-11-08', endDate: '2026-12-08', status: 'expiring', dueAmount: 0, coach: 'كابتن ياسمين فؤاد', visits30: 11, lastVisit: '2026-12-02', birthdayToday: true, level: 4, points: 980, churnRisk: 48, lastInbody: { date: '2026-11-10', weight: 64.0, fat: 27.5, muscle: 25.2 } },
  { id: '3', code: 'GX-10102', name: 'كريم عبد الرحمن', phone: '012 1122 3344', gender: 'm', plan: '6 شهور', branch: 'الشيخ زايد', startDate: '2026-06-15', endDate: '2026-11-30', status: 'expired', dueAmount: 1800, visits30: 2, lastVisit: '2026-11-12', level: 5, points: 1510, churnRisk: 86 },
  { id: '4', code: 'GX-10560', name: 'سلمى طارق', phone: '015 5566 7788', gender: 'f', plan: 'سنة', branch: 'المعادي', startDate: '2026-03-01', endDate: '2027-03-01', status: 'frozen', dueAmount: 0, coach: 'كابتن ياسمين فؤاد', visits30: 0, lastVisit: '2026-11-01', level: 9, points: 4120, churnRisk: 35 },
  { id: '5', code: 'GX-10611', name: 'يوسف مجدي', phone: '010 9988 7766', gender: 'm', plan: '3 شهور', branch: 'التجمع الخامس', startDate: '2026-09-10', endDate: '2026-12-10', status: 'expiring', dueAmount: 2400, coach: 'كابتن محمود رضا', visits30: 5, lastVisit: '2026-11-25', level: 3, points: 610, churnRisk: 74 },
  { id: '6', code: 'GX-10633', name: 'نورهان عادل', phone: '011 4433 2211', gender: 'f', plan: 'شهر', branch: 'الشيخ زايد', startDate: '2026-11-20', endDate: '2026-12-20', status: 'active', dueAmount: 0, visits30: 9, lastVisit: '2026-12-04', level: 2, points: 320, churnRisk: 22 },
  { id: '7', code: 'GX-10208', name: 'عمر الشريف', phone: '012 6677 8899', gender: 'm', plan: '6 شهور', branch: 'المعادي', startDate: '2026-07-01', endDate: '2027-01-01', status: 'active', dueAmount: 0, coach: 'كابتن حسام نبيل', visits30: 4, lastVisit: '2026-11-21', level: 6, points: 1890, churnRisk: 67 },
  { id: '8', code: 'GX-10655', name: 'هالة مصطفى', phone: '010 3355 7799', gender: 'f', plan: '3 شهور', branch: 'التجمع الخامس', startDate: '2026-09-05', endDate: '2026-12-05', status: 'expiring', dueAmount: 0, visits30: 14, lastVisit: '2026-12-03', level: 5, points: 1440, churnRisk: 31 },
]

export type ClassSession = { id: string; name: string; coach: string; time: string; day: string; booked: number; capacity: number; studio: string }
export const classes: ClassSession[] = [
  { id: 'c1', name: 'HIIT', coach: 'كابتن محمود رضا', time: '07:00', day: 'النهارده', booked: 18, capacity: 20, studio: 'استوديو 1' },
  { id: 'c2', name: 'Spinning', coach: 'كابتن حسام نبيل', time: '09:30', day: 'النهارده', booked: 20, capacity: 20, studio: 'استوديو الدراجات' },
  { id: 'c3', name: 'Yoga', coach: 'كابتن ياسمين فؤاد', time: '18:00', day: 'النهارده', booked: 9, capacity: 16, studio: 'استوديو 2' },
  { id: 'c4', name: 'Body Pump', coach: 'كابتن محمود رضا', time: '20:00', day: 'النهارده', booked: 14, capacity: 22, studio: 'استوديو 1' },
  { id: 'c5', name: 'Pilates Mat', coach: 'كابتن ياسمين فؤاد', time: '08:00', day: 'بكرة', booked: 6, capacity: 14, studio: 'استوديو 2' },
  { id: 'c6', name: 'CrossFit', coach: 'كابتن حسام نبيل', time: '19:00', day: 'بكرة', booked: 12, capacity: 15, studio: 'منطقة الفانكشنال' },
]

// Typical occupancy % by hour for each weekday (Sat..Fri), 6:00 → 23:00
const base = [12, 28, 42, 35, 22, 18, 15, 14, 16, 22, 38, 62, 81, 88, 74, 52, 33, 18]
export const hours = Array.from({ length: base.length }, (_, i) => 6 + i)
export const weekdays = ['السبت', 'الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة']
const dayFactor = [1.0, 1.05, 1.08, 1.02, 0.97, 0.82, 0.55]
export const heatmap: number[][] = weekdays.map((_, d) =>
  base.map((v, h) => Math.min(98, Math.round(v * dayFactor[d] + ((d * 7 + h * 3) % 9) - 4))),
)

// Daily revenue (EGP) for the last 30 days, all branches
export const revenue30: number[] = Array.from({ length: 30 }, (_, i) => {
  const wave = Math.sin(i / 2.2) * 9000
  const trend = i * 420
  const weekend = i % 7 === 6 ? -14000 : 0
  return Math.round(48000 + wave + trend + weekend + ((i * 37) % 11) * 900)
})

export type LeadStage = 'new' | 'visit' | 'trial' | 'won'
export type Lead = { id: string; name: string; phone: string; source: string; stage: LeadStage; owner: string; note: string; days: number }
export const leads: Lead[] = [
  { id: 'l1', name: 'مروان خالد', phone: '010 1111 2222', source: 'دعوة من عضو', stage: 'new', owner: 'دينا', note: 'دعاه أحمد سامي', days: 0 },
  { id: 'l2', name: 'رنا إبراهيم', phone: '011 2222 3333', source: 'إنستجرام', stage: 'new', owner: 'دينا', note: 'سألت على Pilates', days: 1 },
  { id: 'l3', name: 'شريف وائل', phone: '012 3333 4444', source: 'Walk-in', stage: 'visit', owner: 'مصطفى', note: 'عايز باقة 6 شهور', days: 2 },
  { id: 'l4', name: 'ملك أسامة', phone: '015 4444 5555', source: 'دعوة من عضو', stage: 'trial', owner: 'دينا', note: 'يوم تجربة السبت', days: 3 },
  { id: 'l5', name: 'آدم فتحي', phone: '010 5555 6666', source: 'فيسبوك', stage: 'trial', owner: 'مصطفى', note: 'محتاج تقسيط', days: 4 },
  { id: 'l6', name: 'فرح السيد', phone: '011 6666 7777', source: 'إحالة كوتش', stage: 'won', owner: 'مصطفى', note: 'اشتركت 3 شهور', days: 1 },
]

export const branchStats = [
  { name: 'التجمع الخامس', revenue: 812000, active: 1240, renewal: 71, occupancy: 64, atRisk: 58 },
  { name: 'الشيخ زايد', revenue: 604000, active: 930, renewal: 66, occupancy: 51, atRisk: 61 },
  { name: 'المعادي', revenue: 418000, active: 705, renewal: 59, occupancy: 47, atRisk: 74 },
]

export const checkinsToday = [
  { name: 'نورهان عادل', time: '10:42', ok: true },
  { name: 'هالة مصطفى', time: '10:38', ok: true },
  { name: 'ضيف: مروان خالد', time: '10:31', ok: true },
  { name: 'كريم عبد الرحمن', time: '10:20', ok: false },
  { name: 'أحمد سامي', time: '10:05', ok: true },
]
