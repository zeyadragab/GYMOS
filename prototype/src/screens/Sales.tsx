import { useMemo, useState } from 'react'
import { Icon } from '../components/Icon'
import { Badge, Button, Card, CardTitle, Empty, Segmented, inputCls } from '../components/ui'
import { leads as seedLeads, members, type Lead, type LeadStage } from '../data/mock'
import { daysLeft, downloadCsv, fmtDate, money, riskLabel, riskTone, statusMeta } from '../lib/format'

const stages: { id: LeadStage; label: string }[] = [
  { id: 'new', label: 'عميل جديد' },
  { id: 'visit', label: 'زار الجيم' },
  { id: 'trial', label: 'يوم تجربة' },
  { id: 'won', label: 'اشترك' },
]

type SortKey = 'days' | 'risk' | 'due'

export function Sales() {
  const [view, setView] = useState<'pipeline' | 'renewals'>('renewals')
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">السيلز</h1>
          <p className="text-sm text-muted">دينا · تارجت الشهر 45 اشتراك · اتحقق 31</p>
        </div>
        <Segmented label="العرض" value={view} onChange={setView} options={[{ value: 'renewals', label: 'التجديدات' }, { value: 'pipeline', label: 'العملاء المحتملين' }]} />
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuenow={31} aria-valuemax={45} aria-label="التارجت"><div className="h-full bg-good" style={{ width: `${(31 / 45) * 100}%` }} /></div>
      {view === 'renewals' ? <Renewals /> : <Pipeline />}
    </div>
  )
}

function Renewals() {
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState<'all' | 'soon' | 'expired' | 'risk'>('all')
  const [sort, setSort] = useState<SortKey>('days')
  const [called, setCalled] = useState<Record<string, boolean>>({})

  const rows = useMemo(() => {
    let r = members.filter(m => m.status !== 'frozen')
    if (q.trim()) r = r.filter(m => m.name.includes(q.trim()) || m.code.toLowerCase().includes(q.trim().toLowerCase()) || m.phone.replaceAll(' ', '').includes(q.replaceAll(' ', '')))
    if (filter === 'soon') r = r.filter(m => daysLeft(m.endDate) >= 0 && daysLeft(m.endDate) <= 10)
    if (filter === 'expired') r = r.filter(m => daysLeft(m.endDate) < 0)
    if (filter === 'risk') r = r.filter(m => m.churnRisk >= 40)
    const key = { days: (m: typeof r[0]) => daysLeft(m.endDate), risk: (m: typeof r[0]) => -m.churnRisk, due: (m: typeof r[0]) => -m.dueAmount }[sort]
    return [...r].sort((a, b) => key(a) - key(b))
  }, [q, filter, sort])

  const exportCsv = () =>
    downloadCsv('renewals.csv', [
      ['الكود', 'الاسم', 'الموبايل', 'الباقة', 'ينتهي', 'الأيام المتبقية', 'المديونية', 'خطر الترك %'],
      ...rows.map(m => [m.code, m.name, m.phone, m.plan, m.endDate, daysLeft(m.endDate), m.dueAmount, m.churnRisk]),
    ])

  return (
    <Card>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative min-w-0 flex-1 basis-56">
          <Icon name="search" size={16} className="pointer-events-none absolute top-1/2 start-3 -translate-y-1/2 text-muted" />
          <label htmlFor="r-search" className="sr-only">بحث</label>
          <input id="r-search" value={q} onChange={e => setQ(e.target.value)} placeholder="بحث بالاسم أو الكود أو الموبايل" className={`${inputCls} ps-9`} />
        </div>
        <Segmented label="فلتر" value={filter} onChange={setFilter} options={[{ value: 'all', label: 'الكل' }, { value: 'soon', label: 'خلال 10 أيام' }, { value: 'expired', label: 'منتهي' }, { value: 'risk', label: 'معرضين يسيبوا' }]} />
        <Segmented label="ترتيب" value={sort} onChange={setSort} options={[{ value: 'days', label: 'الأقرب' }, { value: 'risk', label: 'الخطر' }, { value: 'due', label: 'المديونية' }]} />
        <Button variant="secondary" size="sm" onClick={exportCsv}><Icon name="download" size={16} />Excel</Button>
      </div>
      {rows.length === 0 ? (
        <Empty title="مفيش نتايج" hint="غيّر البحث أو الفلتر" />
      ) : (
        <div className="scroll-x">
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="border-b border-line text-xs text-muted">
                {['العضو', 'الباقة', 'الحالة', 'ينتهي', 'مديونية', 'خطر الترك', 'العرض المقترح', ''].map(h => <th key={h} className="py-2 text-start font-medium">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map(m => {
                const d = daysLeft(m.endDate)
                const offer = m.churnRisk >= 70 ? 'سيشن PT مجانية + خصم 10%' : m.churnRisk >= 40 ? 'أسبوع زيادة لو جدد 3 شهور' : 'رقّي لسنة ووفر 17%'
                return (
                  <tr key={m.id} className="border-b border-line last:border-0">
                    <td className="py-3">
                      <p className="font-semibold">{m.name}</p>
                      <p className="text-xs text-muted num" dir="ltr" style={{ textAlign: 'right' }}>{m.phone}</p>
                    </td>
                    <td>{m.plan}</td>
                    <td><Badge tone={statusMeta[m.status].tone} dot>{statusMeta[m.status].label}</Badge></td>
                    <td className="num">{fmtDate(m.endDate)}<span className={`block text-xs ${d < 0 ? 'text-bad' : 'text-muted'}`}>{d < 0 ? `من ${-d} يوم` : `بعد ${d} يوم`}</span></td>
                    <td className="num">{m.dueAmount ? money(m.dueAmount) : '—'}</td>
                    <td><Badge tone={riskTone(m.churnRisk)}>{riskLabel(m.churnRisk)} {m.churnRisk}%</Badge></td>
                    <td className="text-xs">{offer}</td>
                    <td>
                      {called[m.id] ? (
                        <Badge tone="good"><Icon name="check" size={12} />اتكلم</Badge>
                      ) : (
                        <div className="flex gap-1">
                          <Button size="sm" variant="secondary" aria-label={`واتساب ${m.name}`} onClick={() => setCalled(c => ({ ...c, [m.id]: true }))}><Icon name="whatsapp" size={16} /></Button>
                          <Button size="sm" variant="secondary" aria-label={`اتصال ${m.name}`} onClick={() => setCalled(c => ({ ...c, [m.id]: true }))}><Icon name="phone" size={16} /></Button>
                        </div>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  )
}

function Pipeline() {
  const [list, setList] = useState<Lead[]>(seedLeads)
  const move = (id: string, dir: 1 | -1) =>
    setList(l => l.map(x => {
      if (x.id !== id) return x
      const i = stages.findIndex(s => s.id === x.stage) + dir
      return i < 0 || i >= stages.length ? x : { ...x, stage: stages[i].id, days: 0 }
    }))
  return (
    <div className="scroll-x">
      <div className="grid min-w-[880px] grid-cols-4 gap-3">
        {stages.map((s, si) => {
          const items = list.filter(l => l.stage === s.id)
          return (
            <section key={s.id} className="grid content-start gap-2 rounded-2xl bg-surface-2 p-3" aria-label={s.label}>
              <CardTitle action={<Badge tone={s.id === 'won' ? 'good' : 'muted'}>{items.length}</Badge>}>{s.label}</CardTitle>
              {items.length === 0 && <p className="rounded-xl border border-dashed border-line p-4 text-center text-xs text-muted">مفيش عملاء هنا</p>}
              {items.map(l => (
                <article key={l.id} className="grid gap-2 rounded-xl border border-line bg-surface p-3 rise">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold">{l.name}</p>
                    {l.days >= 3 && s.id !== 'won' && <Badge tone="warn">{l.days} أيام</Badge>}
                  </div>
                  <p className="text-xs text-muted">{l.note}</p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge tone={l.source === 'دعوة من عضو' ? 'accent' : 'brand'}>{l.source}</Badge>
                    <span className="text-xs text-muted">مسؤول: {l.owner}</span>
                  </div>
                  {s.id !== 'won' && (
                    <div className="flex gap-1">
                      {si > 0 && <Button size="sm" variant="ghost" onClick={() => move(l.id, -1)} aria-label="رجّعه مرحلة">→</Button>}
                      <Button size="sm" variant="secondary" className="flex-1" onClick={() => move(l.id, 1)}>انقله لـ{stages[si + 1].label}</Button>
                    </div>
                  )}
                </article>
              ))}
            </section>
          )
        })}
      </div>
    </div>
  )
}
