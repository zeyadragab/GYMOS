import { useState, type FormEvent } from 'react'
import { Icon } from '../components/Icon'
import { Avatar, Badge, Button, Card, CardTitle, Empty, Field, inputCls, Segmented } from '../components/ui'
import { comp, compStatus, leaderboard, ruleMeta, useComp, type RuleKey } from '../member/store'
import { grad, type GradName } from '../member/tokens'

const hues: GradName[] = ['ember', 'cool', 'teal', 'gold']

export function ChallengesAdmin() {
  const s = useComp(x => x)
  const [tab, setTab] = useState<'review' | 'list' | 'new'>('review')
  const pending = s.subs.filter(x => x.status === 'pending')
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">التحديات</h1>
          <p className="text-sm text-muted">اعمل تحدي للأعضاء، وراجع الفيديوهات قبل ما النقط تتحسب</p>
        </div>
        <Segmented label="العرض" value={tab} onChange={setTab} options={[{ value: 'review', label: `المراجعة (${pending.length})` }, { value: 'list', label: 'التحديات' }, { value: 'new', label: 'تحدي جديد' }]} />
      </div>
      {tab === 'review' && <Review />}
      {tab === 'list' && (
        <div className="grid gap-4 md:grid-cols-2">
          {s.comps.map(c => {
            const st = compStatus(c)
            const board = leaderboard(s, c)
            return (
              <Card key={c.id} className="overflow-hidden p-0 sm:p-0">
                <div className="p-4 text-white" style={{ background: grad(c.hue) }}>
                  <div className="flex items-center justify-between text-xs"><span>{c.startsOn} ← {c.endsOn}</span><span>من {c.createdBy}</span></div>
                  <h3 className="mt-1 text-lg font-bold">{c.title}</h3>
                  <p className="text-sm opacity-90">{c.prize}</p>
                </div>
                <div className="grid gap-3 p-4">
                  <div className="flex flex-wrap gap-2">
                    <Badge tone={st === 'live' ? 'good' : st === 'soon' ? 'brand' : 'muted'} dot>{st === 'live' ? 'جاري' : st === 'soon' ? 'لسه هيبدأ' : 'خلص'}</Badge>
                    <Badge>{board.length} مشترك</Badge>
                    {(Object.keys(c.rules) as RuleKey[]).map(k => <Badge key={k} tone="accent">{ruleMeta[k].label} +{c.rules[k]}</Badge>)}
                  </div>
                  <ol className="grid gap-1.5 text-sm">
                    {board.slice(0, 3).map(r => (
                      <li key={r.id} className="flex items-center gap-2"><span className="w-5 font-bold text-muted">{r.rank}</span><Avatar name={r.name} size={26} /><span className="flex-1">{r.name}</span><b className="num">{r.points}</b></li>
                    ))}
                    {board.length === 0 && <li className="text-muted">لسه محدش اشترك</li>}
                  </ol>
                </div>
              </Card>
            )
          })}
        </div>
      )}
      {tab === 'new' && <NewChallenge onDone={() => setTab('list')} />}
    </div>
  )
}

function Review() {
  const s = useComp(x => x)
  const [filter, setFilter] = useState<'pending' | 'done'>('pending')
  const rows = s.subs.filter(x => (filter === 'pending' ? x.status === 'pending' : x.status !== 'pending'))
  return (
    <Card>
      <CardTitle action={<Segmented label="فلتر" value={filter} onChange={setFilter} options={[{ value: 'pending', label: 'مستنية' }, { value: 'done', label: 'اتراجعت' }]} />}>فيديوهات الأعضاء</CardTitle>
      {rows.length === 0 ? (
        <Empty title={filter === 'pending' ? 'مفيش فيديوهات مستنية' : 'لسه مفيش مراجعات'} hint="أول ما عضو يرفع فيديو هيظهر هنا" />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {rows.map(x => {
            const c = s.comps.find(cc => cc.id === x.compId)
            return (
              <li key={x.id} className="grid gap-3 rounded-2xl border border-line p-3">
                {x.videoUrl ? (
                  <video src={x.videoUrl} controls className="aspect-video w-full rounded-xl bg-black object-cover" />
                ) : (
                  <div className="grid aspect-video place-items-center rounded-xl text-white" style={{ background: c && grad(c.hue) }}>
                    <span className="grid size-12 place-items-center rounded-full bg-black/30"><Icon name="play" size={22} /></span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Avatar name={x.memberName} size={32} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{x.memberName}</p>
                    <p className="truncate text-xs text-muted">{c?.title} · {c?.videoTask}</p>
                  </div>
                </div>
                <p className="text-sm">النتيجة اللي كتبها: <b>{x.note}</b></p>
                {x.status === 'pending' ? (
                  <div className="flex gap-2">
                    <Button size="sm" className="flex-1" onClick={() => comp.review(x.id, true, 'كابتن محمود')}><Icon name="check" size={16} />اقبل +{x.points}</Button>
                    <Button size="sm" variant="danger" onClick={() => comp.review(x.id, false, 'كابتن محمود')}>ارفض</Button>
                  </div>
                ) : (
                  <Badge tone={x.status === 'approved' ? 'good' : 'bad'}>{x.status === 'approved' ? `اتقبل · ${x.reviewer ?? ''}` : 'اترفض'}</Badge>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}

function NewChallenge({ onDone }: { onDone: () => void }) {
  const [title, setTitle] = useState('')
  const [tagline, setTagline] = useState('')
  const [prize, setPrize] = useState('')
  const [startsOn, setStart] = useState('2026-12-10')
  const [endsOn, setEnd] = useState('2026-12-24')
  const [videoTask, setVideoTask] = useState('')
  const [hue, setHue] = useState(0)
  const [rules, setRules] = useState<Partial<Record<RuleKey, number>>>({ visit: 10, checklist: 20 })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const toggle = (k: RuleKey) => setRules(r => { const n = { ...r }; if (k in n) delete n[k]; else n[k] = { visit: 10, longStay: 15, fastFinish: 10, checklist: 20, video: 50 }[k]; return n })
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const er: Record<string, string> = {}
    if (title.trim().length < 4) er.title = 'اكتب اسم للتحدي'
    if (!prize.trim()) er.prize = 'اكتب الجايزة'
    if (endsOn <= startsOn) er.dates = 'تاريخ النهاية لازم يكون بعد البداية'
    if (Object.keys(rules).length === 0) er.rules = 'اختار طريقة واحدة على الأقل للنقط'
    if ('video' in rules && !videoTask.trim()) er.video = 'اكتب مهمة الفيديو'
    setErrors(er)
    if (Object.keys(er).length) return
    comp.create({ title: title.trim(), tagline: tagline.trim() || 'تحدي جديد من الجيم', prize: prize.trim(), startsOn, endsOn, createdBy: 'دينا · السيلز', rules, videoTask: 'video' in rules ? videoTask.trim() : undefined, hue: hues[hue] })
    onDone()
  }
  return (
    <form onSubmit={submit} className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
      <Card className="grid gap-4">
        <Field id="t" label="اسم التحدي" error={errors.title}><input id="t" value={title} onChange={e => setTitle(e.target.value)} className={inputCls} placeholder="مثلًا: تحدي رمضان" /></Field>
        <Field id="tg" label="وصف قصير"><input id="tg" value={tagline} onChange={e => setTagline(e.target.value)} className={inputCls} placeholder="جملة تشجع الناس تشترك" /></Field>
        <Field id="pr" label="الجايزة" error={errors.prize}><input id="pr" value={prize} onChange={e => setPrize(e.target.value)} className={inputCls} placeholder="مثلًا: شهر مجاني للأول" /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field id="sd" label="يبدأ" error={errors.dates}><input id="sd" type="date" value={startsOn} onChange={e => setStart(e.target.value)} className={inputCls} /></Field>
          <Field id="ed" label="يخلص"><input id="ed" type="date" value={endsOn} onChange={e => setEnd(e.target.value)} className={inputCls} /></Field>
        </div>
        <div className="grid gap-2">
          <span className="text-sm font-medium">النقط بتتحسب على إيه</span>
          {(Object.keys(ruleMeta) as RuleKey[]).map(k => (
            <label key={k} className="flex items-center gap-3 rounded-xl border border-line p-3">
              <input type="checkbox" checked={k in rules} onChange={() => toggle(k)} className="size-4 accent-[var(--accent)]" />
              <span className="flex-1"><span className="block text-sm font-semibold">{ruleMeta[k].label}</span><span className="text-xs text-muted">{ruleMeta[k].hint}</span></span>
              {k in rules && (
                <input type="number" min={1} aria-label={`نقط ${ruleMeta[k].label}`} value={rules[k]} onChange={e => setRules(r => ({ ...r, [k]: Math.max(1, Number(e.target.value)) }))} className={`${inputCls} w-20 text-center`} />
              )}
            </label>
          ))}
          {errors.rules && <span className="text-xs text-bad">{errors.rules}</span>}
        </div>
        {'video' in rules && (
          <Field id="vt" label="مهمة الفيديو" error={errors.video}><input id="vt" value={videoTask} onChange={e => setVideoTask(e.target.value)} className={inputCls} placeholder="مثلًا: أكبر عدد Burpees في دقيقة" /></Field>
        )}
      </Card>
      <Card className="grid content-start gap-4">
        <CardTitle>شكله عند الأعضاء</CardTitle>
        <div className="rounded-2xl p-5 text-white" style={{ background: grad(hues[hue], 150) }}>
          <p className="text-xs opacity-85">{startsOn} ← {endsOn}</p>
          <h3 className="text-xl font-bold">{title || 'اسم التحدي'}</h3>
          <p className="text-sm opacity-90">{tagline || 'وصف قصير'}</p>
          <p className="mt-2 text-sm">الجايزة: {prize || '—'}</p>
        </div>
        <div className="flex gap-2" role="radiogroup" aria-label="اللون">
          {hues.map((h, i) => (
            <button type="button" key={i} role="radio" aria-checked={hue === i} aria-label={`لون ${i + 1}`} onClick={() => setHue(i)} className="size-9 rounded-full" style={{ background: grad(h), boxShadow: hue === i ? '0 0 0 3px var(--surface), 0 0 0 5px var(--ink)' : undefined }} />
          ))}
        </div>
        <p className="text-xs text-muted">الأعضاء هيوصلهم إشعار على الأبلكيشن أول ما التحدي يبدأ.</p>
        <Button type="submit"><Icon name="plus" size={18} />انشر التحدي</Button>
      </Card>
    </form>
  )
}
