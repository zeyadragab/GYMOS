import {
  isHealthDataAvailableAsync,
  queryStatisticsForQuantity,
  queryWorkoutSamples,
  requestAuthorization,
  WorkoutActivityType,
} from '@kingstinct/react-native-healthkit'
import { dayRanges, type DayActivity, type HealthProvider, type WorkoutSummary } from './types'

/** Apple Health. Apple Watch, and any watch app that writes to Health, show up here. */

const kindOf = (t: WorkoutActivityType): WorkoutSummary['kind'] => {
  switch (t) {
    case WorkoutActivityType.traditionalStrengthTraining:
    case WorkoutActivityType.functionalStrengthTraining:
    case WorkoutActivityType.crossTraining:
      return 'strength'
    case WorkoutActivityType.highIntensityIntervalTraining:
      return 'hiit'
    case WorkoutActivityType.running:
    case WorkoutActivityType.walking:
    case WorkoutActivityType.cycling:
    case WorkoutActivityType.elliptical:
    case WorkoutActivityType.rowing:
    case WorkoutActivityType.stairClimbing:
    case WorkoutActivityType.swimming:
      return 'cardio'
    case WorkoutActivityType.yoga:
    case WorkoutActivityType.pilates:
    case WorkoutActivityType.flexibility:
    case WorkoutActivityType.mindAndBody:
      return 'mobility'
    default:
      return 'other'
  }
}

export const provider: HealthProvider = {
  source: 'healthkit',

  async status() {
    return (await isHealthDataAvailableAsync()) ? 'available' : 'unsupported'
  },

  async requestAccess() {
    // Apple never says whether READ was granted (privacy), only that the sheet was answered.
    // So "connected" really means "asked"; empty reads later simply show zeros.
    return requestAuthorization({
      toRead: [
        'HKQuantityTypeIdentifierStepCount',
        'HKQuantityTypeIdentifierActiveEnergyBurned',
        'HKQuantityTypeIdentifierHeartRate',
        'HKQuantityTypeIdentifierRestingHeartRate',
        'HKWorkoutTypeIdentifier',
      ],
    })
  },

  async readDays(days) {
    const out: DayActivity[] = []
    for (const { start, end, key } of dayRanges(days)) {
      const filter = { date: { startDate: start, endDate: end } }
      // Statistics (not raw samples) so iPhone + Watch step counts are merged and not double counted.
      const [steps, kcal, hr] = await Promise.all([
        queryStatisticsForQuantity('HKQuantityTypeIdentifierStepCount', ['cumulativeSum'], { filter }),
        queryStatisticsForQuantity('HKQuantityTypeIdentifierActiveEnergyBurned', ['cumulativeSum'], { filter, unit: 'kcal' }),
        queryStatisticsForQuantity('HKQuantityTypeIdentifierHeartRate', ['discreteAverage', 'discreteMax'], { filter, unit: 'count/min' }),
      ])
      out.push({
        date: key,
        steps: Math.round(steps.sumQuantity?.quantity ?? 0),
        activeKcal: Math.round(kcal.sumQuantity?.quantity ?? 0),
        avgHr: hr.averageQuantity ? Math.round(hr.averageQuantity.quantity) : undefined,
        maxHr: hr.maximumQuantity ? Math.round(hr.maximumQuantity.quantity) : undefined,
      })
    }
    return out
  },

  async readWorkouts(days) {
    const from = dayRanges(days)[0].start
    const list = await queryWorkoutSamples({ limit: 0, ascending: false, filter: { date: { startDate: from } } })
    return Promise.all(
      list.map(async (w): Promise<WorkoutSummary> => {
        const hr = await w.getStatistic('HKQuantityTypeIdentifierHeartRate', 'count/min').catch(() => undefined)
        return {
          id: w.uuid,
          kind: kindOf(w.workoutActivityType),
          rawType: WorkoutActivityType[w.workoutActivityType] ?? String(w.workoutActivityType),
          startedAt: w.startDate.getTime(),
          endedAt: w.endDate.getTime(),
          minutes: Math.round(w.duration.quantity / 60),
          kcal: Math.round(w.totalEnergyBurned?.quantity ?? 0),
          avgHr: hr?.averageQuantity ? Math.round(hr.averageQuantity.quantity) : undefined,
        }
      }),
    )
  },
}
