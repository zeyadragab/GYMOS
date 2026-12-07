import { useRef, useState } from 'react'
import { Icon } from '../../components/Icon'
import { badges, inbody, ME, records, weekCompletion, weekLabels } from '../data'
import { Btn, CountUp, Glass, Rings, Words } from '../kit'
import { readImage, useApp } from '../lib'
import { grad, hue, ring } from '../tokens'
import { useWorkout } from '../workoutStore'

export function Profile() {
  const { photo, setPhoto, go, toast } = useApp()
  const file = useRef<HTMLInputElement>(null)
  const w = useWorkout()
  const total = w.list.reduce((a, e) => a + e.sets, 0)
  const todayPct = total ? Math.round((w.doneSets / total) * 100) : 0
  const first = inbody[0]
  const last = inbody[inbody.length - 1]
  const week = weekCompletion.map((v, i) => (i === 5 ? todayPct : v))
  const trained = week.filter(v => v != null) as number[]
  const avg = Math.round(trained.reduce((a, b) => a + b, 0) / trained.length)

  const pick = async (f?: File) => {
    if (!f) return
    try {
      setPhoto(await readImage(f))
      toast('صورتك اتحدثت')
    } catch {
      toast('مقدرناش نقرا الصورة، جرّب صورة تانية')
    }
  }

  return (
    <>
      {/* Cover: the member's gym photo */}
      <div className="g rv relative -mx-1 overflow-hidden" style={{ borderRadius: 34 }}>
        <div className="relative aspect-[4/4.6] w-full">
          {photo ? (
            <img src={photo} alt={`صورة ${ME.name} في الجيم`} className="absolute inset-0 size-full object-cover" />
          ) : (
            <PhotoPlaceholder />
          )}
          <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, var(--m-photo-shade-top) 0%, transparent 30%, transparent 45%, var(--m-photo-shade) 100%)' }} />
          <button onClick={() => file.current?.click()} className="absolute top-4 left-4 flex items-center gap-1.5 rounded-full bg-(--m-photo-pill) px-3 py-2 text-xs font-semibold text-(--m-on-acc) backdrop-blur-md">
            <Icon name="camera" size={16} />{photo ? 'غيّر الصورة' : 'ضيف صورتك في الجيم'}
          </button>
          <input ref={file} type="file" accept="image/*" className="sr-only" aria-label="اختار صورة" onChange={e => pick(e.target.files?.[0])} />
          <div className="absolute inset-x-0 bottom-0 grid gap-2 p-5 text-(--m-on-acc)">
            <div className="flex items-center gap-2">
              <span className="rounded-full px-2.5 py-1 text-xs font-bold" style={{ background: grad('action') }}>مستوى {ME.level}</span>
              <span className="rounded-full bg-(--m-on-acc-fill) px-2.5 py-1 text-xs font-semibold backdrop-blur">عضو من مارس 2025</span>
            </div>
            <h1 className="text-[2.1rem] font-bold leading-tight"><Words text={ME.name} delay={200} /></h1>
            <p className="text-sm opacity-85">{ME.goal} · مع {ME.coach}</p>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-(--m-on-acc-fill)"><div className="h-full rounded-full bg-(--m-on-acc)" style={{ width: `${(ME.points / ME.nextLevelAt) * 100}%` }} /></div>
            <p className="text-xs opacity-80 tnum">{ME.points.toLocaleString('en-US')} / {ME.nextLevelAt.toLocaleString('en-US')} نقطة للمستوى {ME.level + 1}</p>
          </div>
        </div>
      </div>

      {/* Headline stats */}
      <div className="rv grid grid-cols-3 gap-2">
        {[
          { v: ME.streak, l: 'يوم ورا بعض', icon: 'flame' as const, c: hue('orange') },
          { v: 18, l: 'زيارة الشهر ده', icon: 'scan' as const, c: hue('cyan') },
          { v: 12, l: 'ترتيبك في الجيم', icon: 'trophy' as const, c: hue('gold'), pre: '#' },
        ].map(s => (
          <div key={s.l} className="g grid justify-items-center gap-1 px-2 py-3 text-center">
            <Icon name={s.icon} size={20} className="" />
            <b className="font-display text-2xl" style={{ color: s.c }}>{s.pre}<CountUp value={s.v} /></b>
            <span className="text-[11px] leading-tight text-mfg2">{s.l}</span>
          </div>
        ))}
      </div>

      {/* Daily workout percentage */}
      <Glass className="g-pad">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold">نسبة تمرينك كل يوم</h2>
            <p className="text-xs text-mfg2">قد إيه خلصت من خطة اليوم</p>
          </div>
          <div className="text-end"><b className="font-display text-2xl tnum">{avg}%</b><p className="text-[11px] text-mfg3">متوسط الأسبوع</p></div>
        </div>
        <div className="flex h-40 items-end gap-2.5" role="img" aria-label={week.map((v, i) => `${weekLabels[i]} ${v == null ? 'راحة' : v + '%'}`).join('، ')}>
          {week.map((v, i) => (
            <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
              <span className="text-[10px] font-semibold text-mfg2 tnum">{v == null ? '' : `${v}%`}</span>
              <div className="relative w-full flex-1 overflow-hidden rounded-[14px] bg-mfill">
                {v != null && (
                  <div className="grow-y absolute inset-x-0 bottom-0 rounded-[14px]" style={{ height: `${Math.max(v, 6)}%`, animationDelay: `${350 + i * 80}ms`, background: v >= 100 ? grad('good', 180) : i === 5 ? 'linear-gradient(180deg, var(--ring-move-1), var(--ring-move-2))' : grad('magenta', 180), boxShadow: 'inset 0 1px 1px rgb(255 255 255 / 0.5)' }} />
                )}
                {v == null && <span className="absolute inset-0 grid place-items-center text-[10px] text-mfg3 [writing-mode:vertical-rl]">راحة</span>}
              </div>
              <span className={`text-xs font-semibold ${i === 5 ? 'text-macc-ink' : 'text-mfg3'}`}>{weekLabels[i]}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-4 border-t border-mline pt-4">
          <Rings size={84} stroke={9} rings={[
            { value: todayPct, color: ring.move(), label: 'التمرين' },
            { value: 62, color: ring.time(), label: 'الدقايق' },
            { value: 80, color: ring.water(), label: 'المية' },
          ]} />
          <ul className="grid flex-1 gap-1 text-sm">
            <li className="flex justify-between"><span className="flex items-center gap-2"><i className="size-2.5 rounded-full bg-(--ring-move-2)" />التمرين</span><b className="tnum">{todayPct}%</b></li>
            <li className="flex justify-between"><span className="flex items-center gap-2"><i className="size-2.5 rounded-full bg-(--ring-time-2)" />43 من 70 دقيقة</span><b className="tnum">62%</b></li>
            <li className="flex justify-between"><span className="flex items-center gap-2"><i className="size-2.5 rounded-full bg-(--ring-water-2)" />2 من 2.5 لتر مية</span><b className="tnum">80%</b></li>
          </ul>
        </div>
        <Btn sm className="mt-3 w-full" onClick={() => go('workout')}>افتح تمرينة النهارده</Btn>
      </Glass>

      {/* InBody */}
      <Glass className="g-pad">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">InBody</h2>
          <span className="text-xs text-mfg3">آخر قياس 20 نوفمبر</span>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {[
            { l: 'الوزن', v: last.weight, d: last.weight - first.weight, u: 'كجم', good: 'down' },
            { l: 'الدهون', v: last.fat, d: last.fat - first.fat, u: '%', good: 'down' },
            { l: 'العضل', v: last.muscle, d: last.muscle - first.muscle, u: 'كجم', good: 'up' },
          ].map(m => {
            const ok = m.good === 'down' ? m.d < 0 : m.d > 0
            return (
              <div key={m.l} className="fill grid gap-0.5 p-3">
                <span className="text-xs text-mfg2">{m.l}</span>
                <b className="font-display text-xl"><CountUp value={m.v} digits={1} /><span className="text-xs font-normal text-mfg2"> {m.u}</span></b>
                <span className={`text-xs font-semibold tnum ${ok ? 'text-mgood' : 'text-mbad'}`} dir="ltr" style={{ textAlign: 'right' }}>{m.d > 0 ? '+' : ''}{m.d.toFixed(1)}</span>
              </div>
            )
          })}
        </div>
        <InbodyChart />
        <div className="mt-3">
          <p className="mb-1.5 text-xs text-mfg2">تكوين الجسم</p>
          <div className="flex h-3 overflow-hidden rounded-full">
            <span style={{ width: `${(last.muscle / last.weight) * 100}%`, background: 'var(--ring-water-2)' }} />
            <span style={{ width: `${last.fat}%`, background: 'var(--ring-time-2)' }} />
            <span className="flex-1" style={{ background: 'var(--m-fill-2)' }} />
          </div>
          <div className="mt-1.5 flex gap-4 text-[11px] text-mfg2">
            <span className="flex items-center gap-1"><i className="size-2 rounded-full bg-(--ring-water-2)" />عضل <span className="tnum">{Math.round((last.muscle / last.weight) * 100)}%</span></span>
            <span className="flex items-center gap-1"><i className="size-2 rounded-full bg-(--ring-time-2)" />دهون <span className="tnum">{last.fat}%</span></span>
            <span className="flex items-center gap-1"><i className="size-2 rounded-full bg-mfill" />مية وعظم وغيره</span>
          </div>
        </div>
      </Glass>

      {/* Progress photos */}
      <ProgressPhotos current={photo} />

      {/* Personal records */}
      <Glass className="g-pad">
        <h2 className="mb-1 text-lg font-bold">أرقامك القياسية</h2>
        <ul className="grid">
          {records.map(r => (
            <li key={r.lift} className="flex items-center gap-3 border-b border-mline py-2.5 last:border-0">
              <span className="grid size-10 place-items-center rounded-2xl bg-mfill"><Icon name="dumbbell" size={18} /></span>
              <span className="flex-1 font-semibold" dir="ltr" style={{ textAlign: 'right' }}>{r.lift}</span>
              <span className="text-sm text-mfg3 line-through tnum">{r.from}</span>
              <span className="font-display text-lg font-bold tnum">{r.to}<span className="text-xs font-normal text-mfg2"> {r.unit}</span></span>
              <span className="m-chip tnum" data-tone="good">+{Math.round(((r.to - r.from) / r.from) * 100)}%</span>
            </li>
          ))}
        </ul>
      </Glass>

      {/* Badges */}
      <Glass className="g-pad">
        <h2 className="mb-3 text-lg font-bold">الشارات</h2>
        <ul className="grid grid-cols-3 gap-3">
          {badges.map((b, i) => (
            <li key={b.id} className="grid justify-items-center gap-1.5 text-center">
              <span className="grid size-16 place-items-center rounded-full" style={b.got ? { background: `conic-gradient(from ${i * 60}deg, var(--g-spectrum), var(--ring-move-1))`, boxShadow: '0 10px 22px -12px var(--h-pink)' } : { background: 'var(--m-fill)' }}>
                <span className="grid size-[54px] place-items-center rounded-full" style={{ background: b.got ? 'var(--m-glass-thick)' : 'transparent' }}>
                  <Icon name={b.got ? (['star', 'medal', 'flame', 'target', 'trophy', 'users'] as const)[i] : 'lock'} size={24} className={b.got ? '' : 'text-mfg3'} />
                </span>
              </span>
              <span className={`text-[11px] font-semibold leading-tight ${b.got ? '' : 'text-mfg3'}`}>{b.name}</span>
            </li>
          ))}
        </ul>
      </Glass>

      {/* Account */}
      <Glass className="p-2">
        <ul>
          {[
            { l: 'الاشتراك والتجديد', i: 'card' as const, a: () => go('renew') },
            { l: 'ادعي صاحبك', i: 'gift' as const, a: () => go('invite') },
            { l: 'الكلاسات', i: 'calendar' as const, a: () => go('classes') },
            { l: 'تسجيل الخروج', i: 'logout' as const, a: () => toast('ده نموذج، مفيش تسجيل خروج') },
          ].map(x => (
            <li key={x.l}>
              <button onClick={x.a} className="flex w-full items-center gap-3 rounded-2xl p-3 text-start hover:bg-mfill">
                <Icon name={x.i} size={20} className="text-mfg2" />
                <span className="flex-1 font-semibold">{x.l}</span>
                <Icon name="chevron" size={18} className="text-mfg3" />
              </button>
            </li>
          ))}
        </ul>
      </Glass>
    </>
  )
}

function PhotoPlaceholder() {
  return (
    <svg viewBox="0 0 400 460" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden>
      <defs>
        <linearGradient id="pp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style={{ stopColor: 'var(--art-1)' }} /><stop offset="0.6" style={{ stopColor: 'var(--art-2)' }} /><stop offset="1" style={{ stopColor: 'var(--art-3)' }} /></linearGradient>
      </defs>
      <rect width="400" height="460" fill="url(#pp)" />
      {/* rack */}
      <g style={{ stroke: 'var(--m-on-acc)' }} strokeOpacity=".18" strokeWidth="10" strokeLinecap="round">
        <path d="M40 60v360M360 60v360M40 150h320" />
      </g>
      {/* silhouette lifting */}
      <g style={{ fill: 'var(--m-on-acc)' }} fillOpacity=".22">
        <circle cx="200" cy="170" r="34" />
        <path d="M150 230c0-20 22-30 50-30s50 10 50 30l-6 120h-88z" />
        <path d="M150 238 L95 150 L113 140 L170 222z M250 238 L305 150 L287 140 L230 222z" />
        <rect x="60" y="128" width="280" height="12" rx="6" />
        <rect x="52" y="104" width="22" height="60" rx="6" /><rect x="326" y="104" width="22" height="60" rx="6" />
        <path d="M160 350h34l-6 100h-26zM206 350h34l-2 100h-26z" />
      </g>
    </svg>
  )
}

function InbodyChart() {
  const W = 340, H = 150, P = { l: 6, r: 6, t: 16, b: 22 }
  const xs = (i: number) => P.l + (i * (W - P.l - P.r)) / (inbody.length - 1)
  const line = (vals: number[], min: number, max: number) => {
    const pts = vals.map((v, i) => [xs(i), P.t + (1 - (v - min) / (max - min)) * (H - P.t - P.b)] as const)
    return pts.reduce((d, [x, y], i) => {
      if (!i) return `M${x},${y}`
      const [px, py] = pts[i - 1]
      const cx = (px + x) / 2
      return `${d} C${cx},${py} ${cx},${y} ${x},${y}`
    }, '')
  }
  const weight = line(inbody.map(d => d.weight), 80, 91)
  const fat = line(inbody.map(d => d.fat), 18, 27)
  const muscle = line(inbody.map(d => d.muscle), 33, 38)
  return (
    <div className="mt-4" dir="ltr">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="الوزن والدهون والعضل من يونيو لنوفمبر: الوزن نزل 7.2 كجم، الدهون نزلت 5.6%، العضل زاد 2.9 كجم">
        {[0, 1, 2].map(i => <line key={i} x1={P.l} x2={W - P.r} y1={P.t + (i * (H - P.t - P.b)) / 2} y2={P.t + (i * (H - P.t - P.b)) / 2} stroke="var(--m-line)" strokeDasharray="3 5" />)}
        <path d={weight} pathLength={1} className="draw" fill="none" style={{ stroke: 'var(--ring-move-1)' }} strokeWidth="3" strokeLinecap="round" />
        <path d={fat} pathLength={1} className="draw" style={{ animationDelay: '600ms', stroke: 'var(--ring-time-2)' }} fill="none" strokeWidth="3" strokeLinecap="round" />
        <path d={muscle} pathLength={1} className="draw" style={{ animationDelay: '800ms', stroke: 'var(--ring-water-2)' }} fill="none" strokeWidth="3" strokeLinecap="round" />
        {inbody.map((d, i) => (
          <text key={d.date} x={xs(i)} y={H - 4} fontSize="10" textAnchor={i === 0 ? 'start' : i === inbody.length - 1 ? 'end' : 'middle'} fill="var(--m-fg3)">{d.label}</text>
        ))}
      </svg>
      <div className="mt-1 flex justify-end gap-4 text-[11px] text-mfg2" dir="rtl">
        <span className="flex items-center gap-1"><i className="h-[3px] w-3 rounded bg-(--ring-move-1)" />الوزن</span>
        <span className="flex items-center gap-1"><i className="h-[3px] w-3 rounded bg-(--ring-time-2)" />الدهون</span>
        <span className="flex items-center gap-1"><i className="h-[3px] w-3 rounded bg-(--ring-water-2)" />العضل</span>
      </div>
    </div>
  )
}

function ProgressPhotos({ current }: { current: string | null }) {
  const [before, setBefore] = useState<string | null>(() => {
    try { return localStorage.getItem('gymos-before') } catch { return null }
  })
  const input = useRef<HTMLInputElement>(null)
  const pick = async (f?: File) => {
    if (!f) return
    const d = await readImage(f, 480)
    setBefore(d)
    try { localStorage.setItem('gymos-before', d) } catch { /* full */ }
  }
  return (
    <Glass className="g-pad">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-bold">قبل وبعد</h2>
        <span className="m-chip" data-tone="good">−7.2 كجم</span>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Slot src={before} label="البداية" date="يونيو" onPick={() => input.current?.click()} />
        <Slot src={current} label="دلوقتي" date="ديسمبر" />
      </div>
      <input ref={input} type="file" accept="image/*" className="sr-only" aria-label="صورة البداية" onChange={e => pick(e.target.files?.[0])} />
      <p className="mt-2 text-xs text-mfg3">الصور دي ليك إنت بس، ومحدش في الجيم يشوفها غير لو شاركتها مع الكوتش.</p>
    </Glass>
  )
}

function Slot({ src, label, date, onPick }: { src: string | null; label: string; date: string; onPick?: () => void }) {
  return (
    <div className="relative aspect-[3/4] overflow-hidden rounded-[22px] bg-mfill">
      {src ? <img src={src} alt={label} className="absolute inset-0 size-full object-cover" /> : (
        <button onClick={onPick} className="absolute inset-0 grid place-items-center text-center text-xs text-mfg2" disabled={!onPick}>
          <span className="grid justify-items-center gap-1"><Icon name="camera" size={22} />{onPick ? 'ضيف صورة البداية' : 'ضيف صورتك فوق'}</span>
        </button>
      )}
      <span className="absolute inset-x-2 bottom-2 rounded-full bg-(--m-photo-pill) px-2 py-1 text-center text-[11px] font-semibold text-(--m-on-acc) backdrop-blur">{label} · {date}</span>
    </div>
  )
}
