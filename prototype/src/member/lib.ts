import { createContext, useContext, useEffect, useLayoutEffect, useState, type RefObject } from 'react'

/* ───────── App context (navigation, toast, member photo) ───────── */
type Ctx = { celebrate: () => void; toast: (msg: string) => void; go: (r: string) => void; back: () => void; photo: string | null; setPhoto: (p: string | null) => void; openQr: () => void }
export const AppCtx = createContext<Ctx>({ celebrate: () => {}, toast: () => {}, go: () => {}, back: () => {}, photo: null, setPhoto: () => {}, openQr: () => {} })
export const useApp = () => useContext(AppCtx)

/* ───────── Numbers ───────── */
export const fmt = (n: number, digits = 0) => new Intl.NumberFormat('en-US', { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(n)

export function useCountUp(target: number, ms = 1100, delay = 250) {
  const [v, setV] = useState(0)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const t = setTimeout(() => setV(target), 0)
      return () => clearTimeout(t)
    }
    let raf = 0
    const start = performance.now() + delay
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / ms))
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
      setV(target * e)
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, ms, delay])
  return v
}

/* ───────── Staggered entrance inside a screen ───────── */
export function useStagger(ref: RefObject<HTMLElement | null>, key: string) {
  useLayoutEffect(() => {
    const root = ref.current
    if (!root) return
    root.scrollTo?.({ top: 0 })
    const blocks = Array.from(root.querySelectorAll<HTMLElement>('.rv'))
    blocks.forEach((el, i) => {
      const base = 60 + Math.min(i, 12) * 80
      el.style.setProperty('--d', `${base}ms`)
      el.querySelectorAll<HTMLElement>('li, .row').forEach((li, j) => li.style.setProperty('--d', `${base + 380 + Math.min(j, 10) * 55}ms`))
    })
  }, [ref, key])
}

/** Downscale a picked image so it can live in localStorage. */
export function readImage(file: File, max = 720): Promise<string> {
  return new Promise((res, rej) => {
    const img = new Image()
    img.onload = () => {
      const s = Math.min(1, max / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = Math.round(img.width * s)
      c.height = Math.round(img.height * s)
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
      URL.revokeObjectURL(img.src)
      res(c.toDataURL('image/jpeg', 0.82))
    }
    img.onerror = rej
    img.src = URL.createObjectURL(file)
  })
}
