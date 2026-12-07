import { useSyncExternalStore } from 'react'
import type { Loc } from '@/i18n'
import type { GradName } from '@/ui/theme'

/**
 * Tiny shared store for competitions, so the staff screen (create / review) and the member app
 * (join / submit / rank) see the same data in this prototype. Persisted to localStorage when allowed.
 * In production this is Supabase tables + Realtime.
 */

export type RuleKey = 'visit' | 'longStay' | 'fastFinish' | 'checklist' | 'video'
export const ruleMeta: Record<RuleKey, { label: Loc; hint: Loc }> = {
  visit: { label: { ar: 'زيارة الجيم', en: 'Gym visit' }, hint: { ar: 'كل يوم تسجل فيه دخول', en: 'Every day you check in' } },
  longStay: { label: { ar: 'تمرين طويل', en: 'Long session' }, hint: { ar: 'قعدت 90 دقيقة أو أكتر', en: 'You stayed 90 minutes or more' } },
  fastFinish: { label: { ar: 'خلصت في وقتك', en: 'On-time finish' }, hint: { ar: 'خلصت خطة اليوم قبل الوقت المحدد', en: 'You finished today\'s plan within the set time' } },
  checklist: { label: { ar: 'خطة اليوم كاملة', en: 'Full plan done' }, hint: { ar: 'علّمت كل التمارين في التشيك ليست', en: 'You ticked every exercise on the checklist' } },
  video: { label: { ar: 'فيديو التحدي', en: 'Challenge video' }, hint: { ar: 'يتراجع من الكوتش قبل ما النقط تتحسب', en: 'A coach reviews it before points count' } },
}
/** Point log entries are a rule, or the closing monthly total. */
export const logLabel = (k: RuleKey | 'monthTotal'): Loc => (k === 'monthTotal' ? { ar: 'مجموع الشهر', en: 'Month total' } : ruleMeta[k].label)

export type Competition = {
  id: string
  title: Loc
  tagline: Loc
  startsOn: string
  endsOn: string
  prize: Loc
  createdBy: Loc
  rules: Partial<Record<RuleKey, number>>
  videoTask?: Loc
  /** Theme gradient name for the poster. */
  hue: GradName
  participants: { id: string; name: Loc; points: number }[]
}

export type Submission = {
  id: string
  compId: string
  memberId: string
  memberName: Loc
  note: string
  status: 'pending' | 'approved' | 'rejected'
  points: number
  at: string
  videoUrl?: string
  reviewer?: Loc
}

export type PointEntry = { compId: string; rule: RuleKey | 'monthTotal'; pts: number; at: string }

type State = {
  comps: Competition[]
  joined: string[]
  subs: Submission[]
  log: PointEntry[]
}

const ME_NAME: Loc = { ar: 'أحمد سامي', en: 'Ahmed Samy' }
const names: Loc[] = [
  ['يوسف مجدي', 'Youssef Magdy'], ['نورهان عادل', 'Nourhan Adel'], ['عمر الشريف', 'Omar El-Sherif'], ['هالة مصطفى', 'Hala Mostafa'],
  ['كريم عبد الرحمن', 'Karim Abdelrahman'], ['سلمى طارق', 'Salma Tarek'], ['منة الله حسن', 'Menna Hassan'], ['مروان خالد', 'Marwan Khaled'],
  ['ملك أسامة', 'Malak Osama'], ['آدم فتحي', 'Adam Fathy'], ['فرح السيد', 'Farah El-Sayed'], ['شريف وائل', 'Sherif Wael'], ['رنا إبراهيم', 'Rana Ibrahim'], ['زياد حمدي', 'Ziad Hamdy'],
].map(([ar, en]) => ({ ar, en }))
const OWNER: Loc = { ar: 'الأونر', en: 'Gym owner' }
const people = (seed: number, top: number) =>
  names.map((n, i) => ({ id: `p${i}`, name: n, points: Math.max(40, Math.round(top - i * (top / 16) - ((i * seed) % 37))) }))

const initial: State = {
  comps: [
    {
      id: 'dec-iron',
      title: { ar: 'تحدي ديسمبر الحديد', en: 'December Iron Challenge' },
      tagline: { ar: '30 يوم التزام. كل زيارة وكل تمرينة كاملة بنقط.', en: '30 days of showing up. Every visit and every full workout earns points.' },
      startsOn: '2026-12-01',
      endsOn: '2026-12-31',
      prize: { ar: 'شهر مجاني + تيشيرت الجيم للتلاتة الأوائل', en: 'A free month + gym T-shirt for the top 3' },
      createdBy: OWNER,
      rules: { visit: 10, longStay: 15, fastFinish: 10, checklist: 20, video: 50 },
      videoTask: { ar: 'أكبر عدد Push-ups في دقيقة واحدة', en: 'Most push-ups in one minute' },
      hue: 'ember',
      participants: people(7, 520),
    },
    {
      id: 'plank-week',
      title: { ar: 'أسبوع البلانك', en: 'Plank Week' },
      tagline: { ar: 'صوّر أطول بلانك ليك، والكوتش يراجع.', en: 'Film your longest plank and a coach reviews it.' },
      startsOn: '2026-12-06',
      endsOn: '2026-12-13',
      prize: { ar: 'باكدج 4 سيشن PT', en: 'A 4-session PT package' },
      createdBy: { ar: 'دينا · السيلز', en: 'Dina · Sales' },
      rules: { video: 80, visit: 5 },
      videoTask: { ar: 'أطول بلانك بالفورم الصح', en: 'Longest plank with good form' },
      hue: 'cool',
      participants: people(3, 260).slice(0, 9),
    },
    {
      id: 'nov-cardio',
      title: { ar: 'شهر الكارديو', en: 'Cardio Month' },
      tagline: { ar: 'خلص في نوفمبر.', en: 'Ended in November.' },
      startsOn: '2026-11-01',
      endsOn: '2026-11-30',
      prize: { ar: 'سماعة رياضية', en: 'Sports headphones' },
      createdBy: OWNER,
      rules: { visit: 10, longStay: 15 },
      hue: 'teal',
      participants: people(5, 610),
    },
  ],
  joined: ['dec-iron', 'nov-cardio'],
  subs: [
    { id: 's1', compId: 'dec-iron', memberId: 'p3', memberName: names[3], note: '42 Push-up', status: 'pending', points: 50, at: '2026-12-04T09:12:00' },
    { id: 's2', compId: 'dec-iron', memberId: 'p0', memberName: names[0], note: '51 Push-up', status: 'pending', points: 50, at: '2026-12-04T08:40:00' },
    { id: 's3', compId: 'dec-iron', memberId: 'me', memberName: ME_NAME, note: '38 Push-up', status: 'approved', points: 50, at: '2026-12-02T19:05:00', reviewer: { ar: 'كابتن محمود', en: 'Coach Mahmoud' } },
  ],
  log: [
    { compId: 'dec-iron', rule: 'visit', pts: 10, at: '2026-12-01' },
    { compId: 'dec-iron', rule: 'checklist', pts: 20, at: '2026-12-01' },
    { compId: 'dec-iron', rule: 'visit', pts: 10, at: '2026-12-02' },
    { compId: 'dec-iron', rule: 'video', pts: 50, at: '2026-12-02' },
    { compId: 'dec-iron', rule: 'longStay', pts: 15, at: '2026-12-02' },
    { compId: 'dec-iron', rule: 'visit', pts: 10, at: '2026-12-03' },
    { compId: 'dec-iron', rule: 'fastFinish', pts: 10, at: '2026-12-03' },
    { compId: 'dec-iron', rule: 'checklist', pts: 20, at: '2026-12-03' },
    { compId: 'dec-iron', rule: 'visit', pts: 10, at: '2026-12-04' },
    { compId: 'nov-cardio', rule: 'monthTotal', pts: 455, at: '2026-11-30' },
  ],
}

const KEY = 'gymos-comp-v3' // v3: text is bilingual ({ ar, en }); log entries store the rule key
let state: State = load()
const listeners = new Set<() => void>()

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw) as State
  } catch { /* storage blocked */ }
  return initial
}
function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...state, subs: state.subs.map(s => ({ ...s, videoUrl: undefined })) }))
  } catch { /* storage blocked */ }
}
function set(next: Partial<State>) {
  state = { ...state, ...next }
  save()
  listeners.forEach(l => l())
}
const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function useComp<T>(pick: (s: State) => T): T {
  return pick(useSyncExternalStore(subscribe, () => state))
}

const today = () => new Date().toISOString().slice(0, 10)

export const comp = {
  join(id: string) {
    if (!state.joined.includes(id)) set({ joined: [...state.joined, id] })
  },
  addPoints(id: string, rule: RuleKey, pts: number) {
    if (!state.joined.includes(id)) return
    set({ log: [...state.log, { compId: id, rule, pts, at: today() }] })
  },
  submitVideo(compId: string, note: string, videoUrl?: string) {
    const c = state.comps.find(x => x.id === compId)
    const s: Submission = { id: `s${Date.now()}`, compId, memberId: 'me', memberName: ME_NAME, note, status: 'pending', points: c?.rules.video ?? 0, at: new Date().toISOString(), videoUrl }
    set({ subs: [s, ...state.subs] })
  },
  review(subId: string, ok: boolean, reviewer: Loc) {
    const s = state.subs.find(x => x.id === subId)
    if (!s) return
    const subs = state.subs.map(x => (x.id === subId ? { ...x, status: ok ? ('approved' as const) : ('rejected' as const), reviewer } : x))
    if (ok && s.memberId === 'me') {
      set({ subs, log: [...state.log, { compId: s.compId, rule: 'video', pts: s.points, at: today() }] })
    } else if (ok) {
      set({ subs, comps: state.comps.map(c => (c.id === s.compId ? { ...c, participants: c.participants.map(p => (p.id === s.memberId ? { ...p, points: p.points + s.points } : p)) } : c)) })
    } else set({ subs })
  },
  create(c: Omit<Competition, 'id' | 'participants'>) {
    set({ comps: [{ ...c, id: `c${Date.now()}`, participants: [] }, ...state.comps] })
  },
  reset() {
    set(initial)
  },
}

export function myPoints(s: State, compId: string) {
  return s.log.filter(l => l.compId === compId).reduce((a, b) => a + b.pts, 0)
}

export function leaderboard(s: State, c: Competition) {
  const rows = [...c.participants]
  if (s.joined.includes(c.id)) rows.push({ id: 'me', name: ME_NAME, points: myPoints(s, c.id) })
  return rows.sort((a, b) => b.points - a.points).map((r, i) => ({ ...r, rank: i + 1 }))
}

export function compStatus(c: Competition, now = '2026-12-04'): 'live' | 'soon' | 'ended' {
  if (now < c.startsOn) return 'soon'
  if (now > c.endsOn) return 'ended'
  return 'live'
}

export const daysBetween = (a: string, b: string) => Math.round((new Date(b + 'T00:00:00').getTime() - new Date(a + 'T00:00:00').getTime()) / 86400000)
