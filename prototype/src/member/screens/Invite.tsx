import { useState, type FormEvent } from 'react'
import { Icon } from '../../components/Icon'
import { Btn, Chip, Face, Glass, ScreenHead } from '../kit'
import { useApp } from '../lib'

type Inv = { name: string; status: 'sent' | 'came' | 'joined' }

export function Invite() {
  const { back, toast } = useApp()
  const [list, setList] = useState<Inv[]>([
    { name: 'مروان خالد', status: 'came' },
    { name: 'زياد حمدي', status: 'joined' },
  ])
  const [name, setName] = useState('')
  const [err, setErr] = useState('')
  const left = 2 - list.filter(i => i.status === 'sent').length
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (name.trim().length < 3) return setErr('اكتب اسم صاحبك (3 حروف على الأقل)')
    if (left <= 0) return setErr('خلصت دعوات الشهر ده')
    setList(l => [{ name: name.trim(), status: 'sent' }, ...l])
    setName('')
    setErr('')
    toast('الدعوة اتبعتت على واتساب')
  }
  const tone = { sent: undefined, came: 'warn', joined: 'good' } as const
  const label = { sent: 'اتبعتت', came: 'جه اليوم المجاني', joined: 'اشترك · +500 نقطة' }

  return (
    <>
      <ScreenHead title="ادعي صاحبك" onBack={back} />
      <Glass hot className="g-pad overflow-hidden">
        <div className="flex items-center gap-4">
          <div className="min-w-0 flex-1">
            <h2 className="text-2xl font-bold leading-snug">اتمرنوا سوا يوم ببلاش</h2>
            <p className="sub mt-1 text-sm">لو صاحبك اشترك، تاخد <b>500 نقطة</b> و<b>أسبوع زيادة</b> على اشتراكك.</p>
          </div>
          <svg width="92" height="92" viewBox="0 0 92 92" aria-hidden className="shrink-0">
            <rect x="14" y="38" width="64" height="44" rx="10" style={{ fill: 'var(--m-on-acc-fill)', stroke: 'var(--m-on-acc)' }} strokeOpacity=".6" />
            <rect x="10" y="28" width="72" height="16" rx="7" style={{ fill: 'var(--m-on-acc-fill)', stroke: 'var(--m-on-acc)' }} strokeOpacity=".7" />
            <path d="M46 28v54" style={{ stroke: 'var(--m-on-acc)' }} strokeWidth="5" />
            <path d="M46 28c-6-14-24-16-22-4 2 8 22 4 22 4zm0 0c6-14 24-16 22-4-2 8-22 4-22 4z" fill="none" style={{ stroke: 'var(--m-on-acc)' }} strokeWidth="4" strokeLinejoin="round" />
          </svg>
        </div>
      </Glass>
      <Glass className="g-pad">
        <form onSubmit={submit} className="grid gap-3">
          <label htmlFor="inv-name" className="font-semibold">اسم صاحبك</label>
          <input id="inv-name" value={name} onChange={e => setName(e.target.value)} className="m-input" placeholder="مثلًا: محمد علي" />
          {err && <p className="text-sm text-mbad">{err}</p>}
          <p className="text-xs text-mfg2">الدعوة صالحة 7 أيام · فاضل لك <b className="tnum">{Math.max(0, left)}</b> دعوة الشهر ده</p>
          <Btn solid type="submit"><Icon name="whatsapp" size={18} />ابعت على واتساب</Btn>
        </form>
      </Glass>
      <Glass className="g-pad">
        <h2 className="mb-2 font-bold">دعواتك</h2>
        <ul className="grid">
          {list.map((i, k) => (
            <li key={i.name + k} className="flex items-center gap-3 border-b border-mline py-3 last:border-0">
              <Face name={i.name} size={38} />
              <span className="flex-1 font-semibold">{i.name}</span>
              <Chip tone={tone[i.status]}>{label[i.status]}</Chip>
            </li>
          ))}
        </ul>
      </Glass>
    </>
  )
}
