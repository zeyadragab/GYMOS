import {
  aggregateRecord,
  ExerciseType,
  getSdkStatus,
  initialize,
  readRecords,
  requestPermission,
  SdkAvailabilityStatus,
} from 'react-native-health-connect'
import { dayRanges, type DayActivity, type HealthProvider, type WorkoutSummary } from './types'

/** Android Health Connect. Galaxy Watch, Pixel Watch, Fitbit, Garmin etc. write here through their own apps. */

const between = (start: Date, end: Date) => ({ operator: 'between' as const, startTime: start.toISOString(), endTime: end.toISOString() })

const kindOf = (t: number): WorkoutSummary['kind'] => {
  switch (t) {
    case ExerciseType.STRENGTH_TRAINING:
    case ExerciseType.WEIGHTLIFTING:
    case ExerciseType.CALISTHENICS:
    case ExerciseType.BOOT_CAMP:
      return 'strength'
    case ExerciseType.HIGH_INTENSITY_INTERVAL_TRAINING:
      return 'hiit'
    case ExerciseType.RUNNING:
    case ExerciseType.WALKING:
    case ExerciseType.BIKING:
    case ExerciseType.BIKING_STATIONARY:
    case ExerciseType.ELLIPTICAL:
      return 'cardio'
    case ExerciseType.YOGA:
      return 'mobility'
    default:
      return 'other'
  }
}

const typeName = (t: number) => Object.entries(ExerciseType).find(([, v]) => v === t)?.[0] ?? String(t)

let ready: Promise<boolean> | null = null
const init = () => (ready ??= initialize().catch(() => false))

export const provider: HealthProvider = {
  source: 'healthconnect',

  async status() {
    const s = await getSdkStatus().catch(() => SdkAvailabilityStatus.SDK_UNAVAILABLE)
    if (s === SdkAvailabilityStatus.SDK_AVAILABLE) return 'available'
    return s === SdkAvailabilityStatus.SDK_UNAVAILABLE_PROVIDER_UPDATE_REQUIRED ? 'needs-update' : 'unsupported'
  },

  async requestAccess() {
    if (!(await init())) return false
    const granted = await requestPermission([
      { accessType: 'read', recordType: 'Steps' },
      { accessType: 'read', recordType: 'ActiveCaloriesBurned' },
      { accessType: 'read', recordType: 'HeartRate' },
      { accessType: 'read', recordType: 'ExerciseSession' },
    ])
    // Android tells us exactly what was granted: steps is the minimum that makes the feature useful.
    return granted.some(p => 'recordType' in p && p.recordType === 'Steps')
  },

  async readDays(days) {
    await init()
    const out: DayActivity[] = []
    for (const { start, end, key } of dayRanges(days)) {
      const timeRangeFilter = between(start, end)
      // Aggregates (not raw records) so overlapping sources, e.g. phone and watch, are merged by Health Connect.
      const [steps, kcal, hr] = await Promise.all([
        aggregateRecord({ recordType: 'Steps', timeRangeFilter }),
        aggregateRecord({ recordType: 'ActiveCaloriesBurned', timeRangeFilter }),
        aggregateRecord({ recordType: 'HeartRate', timeRangeFilter }),
      ])
      out.push({
        date: key,
        steps: Math.round(steps.COUNT_TOTAL ?? 0),
        activeKcal: Math.round(kcal.ACTIVE_CALORIES_TOTAL?.inKilocalories ?? 0),
        avgHr: hr.BPM_AVG ? Math.round(hr.BPM_AVG) : undefined,
        maxHr: hr.BPM_MAX ? Math.round(hr.BPM_MAX) : undefined,
      })
    }
    return out
  },

  async readWorkouts(days) {
    await init()
    const from = dayRanges(days)[0].start
    const { records } = await readRecords('ExerciseSession', {
      timeRangeFilter: { operator: 'after', startTime: from.toISOString() },
      ascendingOrder: false,
    })
    return Promise.all(
      records.map(async (r): Promise<WorkoutSummary> => {
        const range = between(new Date(r.startTime), new Date(r.endTime))
        const [kcal, hr] = await Promise.all([
          aggregateRecord({ recordType: 'ActiveCaloriesBurned', timeRangeFilter: range }).catch(() => undefined),
          aggregateRecord({ recordType: 'HeartRate', timeRangeFilter: range }).catch(() => undefined),
        ])
        const startedAt = new Date(r.startTime).getTime()
        const endedAt = new Date(r.endTime).getTime()
        return {
          id: r.metadata?.id ?? `${startedAt}`,
          kind: kindOf(r.exerciseType),
          rawType: typeName(r.exerciseType),
          startedAt,
          endedAt,
          minutes: Math.round((endedAt - startedAt) / 60_000),
          kcal: Math.round(kcal?.ACTIVE_CALORIES_TOTAL?.inKilocalories ?? 0),
          avgHr: hr?.BPM_AVG ? Math.round(hr.BPM_AVG) : undefined,
        }
      }),
    )
  },
}
