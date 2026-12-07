/**
 * Shared shapes for activity data read from Apple Health (HealthKit) or Android Health Connect.
 * The watch writes to the phone's health store; the app only reads from that store, with the member's permission.
 */

export type HealthSource = 'healthkit' | 'healthconnect'

/** Totals for one calendar day (device-local). Missing numbers are 0 / undefined, never guessed. */
export type DayActivity = {
  /** YYYY-MM-DD, device-local day. */
  date: string
  steps: number
  activeKcal: number
  avgHr?: number
  maxHr?: number
}

export type WorkoutSummary = {
  id: string
  /** Normalised type so the UI and scoring do not care which OS it came from. */
  kind: 'strength' | 'cardio' | 'hiit' | 'mobility' | 'other'
  /** Original type label from the OS, for display/debug. */
  rawType: string
  startedAt: number
  endedAt: number
  minutes: number
  kcal: number
  avgHr?: number
}

export type HealthStatus =
  | 'unsupported' // web, simulator without Health, or a phone with no health store
  | 'needs-update' // Android: Health Connect app must be installed/updated
  | 'idle' // available, member has not connected yet
  | 'denied' // member refused (or revoked) permission
  | 'connected'

export interface HealthProvider {
  readonly source: HealthSource
  /** Can this phone use the health store at all? Never prompts. */
  status(): Promise<Exclude<HealthStatus, 'idle' | 'denied' | 'connected'> | 'available'>
  /** Shows the OS permission sheet. Resolves true if at least step data was granted. */
  requestAccess(): Promise<boolean>
  /** One entry per day, oldest first, covering the last `days` days including today. */
  readDays(days: number): Promise<DayActivity[]>
  readWorkouts(days: number): Promise<WorkoutSummary[]>
}

/** Local YYYY-MM-DD (not UTC, so a 1 a.m. workout in Cairo lands on the right day). */
export const dayKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())

/** [start, end) of each of the last `days` local days, oldest first. */
export function dayRanges(days: number, now = new Date()) {
  const today = startOfDay(now)
  return Array.from({ length: days }, (_, i) => {
    const start = new Date(today)
    start.setDate(today.getDate() - (days - 1 - i))
    const end = new Date(start)
    end.setDate(start.getDate() + 1)
    return { start, end: end > now ? now : end, key: dayKey(start) }
  })
}
