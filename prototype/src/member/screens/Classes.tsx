import { useState } from 'react'
import { classes } from '../data'
import { ScreenHead } from '../kit'
import { useApp } from '../lib'
import { grad } from '../tokens'
import { ClassCard } from './Home'

const days = ['النهارده', 'بكرة', 'الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس']
const dates = [4, 5, 6, 7, 8, 9, 10]
const kinds = ['الكل', 'كارديو', 'قوة', 'مرونة']

export function Classes() {
  const { back } = useApp()
  const [day, setDay] = useState(0)
  const [kind, setKind] = useState('الكل')
  const list = classes.filter(c => c.day === day && (kind === 'الكل' || c.kind === kind))
  return (
    <>
      <ScreenHead title="الكلاسات" sub="احجز مكانك، والإلغاء متاح لحد ساعتين قبل الكلاس" onBack={back} />
      <div className="rv m-hscroll" role="radiogroup" aria-label="اليوم">
        {days.map((d, i) => (
          <button
            key={d}
            role="radio"
            aria-checked={day === i}
            onClick={() => setDay(i)}
            className={`grid w-[62px] justify-items-center gap-0.5 rounded-[22px] py-2.5 transition ${day === i ? 'text-(--m-on-acc)' : 'g text-mfg2'}`}
            style={day === i ? { background: grad('ember', 160), boxShadow: '0 12px 22px -12px var(--h-orange)' } : undefined}
          >
            <span className="text-[11px]">{i < 2 ? d : d.slice(0, 5)}</span>
            <span className="font-display text-xl font-bold tnum">{dates[i]}</span>
          </button>
        ))}
      </div>
      <div className="rv flex gap-2 overflow-x-auto" role="radiogroup" aria-label="النوع">
        {kinds.map(k => (
          <button key={k} role="radio" aria-checked={kind === k} onClick={() => setKind(k)} className="m-pill">{k}</button>
        ))}
      </div>
      {list.length === 0 ? (
        <div className="g g-pad rv grid justify-items-center gap-1 py-10 text-center">
          <p className="font-semibold">مفيش كلاسات {kind !== 'الكل' ? kind : ''} اليوم ده</p>
          <p className="text-sm text-mfg2">جرّب يوم تاني أو نوع تاني</p>
        </div>
      ) : (
        list.map(c => (
          <div key={c.id} className="rv">
            <ClassCard c={c} wide />
          </div>
        ))
      )}
    </>
  )
}
