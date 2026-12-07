import Constants, { ExecutionEnvironment } from 'expo-constants'
import type { HealthProvider } from './types'

/**
 * Health provider picker. HealthKit / Health Connect need native modules that Expo Go does not contain,
 * so in Expo Go we skip loading them (importing would crash the whole app). Use a dev build for real health data.
 */
const inExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient || Constants.appOwnership === 'expo'

export const provider: HealthProvider | null = inExpoGo ? null : (require('./native') as { provider: HealthProvider | null }).provider
