/**
 * Talks to the `coach` Supabase Edge Function (supabase/functions/coach).
 * The AI key stays on the server. The app only knows the public Supabase URL and anon key:
 *   EXPO_PUBLIC_SUPABASE_URL, EXPO_PUBLIC_SUPABASE_ANON_KEY
 * Without them the coach screen runs on its offline demo answers.
 */

export type CoachAction = 'none' | 'meals' | 'water' | 'workout' | 'classes'
export type CoachTurn = { role: 'user' | 'assistant'; content: string }
export type CoachContext = { name?: string; weight?: number; goal?: string; waterLeftMl?: number; kcalToday?: number; kcalGoal?: number; proteinToday?: number }
export type CoachReply = { text: string; action: CoachAction }
export type CoachError = 'offline' | 'rate' | 'busy' | 'refused' | 'failed'

const URL_ = process.env.EXPO_PUBLIC_SUPABASE_URL
const ANON = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY

/** True when the app is set up to call the real AI. */
export const coachLive = Boolean(URL_ && ANON)

/** Ask the coach. `token` is the signed-in member's Supabase access token when auth is wired; else the anon key is used. */
export async function askCoach(messages: CoachTurn[], lang: 'ar' | 'en', context: CoachContext, token?: string): Promise<CoachReply | { error: CoachError }> {
  if (!coachLive) return { error: 'failed' }
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), 45_000)
  try {
    const res = await fetch(`${URL_}/functions/v1/coach`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: ANON!, Authorization: `Bearer ${token ?? ANON}` },
      body: JSON.stringify({ messages: messages.slice(-16), lang, context }),
      signal: ctrl.signal,
    })
    const data = (await res.json().catch(() => ({}))) as Partial<CoachReply> & { error?: string }
    if (res.status === 429) return { error: 'rate' }
    if (res.status === 503) return { error: 'busy' }
    if (data.error === 'refused') return { error: 'refused' }
    if (!res.ok || typeof data.text !== 'string' || !data.text) return { error: 'failed' }
    return { text: data.text, action: data.action ?? 'none' }
  } catch {
    return { error: ctrl.signal.aborted ? 'failed' : 'offline' }
  } finally {
    clearTimeout(timer)
  }
}
