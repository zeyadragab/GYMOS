import { useSyncExternalStore } from 'react'
import type { GradName } from './tokens'

/**
 * Tiny shared store for competitions, so the staff screen (create / review) and the member app
 * (join / submit / rank) see the same data in this prototype. Persisted to localStorage when allowed.
 * In production this is Supabase tables + Realtime.
 */

export type RuleKey = 'visit' | 'longStay' | 'fastFinish' | 'checklist' | 'video'
export const ruleMeta: Record<RuleKey, { label: string; hint: string }> = {
  visit: { label: 'زيارة الجيم', hint: 'كل يوم تسجل فيه دخول' },
  longStay: { label: 'تمرين طويل', hint: 'قعدت 90 دقيقة أو أكتر' },
  fastFinish: { label: 'خلصت في وقتك', hint: 'خلصت خطة اليوم قبل الوقت المحدد' },
  checklist: { label: 'خطة اليوم كاملة', hint: 'علّمت كل التمارين في التشيك ليست' },
  video: { label: 'فيديو التحدي', hint: 'يتراجع من الكوتش قبل ما النقط تتحسب' },
}

export type Competition = {
  id: string
  title: string
  tagline: string
  startsOn: string
  endsOn: string
  prize: string
  createdBy: string
  rules: Partial<Record<RuleKey, number>>
  videoTask?: string
  /** Theme gradient name for the poster. */
  hue: GradName
  participants: { id: string; name: string; points: number }[]
}

export type Submission = {
  id: string
  compId: string
  memberId: string
  memberName: string
  note: string
  status: 'pending' | 'approved' | 'rejected'
  points: number
  at: string
  videoUrl?: string
  reviewer?: string
}

export type PointEntry = { compId: string; label: string; pts: number; at: string }

type State = {
  comps: Competition[]
  joined: string[]
  subs: Submission[]
  log: PointEntry[]
}

const names = ['يوسف مجدي', 'نورهان عادل', 'عمر الشريف', 'هالة مصطفى', 'كريم عبد الرحمن', 'سلمى طارق', 'منة الله حسن', 'مروان خالد', 'ملك أسامة', 'آدم فتحي', 'فرح السيد', 'شريف وائل', 'رنا إبراهيم', 'زياد حمدي']
const people = (seed: number, top: number) =>
  names.map((n, i) => ({ id: `p${i}`, name: n, points: Math.max(40, Math.round(top - i * (top / 16) - ((i * seed) % 37))) }))

const initial: State = {
  comps: [
    {
      id: 'dec-iron',
      title: 'تحدي ديسمبر الحديد',
      tagline: '30 يوم التزام. كل زيارة وكل تمرينة كاملة بنقط.',
      startsOn: '2026-12-01',
      endsOn: '2026-12-31',
      prize: 'شهر مجاني + تيشيرت الجيم للتلاتة الأوائل',
      createdBy: 'الأونر',
      rules: { visit: 10, longStay: 15, fastFinish: 10, checklist: 20, video: 50 },
      videoTask: 'أكبر عدد Push-ups في دقيقة واحدة',
      hue: 'ember',
      participants: people(7, 520),
    },
    {
      id: 'plank-week',
      title: 'أسبوع البلانك',
      tagline: 'صوّر أطول بلانك ليك، والكوتش يراجع.',
      startsOn: '2026-12-06',
      endsOn: '2026-12-13',
      prize: 'باكدج 4 سيشن PT',
      createdBy: 'دينا · السيلز',
      rules: { video: 80, visit: 5 },
      videoTask: 'أطول بلانك بالفورم الصح',
      hue: 'cool',
      participants: people(3, 260).slice(0, 9),
    },
    {
      id: 'nov-cardio',
      title: 'شهر الكارديو',
      tagline: 'خلص في نوفمبر.',
      startsOn: '2026-11-01',
      endsOn: '2026-11-30',
      prize: 'سماعة رياضية',
      createdBy: 'الأونر',
      rules: { visit: 10, longStay: 15 },
      hue: 'teal',
      participants: people(5, 610),
    },
  ],
  joined: ['dec-iron', 'nov-cardio'],
  subs: [
    { id: 's1', compId: 'dec-iron', memberId: 'p3', memberName: 'هالة مصطفى', note: '42 Push-up', status: 'pending', points: 50, at: '2026-12-04T09:12:00' },
    { id: 's2', compId: 'dec-iron', memberId: 'p0', memberName: 'يوسف مجدي', note: '51 Push-up', status: 'pending', points: 50, at: '2026-12-04T08:40:00' },
    { id: 's3', compId: 'dec-iron', memberId: 'me', memberName: 'أحمد سامي', note: '38 Push-up', status: 'approved', points: 50, at: '2026-12-02T19:05:00', reviewer: 'كابتن محمود' },
  ],
  log: [
    { compId: 'dec-iron', label: 'زيارة الجيم', pts: 10, at: '2026-12-01' },
    { compId: 'dec-iron', label: 'خطة اليوم كاملة', pts: 20, at: '2026-12-01' },
    { compId: 'dec-iron', label: 'زيارة الجيم', pts: 10, at: '2026-12-02' },
    { compId: 'dec-iron', label: 'فيديو التحدي', pts: 50, at: '2026-12-02' },
    { compId: 'dec-iron', label: 'تمرين طويل', pts: 15, at: '2026-12-02' },
    { compId: 'dec-iron', label: 'زيارة الجيم', pts: 10, at: '2026-12-03' },
    { compId: 'dec-iron', label: 'خلصت في وقتك', pts: 10, at: '2026-12-03' },
    { compId: 'dec-iron', label: 'خطة اليوم كاملة', pts: 20, at: '2026-12-03' },
    { compId: 'dec-iron', label: 'زيارة الجيم', pts: 10, at: '2026-12-04' },
    { compId: 'nov-cardio', label: 'مجموع الشهر', pts: 455, at: '2026-11-30' },
  ],
}

const KEY = 'gymos-comp-v2' // v2: hue is a theme gradient name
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
  addPoints(id: string, label: string, pts: number) {
    if (!state.joined.includes(id)) return
    set({ log: [...state.log, { compId: id, label, pts, at: today() }] })
  },
  submitVideo(compId: string, note: string, videoUrl?: string) {
    const c = state.comps.find(x => x.id === compId)
    const s: Submission = { id: `s${Date.now()}`, compId, memberId: 'me', memberName: 'أحمد سامي', note, status: 'pending', points: c?.rules.video ?? 0, at: new Date().toISOString(), videoUrl }
    set({ subs: [s, ...state.subs] })
  },
  review(subId: string, ok: boolean, reviewer: string) {
    const s = state.subs.find(x => x.id === subId)
    if (!s) return
    const subs = state.subs.map(x => (x.id === subId ? { ...x, status: ok ? ('approved' as const) : ('rejected' as const), reviewer } : x))
    if (ok && s.memberId === 'me') {
      set({ subs, log: [...state.log, { compId: s.compId, label: 'فيديو التحدي', pts: s.points, at: today() }] })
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
  if (s.joined.includes(c.id)) rows.push({ id: 'me', name: 'أحمد سامي', points: myPoints(s, c.id) })
  return rows.sort((a, b) => b.points - a.points).map((r, i) => ({ ...r, rank: i + 1 }))
}

export function compStatus(c: Competition, now = '2026-12-04'): 'live' | 'soon' | 'ended' {
  if (now < c.startsOn) return 'soon'
  if (now > c.endsOn) return 'ended'
  return 'live'
}

export const daysBetween = (a: string, b: string) => Math.round((new Date(b + 'T00:00:00').getTime() - new Date(a + 'T00:00:00').getTime()) / 86400000)
