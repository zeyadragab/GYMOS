import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Icon, type IconName } from '../components/Icon'
import { QrCode } from '../components/QrCode'
import { ME } from './data'
import { Btn, Confetti, Sheet, Toast } from './kit'
import { AppCtx, useStagger } from './lib'
import { Wallpaper } from './Wallpaper'
import { ChallengeDetail, Challenges } from './screens/Challenges'
import { Classes } from './screens/Classes'
import { Home } from './screens/Home'
import { Invite } from './screens/Invite'
import { Profile } from './screens/Profile'
import { Renew } from './screens/Renew'
import { Workout } from './screens/Workout'

type Tab = 'home' | 'workout' | 'challenges' | 'profile'
const tabs: { id: Tab | 'qr'; label: string; icon: IconName }[] = [
  { id: 'home', label: 'الرئيسية', icon: 'home' },
  { id: 'workout', label: 'تمريني', icon: 'list' },
  { id: 'qr', label: 'دخول', icon: 'qr' },
  { id: 'challenges', label: 'التحديات', icon: 'trophy' },
  { id: 'profile', label: 'بروفايلي', icon: 'user' },
]

export function MemberApp() {
  const [stack, setStack] = useState<string[]>(['home'])
  const route = stack[stack.length - 1]
  const tab = (tabs.some(t => t.id === stack[0]) ? stack[0] : 'home') as Tab
  const [toastMsg, setToastMsg] = useState<{ m: string; k: number } | null>(null)
  const [qrOpen, setQrOpen] = useState(false)
  const [burst, setBurst] = useState(0)
  const celebrate = useCallback(() => setBurst(b => b + 1), [])
  const [photo, setPhotoState] = useState<string | null>(() => {
    try { return localStorage.getItem('gymos-photo') } catch { return null }
  })
  const scroller = useRef<HTMLDivElement>(null)
  useStagger(scroller, route)

  const setPhoto = useCallback((p: string | null) => {
    setPhotoState(p)
    try { if (p) localStorage.setItem('gymos-photo', p); else localStorage.removeItem('gymos-photo') } catch { /* storage full or blocked */ }
  }, [])
  const toast = useCallback((m: string) => setToastMsg({ m, k: Date.now() }), [])
  useEffect(() => {
    if (!toastMsg) return
    const t = setTimeout(() => setToastMsg(null), 3000)
    return () => clearTimeout(t)
  }, [toastMsg])

  const go = useCallback((r: string) => setStack(s => (tabs.some(t => t.id === r) ? [r] : [...s, r])), [])
  const back = useCallback(() => setStack(s => (s.length > 1 ? s.slice(0, -1) : s)), [])

  let screen
  if (route === 'home') screen = <Home />
  else if (route === 'workout') screen = <Workout />
  else if (route === 'challenges') screen = <Challenges />
  else if (route === 'profile') screen = <Profile />
  else if (route === 'classes') screen = <Classes />
  else if (route === 'renew') screen = <Renew />
  else if (route === 'invite') screen = <Invite />
  else if (route.startsWith('challenge:')) screen = <ChallengeDetail id={route.slice(10)} />

  return (
    <AppCtx.Provider value={{ celebrate, toast, go, back, photo, setPhoto, openQr: () => setQrOpen(true) }}>
      <div className="m-app mx-auto w-fit max-sm:w-full">
        <div className="m-device">
          <Wallpaper />
          <div ref={scroller} className="m-scroll" key={route}>
            <main className="m-stack" aria-label="تطبيق العضو">{screen}</main>
          </div>
          <TabBar active={tab} onPick={id => (id === 'qr' ? setQrOpen(true) : go(id))} />
          <Sheet open={qrOpen} onClose={() => setQrOpen(false)} label="كود الدخول">
            <QrSheet onClose={() => setQrOpen(false)} />
          </Sheet>
          <div id="m-overlay" />
          {toastMsg && <Toast key={toastMsg.k} msg={toastMsg.m} />}
          {burst > 0 && <Confetti key={burst} />}
        </div>
        <p className="mt-4 hidden text-center text-xs text-muted sm:block">تطبيق العضو · في الإنتاج Expo على iOS و Android · بيانات تجريبية</p>
      </div>
    </AppCtx.Provider>
  )
}

function TabBar({ active, onPick }: { active: Tab; onPick: (id: Tab | 'qr') => void }) {
  const bar = useRef<HTMLElement>(null)
  const [lens, setLens] = useState({ x: 0, w: 0 })
  useLayoutEffect(() => {
    const measure = () => {
      const el = bar.current?.querySelector<HTMLElement>(`[data-tab="${active}"]`)
      if (el) setLens({ x: el.offsetLeft, w: el.offsetWidth })
    }
    measure()
    addEventListener('resize', measure)
    return () => removeEventListener('resize', measure)
  }, [active])
  return (
    <nav ref={bar} className="g m-tabbar" aria-label="أقسام التطبيق">
      <span className="m-lens" style={{ left: 0, width: lens.w, transform: `translateX(${lens.x}px)` }} aria-hidden />
      {tabs.map(t =>
        t.id === 'qr' ? (
          <button key={t.id} className="m-qr-fab" onClick={() => onPick('qr')} aria-label="افتح كود الدخول">
            <Icon name="qr" size={28} />
          </button>
        ) : (
          <button key={t.id} data-tab={t.id} className="m-tab" aria-current={active === t.id ? 'page' : undefined} onClick={() => onPick(t.id)}>
            <Icon name={t.icon} size={23} />
            {t.label}
          </button>
        ),
      )}
    </nav>
  )
}

function QrSheet({ onClose }: { onClose: () => void }) {
  const [now, setNow] = useState(() => Math.floor(Date.now() / 1000))
  useEffect(() => {
    const id = setInterval(() => setNow(Math.floor(Date.now() / 1000)), 1000)
    return () => clearInterval(id)
  }, [])
  const win = Math.floor(now / 30)
  const left = 30 - (now % 30)
  const c = 2 * Math.PI * 130
  return (
    <div className="grid justify-items-center gap-4 pb-2 text-center">
      <div>
        <h2 className="text-xl font-bold">وري الكود على البوابة</h2>
        <p className="text-sm text-mfg2">{ME.name} · {ME.branch}</p>
      </div>
      <div className="relative grid size-[280px] place-items-center">
        <svg className="absolute inset-0" viewBox="0 0 280 280" style={{ transform: 'rotate(-90deg)' }} aria-hidden>
          <circle cx="140" cy="140" r="130" fill="none" stroke="var(--m-fill-2)" strokeWidth="6" />
          <circle cx="140" cy="140" r="130" fill="none" stroke="var(--m-acc)" strokeWidth="6" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - left / 30)} style={{ transition: 'stroke-dashoffset 1s linear' }} />
        </svg>
        <div className="rounded-[28px] bg-(--m-paper) p-3 shadow-xl">
          <div key={win} className="qr-swap">
            <QrCode seed={`${ME.code}:${win}`} size={196} />
          </div>
        </div>
      </div>
      <p className="text-sm text-mfg2 tnum">الكود بيتغير كل 30 ثانية · فاضل {left} ث</p>
      <div className="flex w-full gap-2">
        <Btn className="flex-1"><Icon name="card" size={18} />Wallet</Btn>
        <Btn solid className="flex-1" onClick={onClose}>تمام</Btn>
      </div>
    </div>
  )
}
