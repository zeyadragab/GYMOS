import { useEffect, useRef, type ButtonHTMLAttributes, type HTMLAttributes, type PointerEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Icon } from '../components/Icon'
import { fmt, useCountUp } from './lib'
import { cssVar, grad } from './tokens'

/* ───────── Glass surface with pointer glint ───────── */
export function Glass({ className = '', hot, thick, children, ...p }: HTMLAttributes<HTMLDivElement> & { hot?: boolean; thick?: boolean }) {
  const glint = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--gx', `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty('--gy', `${e.clientY - r.top}px`)
  }
  return (
    <div {...p} onPointerMove={glint} className={`g rv ${hot ? 'g-hot' : ''} ${thick ? 'g-thick' : ''} ${className}`}>
      {children}
    </div>
  )
}

/* ───────── Button with spring press + ripple ───────── */
export function Btn({ solid, sm, className = '', onClick, children, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { solid?: boolean; sm?: boolean }) {
  return (
    <button
      {...p}
      onClick={e => {
        const b = e.currentTarget
        const r = b.getBoundingClientRect()
        const s = document.createElement('span')
        s.className = 'm-ripple'
        s.style.left = `${e.clientX - r.left}px`
        s.style.top = `${e.clientY - r.top}px`
        b.appendChild(s)
        setTimeout(() => s.remove(), 650)
        onClick?.(e)
      }}
      className={`m-btn ${solid ? 'm-btn-solid' : ''} ${sm ? 'm-btn-sm' : ''} ${className}`}
    >
      {children}
    </button>
  )
}

export function Chip({ tone, children, live }: { tone?: 'good' | 'warn' | 'bad' | 'acc'; children: ReactNode; live?: boolean }) {
  return (
    <span className="m-chip" data-tone={tone}>
      {live && <span className="m-dot m-live" />}
      {children}
    </span>
  )
}

const nf = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 })
export function CountUp({ value, digits = 0, delay }: { value: number; digits?: number; delay?: number }) {
  const v = useCountUp(value, 1100, delay)
  return <span className="tnum">{digits ? nf.format(Number(v.toFixed(digits))) : fmt(Math.round(v))}</span>
}

/* ───────── Activity rings ───────── */
export type RingSpec = { value: number; color: [string, string]; label: string }
export function Rings({ rings, size = 150, stroke = 14 }: { rings: RingSpec[]; size?: number; stroke?: number }) {
  const gap = 3
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={rings.map(r => `${r.label} ${Math.round(r.value)}%`).join('، ')} style={{ transform: 'rotate(-90deg)' }}>
      <defs>
        {rings.map((r, i) => (
          <linearGradient key={i} id={`rg${i}-${size}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" style={{ stopColor: r.color[0] }} />
            <stop offset="1" style={{ stopColor: r.color[1] }} />
          </linearGradient>
        ))}
      </defs>
      {rings.map((r, i) => {
        const rad = size / 2 - stroke / 2 - i * (stroke + gap)
        const c = 2 * Math.PI * rad
        return (
          <g key={i}>
            <circle cx={size / 2} cy={size / 2} r={rad} fill="none" style={{ stroke: r.color[1] }} strokeOpacity={0.18} strokeWidth={stroke} />
            <circle
              className="ring-arc"
              cx={size / 2}
              cy={size / 2}
              r={rad}
              fill="none"
              stroke={`url(#rg${i}-${size})`}
              strokeWidth={stroke}
              strokeLinecap="round"
              strokeDasharray={c}
              strokeDashoffset={c * (1 - Math.min(r.value, 100) / 100)}
              style={{ ['--c' as string]: c, animationDelay: `${300 + i * 140}ms` }}
            />
          </g>
        )
      })}
    </svg>
  )
}

/* Headline whose words slide up one after another */
export function Words({ text, delay = 0 }: { text: string; delay?: number }) {
  return (
    <>
      {text.split(' ').map((w, i) => (
        <span key={i}>
          <span className="word"><span style={{ animationDelay: `${delay + i * 70}ms` }}>{w}</span></span>{' '}
        </span>
      ))}
    </>
  )
}

/* ───────── Bottom sheet ───────── */
export function Sheet({ open, onClose, label, children }: { open: boolean; onClose: () => void; label: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    ref.current?.focus()
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [open, onClose])
  if (!open) return null
  const host = document.getElementById('m-overlay')
  const ui = (
    <>
      <div className="m-scrim" onClick={onClose} />
      <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={label} className="g g-thick m-sheet max-h-[88%] overflow-y-auto">
        <div className="m-grabber" />
        {children}
      </div>
    </>
  )
  return host ? createPortal(ui, host) : ui
}

export function Toast({ msg }: { msg: string }) {
  return (
    <div className="g g-thick m-toast" role="status" key={msg}>
      <span className="grid size-8 place-items-center rounded-full pop" style={{ background: 'var(--m-good)', color: 'var(--m-on-good)' }}><Icon name="check" size={18} /></span>
      {msg}
    </div>
  )
}

/* ───────── Screen header with back button ───────── */
export function ScreenHead({ title, sub, onBack, action }: { title: string; sub?: string; onBack?: () => void; action?: ReactNode }) {
  return (
    <header className="flex items-center gap-3 pt-1">
      {onBack && (
        <button onClick={onBack} aria-label="رجوع" className="g grid size-11 shrink-0 place-items-center rounded-full">
          <Icon name="back" size={20} />
        </button>
      )}
      <div className="min-w-0 flex-1">
        <h1 className="text-[1.9rem] font-bold leading-tight"><Words text={title} /></h1>
        {sub && <p className="text-sm text-mfg2">{sub}</p>}
      </div>
      {action}
    </header>
  )
}

/* ───────── Avatar (uses the member's photo when there is one) ───────── */
export function Face({ name, src, size = 44, ring }: { name: string; src?: string | null; size?: number; ring?: boolean }) {
  const initials = name.split(' ').slice(0, 2).map(w => w[0]).join(' ')
  return (
    <span
      className="relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full font-semibold"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.34,
        background: grad('avatar'),
        color: 'var(--m-on-acc)',
        boxShadow: ring ? '0 0 0 2.5px var(--m-acc), 0 0 0 5px rgb(255 255 255 / 0.12)' : 'inset 0 0 0 1px rgb(255 255 255 / 0.25)',
      }}
    >
      {src ? <img src={src} alt="" className="absolute inset-0 size-full object-cover" /> : initials}
    </span>
  )
}

/* ───────── Confetti burst (canvas, no library) ───────── */
export function Confetti() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = ref.current
    if (!cv || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = cv.getContext('2d')!
    const dpr = Math.min(2, devicePixelRatio || 1)
    const W = cv.offsetWidth, H = cv.offsetHeight
    cv.width = W * dpr
    cv.height = H * dpr
    ctx.scale(dpr, dpr)
    const colors = ['--ring-move-1', '--m-acc-2', '--h-gold', '--m-cyan', '--m-good', '--m-on-acc'].map(v => cssVar(cv, v))
    const parts = Array.from({ length: 140 }, (_, i) => {
      const side = i % 2 ? 1 : -1
      return {
        x: W / 2 + side * 30, y: H * 0.42,
        vx: (Math.random() * 7 + 2) * side * (Math.random() > 0.3 ? 1 : -0.4), vy: -(Math.random() * 11 + 6),
        r: Math.random() * 6 + 4, a: Math.random() * Math.PI, va: (Math.random() - 0.5) * 0.4,
        c: colors[i % colors.length], round: Math.random() > 0.6,
      }
    })
    let raf = 0
    const t0 = performance.now()
    const tick = (now: number) => {
      const t = (now - t0) / 1000
      ctx.clearRect(0, 0, W, H)
      for (const p of parts) {
        p.vy += 0.32; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.a += p.va
        ctx.save()
        ctx.globalAlpha = Math.max(0, 1 - t / 2.2)
        ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.c
        if (p.round) { ctx.beginPath(); ctx.arc(0, 0, p.r / 2, 0, 7); ctx.fill() } else ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2)
        ctx.restore()
      }
      if (t < 2.3) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])
  return <canvas ref={ref} className="pointer-events-none absolute inset-0 z-50 size-full" aria-hidden />
}
