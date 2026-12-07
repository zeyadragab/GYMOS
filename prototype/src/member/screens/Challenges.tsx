import { useRef, useState, type FormEvent } from 'react'
import { Icon } from '../../components/Icon'
import { Btn, Chip, CountUp, Face, Glass, ScreenHead, Sheet } from '../kit'
import { useApp } from '../lib'
import { grad } from '../tokens'
import { comp, compStatus, daysBetween, leaderboard, myPoints, ruleMeta, useComp, type Competition, type RuleKey } from '../store'

const TODAY = '2026-12-04'
type Filter = 'live' | 'soon' | 'ended'

export function Challenges() {
  const s = useComp(x => x)
  const [f, setF] = useState<Filter>('live')
  const list = s.comps.filter(c => compStatus(c) === f)
  return (
    <>
      <ScreenHead title="التحديات" sub="اشترك، جمّع نقط، واطلع على الليدربورد" />
      <div className="rv flex gap-2" role="radiogroup" aria-label="الحالة">
        {([['live', 'جارية'], ['soon', 'جاية'], ['ended', 'خلصت']] as [Filter, string][]).map(([k, l]) => (
          <button key={k} role="radio" aria-checked={f === k} onClick={() => setF(k)} className="m-pill">{l}</button>
        ))}
      </div>
      {list.length === 0 ? (
        <div className="g g-pad rv grid justify-items-center gap-1 py-10 text-center">
          <Icon name="trophy" size={32} className="text-mfg3" />
          <p className="font-semibold">مفيش تحديات هنا دلوقتي</p>
          <p className="text-sm text-mfg2">هنبعتلك إشعار أول ما الجيم ينزل تحدي جديد</p>
        </div>
      ) : (
        list.map(c => <Poster key={c.id} c={c} />)
      )}
    </>
  )
}

function Poster({ c }: { c: Competition }) {
  const { go } = useApp()
  const s = useComp(x => x)
  const joined = s.joined.includes(c.id)
  const st = compStatus(c)
  const me = leaderboard(s, c).find(r => r.id === 'me')
  const left = daysBetween(TODAY, c.endsOn)
  const startsIn = daysBetween(TODAY, c.startsOn)
  return (
    <button onClick={() => go(`challenge:${c.id}`)} className="g rv relative block w-full overflow-hidden p-5 text-start text-(--m-on-acc)" style={{ background: `radial-gradient(110% 80% at 0% 0%, var(--m-on-acc-sheen), transparent 55%), ${grad(c.hue, 150)}` }}>
      <svg className="pointer-events-none absolute -bottom-6 -left-6 opacity-25" width="160" height="160" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4" /></svg>
      <div className="relative grid gap-3">
        <div className="flex items-center justify-between text-xs font-semibold">
          <span className="rounded-full bg-(--m-on-acc-fill) px-2.5 py-1">{st === 'live' ? `فاضل ${left} يوم` : st === 'soon' ? `يبدأ بعد ${startsIn} يوم` : 'خلص'}</span>
          <span className="opacity-85">من {c.createdBy}</span>
        </div>
        <div>
          <h2 className="text-2xl font-bold leading-snug">{c.title}</h2>
          <p className="text-sm opacity-90">{c.tagline}</p>
        </div>
        <p className="flex items-center gap-2 text-sm"><Icon name="gift" size={16} />{c.prize}</p>
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="flex -space-x-2 space-x-reverse">
              {c.participants.slice(0, 4).map(p => <Face key={p.id} name={p.name} size={28} />)}
            </div>
            <span className="ms-2 text-xs opacity-90 tnum">{c.participants.length + (joined ? 1 : 0)} مشترك</span>
          </div>
          {joined ? (
            <span className="rounded-full bg-(--m-paper) px-3 py-1 text-sm font-bold text-(--m-paper-ink) tnum">#{me?.rank} · {myPoints(s, c.id)} نقطة</span>
          ) : (
            <span className="rounded-full bg-(--m-paper) px-3 py-1 text-sm font-bold text-(--m-paper-ink)">{st === 'ended' ? 'النتايج' : 'اشترك'}</span>
          )}
        </div>
      </div>
    </button>
  )
}

export function ChallengeDetail({ id }: { id: string }) {
  const { back, toast, celebrate } = useApp()
  const s = useComp(x => x)
  const c = s.comps.find(x => x.id === id)
  const [videoOpen, setVideoOpen] = useState(false)
  if (!c) return <ScreenHead title="التحدي مش موجود" onBack={back} />
  const joined = s.joined.includes(c.id)
  const st = compStatus(c)
  const board = leaderboard(s, c)
  const me = board.find(r => r.id === 'me')
  const top3 = board.slice(0, 3)
  const mySubs = s.subs.filter(x => x.compId === c.id && x.memberId === 'me')
  const log = s.log.filter(l => l.compId === c.id).slice(-6).reverse()
  const above = me && me.rank > 1 ? board[me.rank - 2] : null

  return (
    <>
      <ScreenHead title={c.title} sub={`${c.startsOn.slice(8)}/${c.startsOn.slice(5, 7)} ← ${c.endsOn.slice(8)}/${c.endsOn.slice(5, 7)} · ${c.prize}`} onBack={back} />

      {/* Podium */}
      <Glass className="overflow-hidden px-4 pt-5 pb-0">
        <div className="grid grid-cols-3 items-end gap-2">
          {[1, 0, 2].map(i => {
            const p = top3[i]
            if (!p) return <span key={i} />
            const h = [118, 88, 70][i]
            const medal = `var(--medal-${i + 1})`
            return (
              <div key={p.id} className="grid justify-items-center gap-1.5 text-center">
                {i === 0 && <Icon name="crown" size={22} className="pop" />}
                <Face name={p.name} size={i === 0 ? 58 : 48} ring={p.id === 'me'} />
                <p className="w-full truncate text-xs font-semibold">{p.id === 'me' ? 'إنت' : p.name}</p>
                <p className="text-xs text-mfg2 tnum">{p.points}</p>
                <div className="grow-y grid w-full place-items-start justify-center rounded-t-[20px] pt-2 font-display text-2xl font-bold" style={{ height: h, animationDelay: `${300 + i * 150}ms`, background: `linear-gradient(180deg, ${medal}, color-mix(in srgb, ${medal} 30%, transparent))`, color: 'var(--m-paper-ink)' }}>
                  {i + 1}
                </div>
              </div>
            )
          })}
        </div>
      </Glass>

      {/* My position */}
      {joined ? (
        <Glass hot className="g-pad">
          <div className="flex items-center gap-4">
            <span className="font-display text-6xl font-bold leading-none tnum">#{me?.rank}</span>
            <div className="min-w-0 flex-1">
              <p className="sub text-xs">ترتيبك من {board.length}</p>
              <p className="text-2xl font-bold"><CountUp value={me?.points ?? 0} /> نقطة</p>
              {above && <p className="sub text-xs">فاضلك <b className="tnum">{above.points - (me?.points ?? 0) + 1}</b> نقطة وتعدّي {above.name}</p>}
            </div>
          </div>
        </Glass>
      ) : st !== 'ended' ? (
        <Glass className="g-pad grid gap-3 text-center">
          <p className="font-semibold">اشترك وابدأ تجمع نقط من النهارده</p>
          <Btn solid onClick={() => { comp.join(c.id); celebrate(); toast(`اشتركت في ${c.title}`) }}><Icon name="trophy" size={18} />اشترك في التحدي</Btn>
        </Glass>
      ) : null}

      {/* How to earn */}
      <Glass className="g-pad">
        <h2 className="mb-2 text-lg font-bold">إزاي تجمع نقط</h2>
        <ul className="grid">
          {(Object.keys(c.rules) as RuleKey[]).map(k => (
            <li key={k} className="flex items-center gap-3 border-b border-mline py-2.5 last:border-0">
              <span className="grid size-10 place-items-center rounded-2xl bg-mfill"><Icon name={({ visit: 'scan', longStay: 'clock', fastFinish: 'bolt', checklist: 'list', video: 'video' } as const)[k]} size={18} /></span>
              <span className="min-w-0 flex-1"><span className="block font-semibold">{ruleMeta[k].label}</span><span className="block text-xs text-mfg2">{ruleMeta[k].hint}</span></span>
              <Chip tone="acc">+{c.rules[k]}</Chip>
            </li>
          ))}
        </ul>
      </Glass>

      {/* Video task */}
      {c.videoTask && (
        <Glass className="g-pad grid gap-3">
          <div className="flex items-start gap-3">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl text-(--m-on-acc)" style={{ background: grad(c.hue) }}><Icon name="video" size={22} /></span>
            <div>
              <p className="text-xs text-mfg3">مهمة الفيديو · +{c.rules.video} نقطة</p>
              <h2 className="text-lg font-bold">{c.videoTask}</h2>
              <p className="text-xs text-mfg2">صوّر نفسك والكوتش هيراجع الفيديو خلال 24 ساعة</p>
            </div>
          </div>
          {mySubs.length > 0 && (
            <ul className="grid gap-2">
              {mySubs.map(x => (
                <li key={x.id} className="fill flex items-center gap-3 p-3">
                  <Icon name="play" size={16} className="text-mfg2" />
                  <span className="flex-1 text-sm font-semibold">{x.note}</span>
                  <Chip tone={x.status === 'approved' ? 'good' : x.status === 'rejected' ? 'bad' : 'warn'}>
                    {x.status === 'approved' ? `اتقبل · +${x.points}` : x.status === 'rejected' ? 'اترفض' : 'قيد المراجعة'}
                  </Chip>
                </li>
              ))}
            </ul>
          )}
          {joined && st === 'live' && <Btn solid onClick={() => setVideoOpen(true)}><Icon name="upload" size={18} />ارفع فيديو</Btn>}
        </Glass>
      )}

      {/* Leaderboard */}
      <Glass className="g-pad">
        <h2 className="mb-1 text-lg font-bold">الترتيب</h2>
        <ol className="grid">
          {board.slice(3, 12).map(r => (
            <li key={r.id} className={`flex items-center gap-3 rounded-2xl px-2 py-2.5 ${r.id === 'me' ? 'bg-mfill' : ''}`}>
              <span className="w-7 text-center font-display font-bold text-mfg2 tnum">{r.rank}</span>
              <Face name={r.name} size={36} ring={r.id === 'me'} />
              <span className="flex-1 truncate font-semibold">{r.id === 'me' ? 'إنت' : r.name}</span>
              <span className="font-semibold tnum">{r.points}</span>
            </li>
          ))}
          {me && me.rank > 12 && (
            <li className="flex items-center gap-3 rounded-2xl bg-mfill px-2 py-2.5">
              <span className="w-7 text-center font-display font-bold tnum">{me.rank}</span>
              <Face name={me.name} size={36} ring />
              <span className="flex-1 font-semibold">إنت</span>
              <span className="font-semibold tnum">{me.points}</span>
            </li>
          )}
        </ol>
      </Glass>

      {/* Points log */}
      {joined && log.length > 0 && (
        <Glass className="g-pad">
          <h2 className="mb-1 text-lg font-bold">آخر نقطك</h2>
          <ul className="grid">
            {log.map((l, i) => (
              <li key={i} className="flex items-center justify-between border-b border-mline py-2 text-sm last:border-0">
                <span>{l.label}</span>
                <span className="flex items-center gap-3"><span className="text-xs text-mfg3 tnum">{l.at.slice(8)}/{l.at.slice(5, 7)}</span><b className="text-mgood tnum">+{l.pts}</b></span>
              </li>
            ))}
          </ul>
        </Glass>
      )}

      <Sheet open={videoOpen} onClose={() => setVideoOpen(false)} label="ارفع فيديو التحدي">
        <VideoUpload c={c} onDone={() => { setVideoOpen(false); toast('الفيديو اترفع، والكوتش هيراجعه') }} />
      </Sheet>
    </>
  )
}

function VideoUpload({ c, onDone }: { c: Competition; onDone: () => void }) {
  const input = useRef<HTMLInputElement>(null)
  const [url, setUrl] = useState<string | null>(null)
  const [note, setNote] = useState('')
  const [err, setErr] = useState('')
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!url) return setErr('اختار فيديو الأول')
    if (!note.trim()) return setErr('اكتب نتيجتك (مثلًا: 45 Push-up)')
    comp.submitVideo(c.id, note.trim(), url)
    onDone()
  }
  return (
    <form onSubmit={submit} className="grid gap-3">
      <h2 className="text-xl font-bold">{c.videoTask}</h2>
      <input ref={input} type="file" accept="video/*" capture="environment" className="sr-only" id="vid" onChange={e => { const f = e.target.files?.[0]; if (f) { setUrl(URL.createObjectURL(f)); setErr('') } }} />
      {url ? (
        <video src={url} controls playsInline className="aspect-[9/12] w-full rounded-3xl bg-black object-cover" />
      ) : (
        <label htmlFor="vid" className="fill grid aspect-[9/10] cursor-pointer place-items-center gap-2 border-2 border-dashed border-mline text-center">
          <span className="grid justify-items-center gap-2">
            <span className="grid size-16 place-items-center rounded-full text-(--m-on-acc)" style={{ background: grad(c.hue) }}><Icon name="camera" size={28} /></span>
            <span className="font-semibold">صوّر أو اختار فيديو</span>
            <span className="text-xs text-mfg2">لحد دقيقتين · خلي جسمك كله باين</span>
          </span>
        </label>
      )}
      <label htmlFor="vid-note" className="font-semibold">نتيجتك</label>
      <input id="vid-note" value={note} onChange={e => setNote(e.target.value)} className="m-input" placeholder="مثلًا: 45 Push-up" />
      {err && <p className="text-sm text-mbad">{err}</p>}
      <div className="flex gap-2">
        {url && <Btn type="button" onClick={() => input.current?.click()}>غيّر الفيديو</Btn>}
        <Btn solid type="submit" className="flex-1"><Icon name="upload" size={18} />ابعت للمراجعة</Btn>
      </div>
    </form>
  )
}
