import type { HealthProvider } from './types'

/** Fallback for web (no health store). iOS/Android use native.ios.ts / native.android.ts. */
export const provider: HealthProvider | null = null
