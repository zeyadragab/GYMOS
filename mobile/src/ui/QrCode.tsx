import Svg, { Rect } from 'react-native-svg'
import { strings, useStrings } from '@/i18n'
import { useTheme } from './theme'

const S = strings({ ar: { label: 'كود الدخول الشخصي' }, en: { label: 'Your personal entry code' } })

/**
 * Visual stand-in for the member's rotating QR (NOT scannable).
 * In production: a short-lived signed token (member id + 30s window + HMAC), encoded with a real QR library.
 */
const N = 25
function cellsFor(seed: string): [number, number][] {
  let h = 2166136261
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
  const rand = () => {
    h ^= h << 13
    h ^= h >>> 17
    h ^= h << 5
    return ((h >>> 0) % 1000) / 1000
  }
  const finders = [[0, 0], [N - 7, 0], [0, N - 7]]
  const cells: [number, number][] = []
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const f = finders.find(([fx, fy]) => x >= fx && x < fx + 7 && y >= fy && y < fy + 7)
      let on: boolean
      if (f) {
        const dx = x - f[0], dy = y - f[1]
        on = dx === 0 || dy === 0 || dx === 6 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4)
      } else on = rand() > 0.52
      if (on) cells.push([x, y])
    }
  return cells
}

export function QrCode({ seed, size = 200 }: { seed: string; size?: number }) {
  const t = useTheme()
  const s = useStrings(S)
  const cells = cellsFor(seed)
  return (
    <Svg width={size} height={size} viewBox={`-2 -2 ${N + 4} ${N + 4}`} accessibilityLabel={s.label}>
      <Rect x={-2} y={-2} width={N + 4} height={N + 4} fill={t.paper} />
      {cells.map(([x, y]) => <Rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={t.paperInk} />)}
    </Svg>
  )
}
