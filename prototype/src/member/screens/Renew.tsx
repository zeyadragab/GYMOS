import { useState } from 'react'
import { Icon } from '../../components/Icon'
import { ME, plans } from '../data'
import { Btn, Glass, ScreenHead } from '../kit'
import { fmt, useApp } from '../lib'
import { grad, hue, type HueName } from '../tokens'

type Pay = 'wallet' | 'instapay' | 'card' | 'fawry' | 'installments'
const pays: { id: Pay; title: string; sub: string; hue: HueName }[] = [
  { id: 'wallet', title: 'محفظة موبايل', sub: 'فودافون كاش، اتصالات، أورانج', hue: 'rose' },
  { id: 'instapay', title: 'InstaPay', sub: 'تحويل، وبنأكد خلال دقايق', hue: 'violet' },
  { id: 'card', title: 'كارت بنكي', sub: 'Visa · Mastercard · Meeza', hue: 'blue' },
  { id: 'fawry', title: 'فوري', sub: 'كود تدفع بيه من أي فرع', hue: 'amber' },
  { id: 'installments', title: 'تقسيط', sub: 'على 3 أو 6 شهور', hue: 'emerald' },
]

export function Renew() {
  const { back, toast, celebrate } = useApp()
  const [plan, setPlan] = useState('m3')
  const [pay, setPay] = useState<Pay>('wallet')
  const [step, setStep] = useState<'pick' | 'paying' | 'done'>('pick')
  const p = plans.find(x => x.id === plan)!

  if (step === 'done')
    return (
      <div className="grid min-h-[600px] content-center justify-items-center gap-4 text-center">
        <span className="pop grid size-24 place-items-center rounded-full text-(--m-on-acc)" style={{ background: grad('good'), boxShadow: '0 20px 40px -16px var(--m-good)' }}>
          <Icon name="check" size={48} />
        </span>
        <h1 className="rv text-3xl font-bold">اتجدد اشتراكك</h1>
        <p className="rv text-mfg2">باقة {p.name} · {fmt(p.price)} ج.م<br />الإيصال اتبعت على واتساب</p>
        <div className="rv"><Btn solid onClick={back}>رجوع للرئيسية</Btn></div>
      </div>
    )

  return (
    <>
      <ScreenHead title="اشتراكك" onBack={back} />
      <Glass hot className="g-pad overflow-hidden">
        <p className="sub text-xs">الباقة الحالية</p>
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold">{ME.plan}</h2>
            <p className="sub text-sm">{ME.branch} · بيخلص 1 يناير</p>
          </div>
          <p className="font-display text-5xl font-bold leading-none tnum">28<span className="text-base font-semibold"> يوم</span></p>
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-(--m-on-acc-fill)"><div className="h-full w-[69%] rounded-full bg-(--m-on-acc)" /></div>
        <div className="mt-4 flex gap-2">
          <button onClick={() => toast('طلب التجميد اتبعت للريسبشن')} className="flex items-center gap-1.5 rounded-full bg-(--m-on-acc-fill) px-3 py-1.5 text-xs font-semibold"><Icon name="snow" size={14} />تجميد</button>
          <button className="flex items-center gap-1.5 rounded-full bg-(--m-on-acc-fill) px-3 py-1.5 text-xs font-semibold"><Icon name="list" size={14} />المدفوعات</button>
        </div>
      </Glass>

      <h2 className="rv text-lg font-bold">جدّد أو رقّي</h2>
      <div className="rv m-hscroll" role="radiogroup" aria-label="الباقة">
        {plans.map(x => {
          const on = plan === x.id
          return (
            <button key={x.id} role="radio" aria-checked={on} onClick={() => setPlan(x.id)} className="g relative w-[150px] p-4 text-start transition" style={on ? { boxShadow: '0 0 0 2px var(--m-acc), var(--m-shadow)', transform: 'translateY(-3px)' } : undefined}>
              {x.tag && <span className="m-chip mb-2" data-tone="acc">{x.tag}</span>}
              <p className="font-semibold">{x.name}</p>
              <p className="font-display text-2xl font-bold tnum">{fmt(x.price)}</p>
              <p className="text-xs text-mfg2 tnum">{fmt(Math.round(x.price / x.months))} ج.م / شهر</p>
              {on && <span className="pop absolute top-3 left-3 grid size-6 place-items-center rounded-full text-(--m-on-acc)" style={{ background: 'var(--m-acc)' }}><Icon name="check" size={14} /></span>}
            </button>
          )
        })}
      </div>

      <h2 className="rv text-lg font-bold">هتدفع إزاي؟</h2>
      <Glass className="p-2">
        <ul role="radiogroup" aria-label="طريقة الدفع">
          {pays.map(x => {
            const on = pay === x.id
            return (
              <li key={x.id}>
                <button role="radio" aria-checked={on} onClick={() => setPay(x.id)} className={`flex w-full items-center gap-3 rounded-[20px] p-3 text-start transition ${on ? 'bg-mfill' : ''}`}>
                  <span className="grid size-10 place-items-center rounded-2xl text-sm font-bold text-(--m-on-acc)" style={{ background: hue(x.hue) }}>{x.title[0]}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{x.title}</span>
                    <span className="block text-xs text-mfg2">{x.sub}</span>
                  </span>
                  <span className="grid size-6 place-items-center rounded-full border-2" style={{ borderColor: on ? 'var(--m-acc)' : 'var(--m-fg3)' }}>
                    {on && <span className="pop size-3 rounded-full" style={{ background: 'var(--m-acc)' }} />}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </Glass>
      <div className="rv">
        <Btn solid className="h-14 w-full text-base" disabled={step === 'paying'} onClick={() => { setStep('paying'); setTimeout(() => { setStep('done'); celebrate() }, 1000) }}>
          {step === 'paying' ? 'جاري الدفع…' : `ادفع ${fmt(p.price)} ج.م`}
        </Btn>
      </div>
    </>
  )
}
