import { useState } from 'react'
import { Icon } from '../../components/Icon'
import { classes, forecast, ME, todayPlan } from '../data'
import { Btn, Chip, CountUp, Face, Glass, Rings, Words } from '../kit'
import { useApp } from '../lib'
import { grad, hue, ring } from '../tokens'
import { leaderboard, myPoints, useComp } from '../store'
import { useWorkout } from '../workoutStore'

export function Home() {
  const { go, photo, openQr } = useApp()
  const occupancy = 34
  const inside = Math.round(occupancy * 1.8)
  const best = forecast.reduce((a, b) => (b.v < a.v ? b : a))
  const w = useWorkout()
  const done = w.doneSets
  const total = todayPlan.exercises.reduce((a, e) => a + e.sets, 0)
  const pct = Math.round((done / total) * 100)
  const comps = useComp(s => s)
  const live = comps.comps.find(c => c.id === 'dec-iron')!
  const me = leaderboard(comps, live).find(r => r.id === 'me')
  const daysLeft = 28

  return (
    <>
      {/* Greeting */}
      <header className="rv flex items-center gap-3">
        <button onClick={() => go('profile')} aria-label="بروفايلي" className="rounded-full"><Face name={ME.name} src={photo} size={50} ring /></button>
        <div className="min-w-0 flex-1">
          <p className="text-sm text-mfg2">مساء الخير</p>
          <h1 className="text-2xl font-bold leading-tight"><Words text={`يلا يا ${ME.first}`} /></h1>
        </div>
        <span className="m-chip" style={{ height: 34, padding: '0 12px' }}>
          <Icon name="flame" size={16} className="text-macc" />
          <b className="tnum">{ME.streak}</b> يوم
        </span>
      </header>

      {/* Feel-good: what the member already achieved */}
      <section className="rv grid gap-3" aria-label="انتصاراتك">
        <p className="text-[1.05rem] leading-relaxed text-mfg2">
          ده يومك الـ<b className="text-mfg tnum">{ME.streak}</b> ورا بعض. إنت أقوى بـ<b className="text-macc-ink tnum">19%</b> من يونيو، كمّل كده.
        </p>
        <div className="m-hscroll">
          {[
            { icon: 'trophy' as const, t: 'رقم قياسي جديد', s: 'Bench Press 95 كجم', g: grad('gold') },
            { icon: 'flame' as const, t: 'أحسن أسبوع ليك', s: '4 تمرينات من 5', g: grad('action') },
            { icon: 'target' as const, t: 'قربت من هدفك', s: 'فاضل 4.8% دهون', g: grad('cool') },
          ].map(x => (
            <div key={x.t} className="g m-win">
              <span className="ico" style={{ background: x.g }}><Icon name={x.icon} size={20} /></span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-bold">{x.t}</span>
                <span className="block truncate text-xs text-mfg2" dir="auto">{x.s}</span>
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Crowd meter: the hero */}
      <Glass className="g-pad overflow-hidden">
        <div className="flex items-center justify-between">
          <Chip tone="good" live>الجيم هادي دلوقتي</Chip>
          <span className="text-xs text-mfg3">{ME.branch}</span>
        </div>
        <div className="mt-3 flex items-end justify-between gap-4">
          <div>
            <p className="font-display text-[4.2rem] font-bold leading-none tracking-tight"><CountUp value={occupancy} />%</p>
            <p className="mt-1 text-sm text-mfg2"><span className="tnum">{inside}</span> شخص جوه من <span className="tnum">180</span></p>
          </div>
          <div className="flex h-24 flex-1 items-end gap-[5px]" role="img" aria-label="توقع الزحمة الساعات الجاية">
            {forecast.map((f, i) => (
              <div key={f.h} className="flex flex-1 flex-col items-center gap-1">
                <div
                  className="grow-y w-full rounded-full"
                  style={{
                    height: `${Math.max(10, f.v * 0.8)}px`,
                    animationDelay: `${400 + i * 70}ms`,
                    background: f.h === best.h ? grad('good', 180) : f.v > 60 ? grad('action', 180) : 'var(--m-fill-2)',
                  }}
                />
                <span className={`text-[10px] tnum ${f.h === best.h ? 'font-bold text-mgood' : 'text-mfg3'}`}>{f.h}</span>
              </div>
            ))}
          </div>
        </div>
        <p className="mt-3 flex items-center gap-2 text-sm">
          <Icon name="sparkle" size={16} className="text-mgood" />
          أهدى وقت النهارده <b className="tnum">{best.h}:00</b> · زحمة <b className="tnum">{best.v}%</b> بس
        </p>
      </Glass>

      {/* Today's workout progress */}
      <Glass className="g-pad">
        <button onClick={() => go('workout')} className="flex w-full items-center gap-4 text-start">
          <div className="relative shrink-0">
            <Rings size={112} stroke={11} rings={[
              { value: pct, color: ring.move(), label: 'التمرين' },
              { value: 62, color: ring.time(), label: 'الدقايق' },
              { value: 80, color: ring.water(), label: 'المية' },
            ]} />
            <span className="absolute inset-0 grid place-items-center text-lg font-bold tnum">{pct}%</span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs text-mfg3">تمرينة النهارده</p>
            <h2 className="text-xl font-bold" dir="ltr" style={{ textAlign: 'right' }}>{todayPlan.title}</h2>
            <p className="text-sm text-mfg2">{todayPlan.focus}</p>
            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-mfg2">
              <span><b className="text-mfg tnum">{done}/{total}</b> مجموعة</span>
              <span><b className="text-mfg tnum">43</b> دقيقة</span>
              <span><b className="text-mfg tnum">2.0</b> لتر مية</span>
            </div>
          </div>
          <Icon name="chevron" size={20} className="text-mfg3" />
        </button>
      </Glass>

      {/* Challenge rank */}
      <Glass hot className="g-pad overflow-hidden">
        <button onClick={() => go('challenge:dec-iron')} className="grid w-full gap-3 text-start">
          <div className="flex items-center justify-between">
            <span className="sub text-xs font-semibold">التحدي الجاري · فاضل {daysLeft} يوم</span>
            <Icon name="trophy" size={20} />
          </div>
          <div className="flex items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold">{live.title}</h2>
              <p className="sub text-sm"><span className="tnum">{myPoints(comps, live.id)}</span> نقطة · المركز <b className="tnum">#{me?.rank}</b> من <span className="tnum">{live.participants.length + 1}</span></p>
            </div>
            <span className="font-display text-5xl font-bold leading-none tnum">#{me?.rank}</span>
          </div>
          <div className="flex -space-x-2 space-x-reverse">
            {live.participants.slice(0, 5).map(p => <Face key={p.id} name={p.name} size={30} />)}
            <span className="grid h-[30px] place-items-center rounded-full bg-(--m-on-acc-fill) px-2 text-xs font-semibold tnum">+{live.participants.length - 5}</span>
          </div>
        </button>
      </Glass>

      {/* Classes carousel */}
      <section className="rv grid gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">كلاسات النهارده</h2>
          <button onClick={() => go('classes')} className="text-sm font-semibold text-macc-ink">الجدول كله</button>
        </div>
        <div className="m-hscroll">
          {classes.filter(c => c.day === 0).map(c => <ClassCard key={c.id} c={c} />)}
        </div>
      </section>

      {/* Subscription + invite */}
      <Glass className="g-pad">
        <ul className="grid gap-1">
          <li className="row">
            <button onClick={() => go('renew')} className="flex w-full items-center gap-3 py-2 text-start">
              <span className="grid size-11 place-items-center rounded-2xl" style={{ background: grad('royal'), color: 'var(--m-on-acc)' }}><Icon name="card" size={20} /></span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">اشتراكك · فاضل <span className="tnum">28</span> يوم</span>
                <span className="m-track mt-1.5 block"><span style={{ width: '69%' }} /></span>
              </span>
              <Icon name="chevron" size={18} className="text-mfg3" />
            </button>
          </li>
          <li className="row border-t border-mline">
            <button onClick={() => go('invite')} className="flex w-full items-center gap-3 py-2 text-start">
              <span className="grid size-11 place-items-center rounded-2xl" style={{ background: grad('ember'), color: 'var(--m-on-acc)' }}><Icon name="gift" size={20} /></span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">ادعي صاحبك</span>
                <span className="block text-xs text-mfg2">يوم مجاني ليه، و500 نقطة ليك لو اشترك</span>
              </span>
              <Icon name="chevron" size={18} className="text-mfg3" />
            </button>
          </li>
        </ul>
      </Glass>

      <div className="rv grid place-items-center pt-1">
        <Btn solid onClick={openQr}><Icon name="qr" size={18} />افتح كود الدخول</Btn>
      </div>
    </>
  )
}

export function ClassCard({ c, wide }: { c: (typeof classes)[number]; wide?: boolean }) {
  const { toast } = useApp()
  const [state, setState] = useState<'none' | 'booked' | 'wait'>('none')
  const full = c.booked >= c.capacity
  const taken = c.booked + (state === 'booked' ? 1 : 0)
  return (
    <article className={`g overflow-hidden p-4 ${wide ? 'w-full' : 'w-[230px]'}`}>
      <div className="pointer-events-none absolute -top-10 -left-10 size-36 rounded-full opacity-40 blur-2xl" style={{ background: hue(c.hue) }} />
      <div className="relative grid gap-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="font-display text-2xl font-bold tnum">{c.time}</p>
            <h3 className="text-lg font-bold" dir="ltr" style={{ textAlign: 'right' }}>{c.name}</h3>
            <p className="text-xs text-mfg2">كابتن {c.coach} · {c.studio}</p>
          </div>
          <span className="m-chip">{c.kind}</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex flex-1 gap-[3px]" aria-label={`${taken} من ${c.capacity} محجوز`}>
            {Array.from({ length: Math.min(c.capacity, 22) }, (_, i) => (
              <span key={i} className="h-2 flex-1 rounded-full" style={{ background: i < taken ? hue(c.hue) : 'var(--m-fill-2)', opacity: i < taken ? 0.9 : 1 }} />
            ))}
          </div>
          <span className="text-xs text-mfg2 tnum">{full && state !== 'booked' ? 'كامل' : `${c.capacity - taken} فاضي`}</span>
        </div>
        {state === 'booked' ? (
          <Btn sm onClick={() => setState('none')}><Icon name="check" size={16} className="pop text-mgood" />محجوز · إلغاء</Btn>
        ) : state === 'wait' ? (
          <Btn sm disabled>في قائمة الانتظار</Btn>
        ) : full ? (
          <Btn sm onClick={() => { setState('wait'); toast('اتضفت لقائمة الانتظار') }}>قائمة انتظار</Btn>
        ) : (
          <Btn sm solid onClick={() => { setState('booked'); toast(`اتحجزلك ${c.name} الساعة ${c.time}`) }}>احجز</Btn>
        )}
      </div>
    </article>
  )
}
