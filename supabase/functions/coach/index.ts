// Coach AI: Supabase Edge Function that answers gym members with Claude.
// The Anthropic key lives only here, as a function secret:
//   supabase secrets set ANTHROPIC_API_KEY=...      (set it yourself, never in the app)
//   supabase functions deploy coach
// The gateway checks the caller's Supabase JWT (verify_jwt is on by default).
import Anthropic from 'npm:@anthropic-ai/sdk'

const client = new Anthropic() // reads ANTHROPIC_API_KEY

const ACTIONS = ['none', 'meals', 'water', 'workout', 'classes'] as const
const MAX_TURNS = 16
const MAX_CHARS = 600

const SYSTEM = `You are "Coach AI", the training assistant inside a gym's member app.
Who you talk to: gym members, mostly in Egypt. Reply in the member's language: Egyptian Arabic (simple, friendly) when they write Arabic, plain English otherwise.
Style: short and practical, 2-5 sentences, no markdown, no lists with symbols. Use the member context numbers when they help.
Scope: training, food and macros, water, sleep and recovery, the gym's classes. For anything else, say briefly what you can help with.
Safety: you are not a doctor. For pain, injury, illness, pregnancy, eating disorders or medicine questions, do not diagnose or prescribe; tell them to stop the exercise and talk to a coach on the floor or a doctor. Never suggest extreme diets (under 1200 kcal) or drugs/steroids.
Class times: you do not know today's schedule; send them to the classes screen instead of inventing times.
Action: pick the one app screen that helps most with your answer: "meals" (log food), "water" (log water), "workout" (today's workout), "classes" (book a class), or "none".`

type Turn = { role: 'user' | 'assistant'; content: string }
type Ctx = { name?: string; weight?: number; goal?: string; waterLeftMl?: number; kcalToday?: number; kcalGoal?: number; proteinToday?: number }

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })

// Simple per-caller limit: 20 questions per 10 minutes per instance. Put a shared store (table or KV) in front for multi-instance limits.
const hits = new Map<string, number[]>()
function limited(key: string) {
  const now = Date.now()
  const list = (hits.get(key) ?? []).filter(t => now - t < 10 * 60_000)
  list.push(now)
  hits.set(key, list)
  return list.length > 20
}

function readTurns(v: unknown): Turn[] | null {
  if (!Array.isArray(v) || v.length === 0 || v.length > MAX_TURNS) return null
  const out: Turn[] = []
  for (const m of v) {
    if (!m || (m.role !== 'user' && m.role !== 'assistant') || typeof m.content !== 'string') return null
    const content = m.content.trim().slice(0, MAX_CHARS)
    if (!content) return null
    out.push({ role: m.role, content })
  }
  // API rule: first message is the user's; the member asks last.
  while (out.length && out[0].role !== 'user') out.shift()
  return out.length && out[out.length - 1].role === 'user' ? out : null
}

const num = (v: unknown, lo: number, hi: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.round(v))) : undefined)
function readCtx(v: unknown): Ctx {
  const c = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>
  return {
    name: typeof c.name === 'string' ? c.name.slice(0, 40) : undefined,
    goal: typeof c.goal === 'string' ? c.goal.slice(0, 20) : undefined,
    weight: num(c.weight, 30, 250),
    waterLeftMl: num(c.waterLeftMl, 0, 10_000),
    kcalToday: num(c.kcalToday, 0, 20_000),
    kcalGoal: num(c.kcalGoal, 800, 8_000),
    proteinToday: num(c.proteinToday, 0, 1_000),
  }
}

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (req.method !== 'POST') return json({ error: 'method' }, 405)

  const auth = req.headers.get('authorization') ?? ''
  if (!auth.startsWith('Bearer ')) return json({ error: 'auth' }, 401)
  const caller = auth.slice(-32) + (req.headers.get('x-forwarded-for') ?? '')
  if (limited(caller)) return json({ error: 'rate' }, 429)

  let body: Record<string, unknown>
  try { body = await req.json() } catch { return json({ error: 'input' }, 400) }
  const turns = readTurns(body.messages)
  if (!turns) return json({ error: 'input' }, 400)
  const lang = body.lang === 'ar' ? 'ar' : 'en'
  const ctx = readCtx(body.context)

  // Member context goes in a mid-conversation system message, so the system prompt above stays cacheable.
  const note = `Member context (from the app, may be partial): ${JSON.stringify(ctx)}. App language: ${lang === 'ar' ? 'Arabic' : 'English'}.`

  try {
    const res = await client.beta.messages.create({
      model: 'claude-opus-5-5',
      max_tokens: 2000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: {
        effort: 'low',
        format: {
          type: 'json_schema',
          schema: {
            type: 'object',
            properties: { text: { type: 'string' }, action: { type: 'string', enum: [...ACTIONS] } },
            required: ['text', 'action'],
            additionalProperties: false,
          },
        },
      },
      system: [{ type: 'text', text: SYSTEM, cache_control: { type: 'ephemeral' } }],
      messages: [...turns, { role: 'system', content: note }],
    })

    if (res.stop_reason === 'refusal') return json({ error: 'refused' }, 200)
    const block = res.content.find(b => b.type === 'text')
    if (!block || block.type !== 'text') return json({ error: 'empty' }, 502)
    const out = JSON.parse(block.text) as { text: string; action: (typeof ACTIONS)[number] }
    return json({ text: out.text.trim(), action: ACTIONS.includes(out.action) ? out.action : 'none' })
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) return json({ error: 'busy' }, 503)
    if (e instanceof Anthropic.APIError) {
      console.error('anthropic', e.status, e.message)
      return json({ error: 'upstream' }, 502)
    }
    console.error('coach', e)
    return json({ error: 'server' }, 500)
  }
})
