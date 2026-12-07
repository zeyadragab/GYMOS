import { useEffect, useState } from 'react'
import { Icon, type IconName } from './components/Icon'
import { MemberApp } from './member/MemberApp'
import { ChallengesAdmin } from './screens/ChallengesAdmin'
import { Owner } from './screens/Owner'
import { Reception } from './screens/Reception'
import { Sales } from './screens/Sales'

type View = 'member' | 'reception' | 'owner' | 'sales' | 'challenges'
const views: { id: View; label: string; icon: IconName; who: string }[] = [
  { id: 'member', label: 'تطبيق العضو', icon: 'dumbbell', who: 'العضو' },
  { id: 'reception', label: 'الريسبشن', icon: 'scan', who: 'موظف الاستقبال' },
  { id: 'sales', label: 'السيلز', icon: 'funnel', who: 'السيلز' },
  { id: 'challenges', label: 'التحديات', icon: 'trophy', who: 'الأونر والسيلز' },
  { id: 'owner', label: 'داشبورد الأونر', icon: 'chart', who: 'الأونر' },
]

const readHash = (): View => {
  const h = location.hash.replace('#', '') as View
  return views.some(v => v.id === h) ? h : 'member'
}

export default function App() {
  const [view, setView] = useState<View>(readHash)
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme ?? 'light')

  useEffect(() => {
    const on = () => setView(readHash())
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])

  const toggleTheme = () => {
    const t = theme === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = t
    try { localStorage.setItem('gymos-theme', t) } catch { /* storage blocked */ }
    setTheme(t)
  }

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-line bg-surface/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2.5">
          <a href="#member" className="flex items-center gap-2 font-display text-lg font-bold">
            <img src="/favicon.svg" alt="" className="size-8" />GymOS
          </a>
          <span className="hidden rounded-full bg-accent-soft px-2 py-0.5 text-xs font-semibold text-accent sm:inline">نموذج MVP · بيانات تجريبية</span>
          <nav className="scroll-x ms-auto flex gap-1" aria-label="الواجهات">
            {views.map(v => (
              <a key={v.id} href={`#${v.id}`} aria-current={view === v.id ? 'page' : undefined} className={`flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-sm font-medium ${view === v.id ? 'bg-ink text-bg' : 'text-muted hover:bg-surface-2 hover:text-ink'}`}>
                <Icon name={v.icon} size={16} /><span className="hidden md:inline">{v.label}</span>
              </a>
            ))}
          </nav>
          <button onClick={toggleTheme} className="grid size-9 shrink-0 place-items-center rounded-xl border border-line cursor-pointer hover:bg-surface-2" aria-label={theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الغامق'}>
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={18} />
          </button>
        </div>
      </header>
      <main className={view === 'member' ? 'mx-auto max-w-7xl sm:px-4 sm:py-8' : 'mx-auto max-w-7xl px-4 py-6'} key={view}>
        {view !== 'member' && <p className="mb-4 text-sm text-muted md:hidden">{views.find(v => v.id === view)?.label}</p>}
        {view === 'member' && <MemberApp />}
        {view === 'reception' && <Reception />}
        {view === 'sales' && <Sales />}
        {view === 'owner' && <Owner />}
        {view === 'challenges' && <ChallengesAdmin />}
      </main>
    </div>
  )
}
