import { useState, type FormEvent } from 'react'
import { Icon } from '../components/Icon'
import { Avatar, Badge, Button, Card, CardTitle, Empty, Field, inputCls } from '../components/ui'
import { branches, checkinsToday, members, type Member } from '../data/mock'
import { daysLeft, fmtDate, money, statusMeta } from '../lib/format'

type Entry = { name: string; time: string; ok: boolean }

export function Reception() {
  const [query, setQuery] = useState('')
  const [current, setCurrent] = useState<Member | null>(members[1])
  const [notFound, setNotFound] = useState(false)
  const [log, setLog] = useState<Entry[]>(checkinsToday)
  const [online, setOnline] = useState(true)
  const [inside, setInside] = useState(61)
  const [queued, setQueued] = useState(0)
  const [guestOpen, setGuestOpen] = useState(false)

  const now = () => new Intl.DateTimeFormat('ar-EG', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Africa/Cairo' }).format(new Date())

  const lookup = (q: string) => {
    const s = q.trim().toLowerCase()
    if (!s) return
    const m = members.find(x => x.code.toLowerCase() === s || x.code.toLowerCase().endsWith(s) || x.phone.replaceAll(' ', '').includes(s.replaceAll(' ', '')) || x.name.includes(q.trim()))
    setCurrent(m ?? null)
    setNotFound(!m)
  }

  const allowed = current && (current.status === 'active' || current.status === 'expiring') && current.dueAmount === 0

  const admit = () => {
    if (!current) return
    setLog(l => [{ name: current.name, time: now(), ok: !!allowed }, ...l].slice(0, 12))
    if (allowed) {
      setInside(n => n + 1)
      if (!online) setQueued(q => q + 1)
    }
  }

  const cap = branches[0].capacity
  const pct = Math.round((inside / cap) * 100)

  return (
    <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
      <div className="grid gap-4 content-start min-w-0">
        <Card>
          <form className="flex flex-wrap items-end gap-2" onSubmit={e => { e.preventDefault(); lookup(query) }}>
            <div className="min-w-0 basis-full sm:basis-0 flex-1">
              <Field id="scan" label="اعمل Scan للـQR أو اكتب الكود / الموبايل / الاسم">
                <input id="scan" autoFocus value={query} onChange={e => setQuery(e.target.value)} placeholder="GX-10421 أو 0102345…" className={inputCls} dir="auto" />
              </Field>
            </div>
            <Button type="submit"><Icon name="search" size={18} />بحث</Button>
            <Button type="button" variant="secondary" onClick={() => setGuestOpen(true)}><Icon name="plus" size={18} />ضيف / عميل جديد</Button>
          </form>
          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            <span className="text-muted">جرّب Scan:</span>
            {members.slice(1, 5).map(m => (
              <button key={m.id} onClick={() => { setQuery(m.code); lookup(m.code) }} className="rounded-full border border-line px-2.5 py-1 cursor-pointer hover:border-accent num">{m.code}</button>
            ))}
          </div>
        </Card>

        {notFound && <Empty title="مفيش عضو بالبيانات دي" hint="اتأكد من الكود أو سجّله كعميل جديد" />}
        {current && !notFound && <Profile m={current} allowed={!!allowed} onAdmit={admit} />}
      </div>

      <div className="grid gap-4 content-start min-w-0">
        <Card>
          <CardTitle action={
            <button onClick={() => setOnline(o => !o)} className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold cursor-pointer ${online ? 'bg-good-soft text-good' : 'bg-warn-soft text-warn'}`} aria-pressed={!online}>
              <Icon name={online ? 'wifi' : 'wifiOff'} size={14} />{online ? 'متصل' : 'Offline'}
            </button>
          }>الفرع دلوقتي · {branches[0].name}</CardTitle>
          <div className="flex items-end justify-between">
            <div>
              <p className="font-display text-4xl font-bold num">{inside}</p>
              <p className="text-sm text-muted num">جوه الجيم من {cap}</p>
            </div>
            <Badge tone={pct < 40 ? 'good' : pct < 70 ? 'warn' : 'bad'} dot>{pct}%</Badge>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface-2"><div className="h-full bg-accent transition-all" style={{ width: `${pct}%` }} /></div>
          {!online && <p className="mt-3 rounded-lg bg-warn-soft p-2 text-xs text-warn">الدخول بيتسجل على الجهاز ({queued} عملية مستنية) وهيتزامن أول ما النت يرجع.</p>}
        </Card>

        <Card>
          <CardTitle>دخول النهارده</CardTitle>
          <ul className="grid gap-2">
            {log.map((e, i) => (
              <li key={i} className="flex items-center gap-3 text-sm">
                <span className={`grid size-7 place-items-center rounded-full ${e.ok ? 'bg-good-soft text-good' : 'bg-bad-soft text-bad'}`}><Icon name={e.ok ? 'check' : 'x'} size={14} /></span>
                <span className="flex-1 truncate">{e.name}</span>
                <span className="text-muted num">{e.time}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {guestOpen && <GuestDialog onClose={() => setGuestOpen(false)} onSave={n => { setLog(l => [{ name: `ضيف: ${n}`, time: now(), ok: true }, ...l]); setInside(x => x + 1); setGuestOpen(false) }} />}
    </div>
  )
}

function Profile({ m, allowed, onAdmit }: { m: Member; allowed: boolean; onAdmit: () => void }) {
  const st = statusMeta[m.status]
  const left = daysLeft(m.endDate)
  const banner = allowed ? (m.status === 'expiring' ? 'warn' : 'good') : 'bad'
  const bannerText = allowed
    ? m.status === 'expiring' ? `مسموح بالدخول · الاشتراك بيخلص بعد ${left} يوم، اعرض عليه التجديد` : 'مسموح بالدخول'
    : m.dueAmount > 0 ? `ممنوع الدخول · عليه ${money(m.dueAmount)}` : m.status === 'frozen' ? 'الاشتراك متجمد · فك التجميد الأول' : 'ممنوع الدخول · الاشتراك منتهي'
  const bannerCls = { good: 'bg-good text-bg', warn: 'bg-warn text-bg', bad: 'bg-bad text-bg' }[banner]
  return (
    <Card className="overflow-hidden p-0 sm:p-0 rise" key={m.id}>
      <div className={`flex items-center gap-2 px-5 py-3 font-semibold ${bannerCls}`}>
        <Icon name={allowed ? 'check' : 'x'} size={20} />{bannerText}
      </div>
      <div className="grid gap-4 p-5">
        <div className="flex flex-wrap items-center gap-4">
          <Avatar name={m.name} size={72} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-2xl font-bold">{m.name}</h2>
              <Badge tone={st.tone} dot>{st.label}</Badge>
              {m.birthdayToday && <Badge tone="accent"><Icon name="cake" size={12} />عيد ميلاده النهارده</Badge>}
            </div>
            <p className="text-sm text-muted num"><span dir="ltr">{m.code}</span> · <span dir="ltr">{m.phone}</span> · {m.branch}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ['الباقة', m.plan],
            ['بيخلص', fmtDate(m.endDate)],
            ['زيارات آخر 30 يوم', String(m.visits30)],
            ['الكوتش', m.coach ?? 'من غير كوتش'],
          ].map(([k, v]) => (
            <div key={k} className="rounded-xl bg-surface-2 p-3">
              <p className="text-xs text-muted">{k}</p>
              <p className="font-semibold num">{v}</p>
            </div>
          ))}
        </div>
        {m.churnRisk >= 40 && (
          <p className="rounded-xl border border-warn/40 bg-warn-soft p-3 text-sm text-warn">
            احتمال إنه ميجددش: <b>{m.churnRisk}%</b>. حضوره قل، اقترح عليه سيشن مجانية مع كوتش أو عرض التجديد.
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          <Button onClick={onAdmit} disabled={!allowed} className="h-12 px-6 text-base"><Icon name="check" size={18} />سجّل الدخول</Button>
          <Button variant="secondary" className="h-12"><Icon name="card" size={18} />تجديد / تحصيل</Button>
          {!allowed && <Button variant="ghost" onClick={onAdmit} className="h-12">سجّل محاولة دخول مرفوضة</Button>}
        </div>
      </div>
    </Card>
  )
}

function GuestDialog({ onClose, onSave }: { onClose: () => void; onSave: (name: string) => void }) {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [source, setSource] = useState('دعوة من عضو')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const er: Record<string, string> = {}
    if (name.trim().length < 3) er.name = 'الاسم مطلوب'
    if (!/^01[0125]\d{8}$/.test(phone.replaceAll(' ', ''))) er.phone = 'رقم موبايل مصري صحيح (11 رقم يبدأ بـ01)'
    setErrors(er)
    if (Object.keys(er).length === 0) onSave(name.trim())
  }
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/40 p-4" role="dialog" aria-modal="true" aria-labelledby="guest-title" onKeyDown={e => e.key === 'Escape' && onClose()}>
      <form onSubmit={submit} className="grid w-full max-w-md gap-4 rounded-2xl border border-line bg-surface p-5 shadow-xl rise">
        <h2 id="guest-title" className="text-lg font-bold">ضيف أو عميل جديد</h2>
        <Field id="g-name" label="الاسم" error={errors.name}><input id="g-name" autoFocus value={name} onChange={e => setName(e.target.value)} className={inputCls} /></Field>
        <Field id="g-phone" label="الموبايل" error={errors.phone}><input id="g-phone" inputMode="tel" dir="ltr" value={phone} onChange={e => setPhone(e.target.value)} placeholder="01xxxxxxxxx" className={inputCls} /></Field>
        <Field id="g-source" label="عرف عننا منين">
          <div className="flex flex-wrap gap-2">
            {['دعوة من عضو', 'Walk-in', 'إنستجرام', 'فيسبوك'].map(s => (
              <button type="button" key={s} onClick={() => setSource(s)} aria-pressed={source === s} className={`rounded-full border px-3 py-1 text-sm cursor-pointer ${source === s ? 'border-accent bg-accent-soft text-accent' : 'border-line text-muted'}`}>{s}</button>
            ))}
          </div>
        </Field>
        <p className="text-xs text-muted">هيتسجل كعميل محتمل عند السيلز تلقائيًا.</p>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>إلغاء</Button>
          <Button type="submit">سجّل ودخّله</Button>
        </div>
      </form>
    </div>
  )
}
