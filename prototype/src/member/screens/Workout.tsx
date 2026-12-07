import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { setWs, useWorkout } from '../workoutStore'
import { Icon } from '../../components/Icon'
import { library, todayPlan, weekCompletion, weekLabels, type Exercise } from '../data'
import { Btn, Chip, Glass, Rings, ScreenHead, Sheet } from '../kit'
import { fmt, useApp } from '../lib'
import { grad } from '../tokens'
import { comp } from '../store'

const cheers = ['شغل نضيف، كمّل!', 'الفورم ممتاز، خد نفسك', 'إنت أقوى من امبارح', 'كمان مجموعة وتقفل التمرين ده', 'محدش هيعملها غيرك']

function RestPill({ until, label, cheer, onAdd, onSkip, onDone }: { until: number; label: string; cheer: string; onAdd: () => void; onSkip: () => void; onDone: () => void }) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(id)
  }, [])
  const left = Math.max(0, until - now)
  useEffect(() => {
    if (left === 0) onDone()
  }, [left, onDone])
  const c = 2 * Math.PI * 20
  const host = document.getElementById('m-overlay')
  const ui = (
    <div className="g g-thick m-rest" role="timer" aria-live="polite" aria-label={`راحة ${Math.ceil(left / 1000)} ثانية`}>
      <div className="relative grid size-12 shrink-0 place-items-center">
        <svg viewBox="0 0 48 48" className="absolute inset-0" style={{ transform: 'rotate(-90deg)' }} aria-hidden>
          <circle cx="24" cy="24" r="20" fill="none" stroke="var(--m-fill-2)" strokeWidth="4" />
          <circle cx="24" cy="24" r="20" fill="none" stroke="url(#restg)" strokeWidth="4" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - left / 90000)} style={{ transition: 'stroke-dashoffset .25s linear' }} />
          <defs><linearGradient id="restg"><stop offset="0" style={{ stopColor: 'var(--ring-move-1)' }} /><stop offset="1" style={{ stopColor: 'var(--m-acc-2)' }} /></linearGradient></defs>
        </svg>
        <span className="text-sm font-bold tnum" dir="ltr">{mmss(left)}</span>
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold">{cheer}</p>
        <p className="truncate text-xs text-mfg2">راحة · الجاي: {label}</p>
      </div>
      <button onClick={onAdd} className="rounded-full bg-mfill px-2.5 py-1.5 text-xs font-bold tnum" aria-label="زوّد 30 ثانية">+30</button>
      <button onClick={onSkip} className="rounded-full px-2.5 py-1.5 text-xs font-bold text-(--m-on-acc)" style={{ background: grad('action') }}>يلا</button>
    </div>
  )
  return host ? createPortal(ui, host) : ui
}

const mmss = (ms: number) => {
  const t = Math.max(0, Math.floor(ms / 1000))
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`
}

export function Workout() {
  const { toast, celebrate } = useApp()
  const w = useWorkout()
  const [now, setNow] = useState(() => Date.now())
  const [adding, setAdding] = useState(false)
  const [summary, setSummary] = useState<null | { mins: number; sets: number; pts: { label: string; pts: number }[] }>(null)
  useEffect(() => {
    if (!w.startedAt) return
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [w.startedAt])

  const total = w.list.reduce((a, e) => a + e.sets, 0)
  const pct = total ? Math.round((w.doneSets / total) * 100) : 0
  const elapsed = w.startedAt ? now - w.startedAt : 0
  const allDone = w.doneSets === total && total > 0

  const [rest, setRest] = useState<null | { until: number; label: string; cheer: string }>(null)
  const restDone = useCallback(() => {
    setRest(null)
    toast('خلصت الراحة، يلا المجموعة الجاية')
  }, [toast])
  const afterProgress = (e: Exercise, cur: number, next: number) => {
    if (next <= cur) return
    const doneAfter = w.doneSets - Math.min(e.sets, cur) + Math.min(e.sets, next)
    if (doneAfter === total) {
      setRest(null)
      celebrate()
      toast('خلصت الخطة كلها! إنت وحش النهارده')
    } else if (next >= e.sets) {
      setRest(null)
      celebrate()
      toast(`${e.name} خلص. اللي بعده!`)
    } else {
      setRest({ until: Date.now() + 90_000, label: `المجموعة ${next + 1} من ${e.name}`, cheer: cheers[(doneAfter + next) % cheers.length] })
    }
  }
  const tapSet = (e: Exercise, i: number) => {
    if (!w.startedAt) setWs({ startedAt: Date.now() })
    const cur = w.done[e.id] ?? 0
    const next = i < cur ? i : i + 1 // tap a done set to undo back to it
    setWs({ done: { ...w.done, [e.id]: next } })
    afterProgress(e, cur, next)
  }
  const toggleAll = (e: Exercise) => {
    const cur = w.done[e.id] ?? 0
    if (!w.startedAt) setWs({ startedAt: Date.now() })
    const next = cur >= e.sets ? 0 : e.sets
    setWs({ done: { ...w.done, [e.id]: next } })
    afterProgress(e, cur, next)
  }
  const finish = () => {
    setRest(null)
    if (allDone) celebrate()
    const mins = Math.max(1, Math.round(elapsed / 60000)) || 58
    const pts: { label: string; pts: number }[] = []
    if (allDone) pts.push({ label: 'خطة اليوم كاملة', pts: 20 })
    if (allDone && mins <= todayPlan.minutes) pts.push({ label: 'خلصت في وقتك', pts: 10 })
    pts.forEach(p => comp.addPoints('dec-iron', p.label, p.pts))
    setSummary({ mins, sets: w.doneSets, pts })
    setWs({ finished: true, startedAt: null })
  }

  return (
    <>
      <ScreenHead title="تمرينة النهارده" sub="علّم كل مجموعة تخلصها، والنقط بتتحسب في التحدي" />
      {rest && (
        <RestPill
          until={rest.until}
          label={rest.label}
          cheer={rest.cheer}
          onAdd={() => setRest(r => (r ? { ...r, until: r.until + 30_000 } : r))}
          onSkip={() => setRest(null)}
          onDone={restDone}
        />
      )}

      {/* Week strip */}
      <Glass className="px-3 py-3">
        <ul className="flex justify-between" aria-label="نسبة التمرين كل يوم الأسبوع ده">
          {weekCompletion.map((v, i) => {
            const today = i === 5
            const shown = today ? pct : v
            return (
              <li key={i} className="grid justify-items-center gap-1.5">
                <span className={`text-[11px] font-semibold ${today ? 'text-macc-ink' : 'text-mfg3'}`}>{weekLabels[i]}</span>
                <MiniRing v={shown} today={today} />
                <span className="text-[10px] text-mfg3 tnum">{shown == null ? 'راحة' : `${shown}%`}</span>
              </li>
            )
          })}
        </ul>
      </Glass>

      {/* Hero: progress + timer */}
      <Glass className="g-pad">
        <div className="flex items-center gap-4">
          <div className="relative shrink-0">
            <Rings size={124} stroke={14} rings={[{ value: pct, color: ['var(--ring-move-1)', 'var(--m-acc-2)'], label: 'نسبة التمرين' }]} />
            <span className="absolute inset-0 grid place-items-center">
              <span className="text-center"><b className="block font-display text-3xl tnum">{pct}%</b><span className="text-[11px] text-mfg2">من الخطة</span></span>
            </span>
          </div>
          <div className="min-w-0 flex-1 grid gap-2">
            <h2 className="text-xl font-bold" dir="ltr" style={{ textAlign: 'right' }}>{todayPlan.title}</h2>
            <p className="text-sm text-mfg2">{todayPlan.focus} · من الكوتش</p>
            <div className="flex items-center gap-2">
              <Icon name="timer" size={18} className="text-macc" />
              <span className="font-display text-2xl font-bold tnum" dir="ltr">{w.startedAt ? mmss(elapsed) : '00:00'}</span>
              <span className="text-xs text-mfg3 tnum">/ {todayPlan.minutes} د</span>
            </div>
          </div>
        </div>
        <div className="mt-4 flex gap-2">
          {!w.startedAt ? (
            <Btn solid className="flex-1" onClick={() => setWs({ startedAt: Date.now(), finished: false })}><Icon name="play" size={16} />ابدأ التمرين</Btn>
          ) : (
            <Btn solid className="flex-1" onClick={finish}><Icon name="check" size={18} />خلّصت</Btn>
          )}
          <Btn onClick={() => setAdding(true)}><Icon name="plus" size={18} />تمرين</Btn>
        </div>
      </Glass>

      {/* Checklist */}
      <ul className="grid gap-3" aria-label="التمارين">
        {w.list.map((e, idx) => {
          const d = Math.min(e.sets, w.done[e.id] ?? 0)
          const complete = d >= e.sets
          return (
            <li key={e.id} className="g rv p-4" style={complete ? { boxShadow: '0 0 0 1.5px color-mix(in srgb, var(--m-good) 70%, transparent), var(--m-shadow)' } : undefined}>
              <div className="flex items-start gap-3">
                <button
                  onClick={() => toggleAll(e)}
                  aria-label={complete ? `إلغاء علامة ${e.name}` : `علّم ${e.name} كله`}
                  aria-pressed={complete}
                  className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-full border-2 transition"
                  style={complete ? { background: 'var(--m-good)', borderColor: 'var(--m-good)', color: 'var(--m-on-good)' } : { borderColor: 'var(--m-fg3)' }}
                >
                  {complete ? <Icon name="check" size={18} className="pop" /> : <span className="text-sm font-bold text-mfg2 tnum">{idx + 1}</span>}
                </button>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className={`truncate font-bold ${complete ? 'text-mfg2 line-through decoration-2' : ''}`} dir="ltr" style={{ textAlign: 'right' }}>{e.name}</h3>
                    <button onClick={() => setWs({ list: w.list.filter(x => x.id !== e.id) })} aria-label={`شيل ${e.name}`} className="grid size-7 shrink-0 place-items-center rounded-full text-mfg3 hover:bg-mfill"><Icon name="x" size={14} /></button>
                  </div>
                  <p className="text-xs text-mfg2"><span className="tnum">{e.sets}</span> × <span className="tnum">{e.reps}</span>{e.weight && <> · <span className="tnum">{e.weight}</span></>} · {e.muscle}</p>
                  <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={`مجموعات ${e.name}`}>
                    {Array.from({ length: e.sets }, (_, i) => {
                      const on = i < d
                      return (
                        <button
                          key={i}
                          onClick={() => tapSet(e, i)}
                          aria-pressed={on}
                          aria-label={`المجموعة ${i + 1}`}
                          className="grid h-9 min-w-12 place-items-center rounded-full px-3 text-sm font-bold transition-[transform,background] duration-300 active:scale-95 tnum"
                          style={on ? { background: grad('action'), color: 'var(--m-on-acc)', boxShadow: '0 8px 16px -10px var(--m-acc-2)' } : { background: 'var(--m-fill)', color: 'var(--m-fg2)' }}
                        >
                          {on ? <Icon name="check" size={16} className="pop" /> : i + 1}
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
      {w.list.length === 0 && (
        <div className="g g-pad rv grid justify-items-center gap-2 py-8 text-center">
          <p className="font-semibold">الخطة فاضية</p>
          <p className="text-sm text-mfg2">ضيف تمارين النهارده من المكتبة</p>
          <Btn sm solid onClick={() => setAdding(true)}><Icon name="plus" size={16} />ضيف تمرين</Btn>
        </div>
      )}

      <Glass className="g-pad">
        <h3 className="mb-2 font-bold">النقط اللي هتاخدها النهارده</h3>
        <ul className="grid gap-2 text-sm">
          <li className="flex items-center justify-between"><span className="text-mfg2">تخلص كل التمارين</span><Chip tone={allDone ? 'good' : 'acc'}>+20</Chip></li>
          <li className="flex items-center justify-between"><span className="text-mfg2">تخلص قبل {todayPlan.minutes} دقيقة</span><Chip tone="acc">+10</Chip></li>
          <li className="flex items-center justify-between"><span className="text-mfg2">تقعد 90 دقيقة في الجيم</span><Chip tone="acc">+15</Chip></li>
        </ul>
      </Glass>

      <Sheet open={adding} onClose={() => setAdding(false)} label="ضيف تمرين">
        <h2 className="mb-3 text-xl font-bold">ضيف تمرين</h2>
        <ul className="grid gap-1">
          {library.filter(x => !w.list.some(e => e.id === x.id)).map(x => (
            <li key={x.id}>
              <button onClick={() => { setWs({ list: [...w.list, x] }); setAdding(false); toast(`اتضاف ${x.name}`) }} className="flex w-full items-center gap-3 rounded-2xl p-3 text-start hover:bg-mfill">
                <span className="grid size-10 place-items-center rounded-2xl bg-mfill"><Icon name="dumbbell" size={18} /></span>
                <span className="min-w-0 flex-1"><span className="block font-semibold" dir="ltr" style={{ textAlign: 'right' }}>{x.name}</span><span className="text-xs text-mfg2">{x.muscle} · {x.sets} × {x.reps}</span></span>
                <Icon name="plus" size={18} className="text-macc" />
              </button>
            </li>
          ))}
        </ul>
        {library.every(x => w.list.some(e => e.id === x.id)) && <p className="py-6 text-center text-sm text-mfg2">كل تمارين المكتبة في خطتك</p>}
      </Sheet>

      <Sheet open={!!summary} onClose={() => setSummary(null)} label="ملخص التمرينة">
        {summary && (
          <div className="grid justify-items-center gap-4 pb-2 text-center">
            <span className="pop grid size-20 place-items-center rounded-full text-(--m-on-acc)" style={{ background: grad('action'), boxShadow: '0 18px 36px -14px var(--m-acc-2)' }}><Icon name="trophy" size={38} /></span>
            <h2 className="text-2xl font-bold">{allDone ? 'تمرينة كاملة!' : 'شغل حلو النهارده'}</h2>
            <div className="grid w-full grid-cols-3 gap-2">
              {[[fmt(summary.mins), 'دقيقة'], [fmt(summary.sets), 'مجموعة'], [fmt(summary.pts.reduce((a, b) => a + b.pts, 0)), 'نقطة']].map(([v, l]) => (
                <div key={l} className="fill py-3"><b className="block font-display text-2xl tnum">{v}</b><span className="text-xs text-mfg2">{l}</span></div>
              ))}
            </div>
            {summary.pts.length > 0 ? (
              <ul className="grid w-full gap-1 text-sm">
                {summary.pts.map(p => <li key={p.label} className="flex justify-between"><span>{p.label}</span><b className="text-mgood tnum">+{p.pts}</b></li>)}
              </ul>
            ) : (
              <p className="text-sm text-mfg2">كمّل كل التمارين المرة الجاية عشان تاخد +20 نقطة</p>
            )}
            <Btn solid className="w-full" onClick={() => setSummary(null)}>تمام</Btn>
          </div>
        )}
      </Sheet>
    </>
  )
}

function MiniRing({ v, today }: { v: number | null; today: boolean }) {
  const r = 15
  const c = 2 * Math.PI * r
  return (
    <svg width="38" height="38" viewBox="0 0 38 38" style={{ transform: 'rotate(-90deg)' }} aria-hidden>
      <circle cx="19" cy="19" r={r} fill="none" stroke="var(--m-fill-2)" strokeWidth="5" />
      {v != null && v > 0 && (
        <circle className="ring-arc" cx="19" cy="19" r={r} fill="none" stroke={v >= 100 ? 'var(--m-good)' : today ? 'var(--m-acc)' : 'var(--m-acc-2)'} strokeWidth="5" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - v / 100)} style={{ ['--c' as string]: c }} />
      )}
    </svg>
  )
}
