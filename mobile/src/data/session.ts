import AsyncStorage from '@react-native-async-storage/async-storage'
import { useSyncExternalStore } from 'react'

/**
 * Who is signed in on this phone. Demo only: there is no backend yet, so a phone number and the code 1234
 * sign in. Replace `signIn` with the real call (Supabase phone OTP) when the API is wired.
 */
export const DEMO_CODE = '1234'
type Session = { ready: boolean; phone: string | null }

const KEY = 'gymos-session-v1'
let s: Session = { ready: false, phone: null }
const subs = new Set<() => void>()
const emit = () => subs.forEach(f => f())

AsyncStorage.getItem(KEY)
  .then(r => { s = { ready: true, phone: r || null }; emit() })
  .catch(() => { s = { ready: true, phone: null }; emit() })

export function signIn(phone: string, code: string) {
  if (code !== DEMO_CODE) return false
  s = { ready: true, phone }
  emit()
  AsyncStorage.setItem(KEY, phone).catch(() => {})
  return true
}

export function signOut() {
  s = { ready: true, phone: null }
  emit()
  AsyncStorage.removeItem(KEY).catch(() => {})
}

export const useSession = () => useSyncExternalStore(cb => { subs.add(cb); return () => subs.delete(cb) }, () => s)
