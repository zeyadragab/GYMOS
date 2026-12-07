/**
 * Visual stand-in for the member's rotating QR. In production the payload is a short-lived signed token
 * (member id + time window + HMAC) generated on the device and verified by the server.
 * This prototype only draws a deterministic pattern from the seed, it is NOT a scannable QR.
 */
const n = 25

function cellsFor(seed: string): [number, number][] {
  let h = 2166136261
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
  const rand = () => {
    h ^= h << 13
    h ^= h >>> 17
    h ^= h << 5
    return ((h >>> 0) % 1000) / 1000
  }
  const finder = (x: number, y: number) =>
    [[0, 0], [n - 7, 0], [0, n - 7]].some(([fx, fy]) => x >= fx && x < fx + 7 && y >= fy && y < fy + 7)
  const finderOn = (x: number, y: number) => {
    for (const [fx, fy] of [[0, 0], [n - 7, 0], [0, n - 7]]) {
      const dx = x - fx
      const dy = y - fy
      if (dx >= 0 && dx < 7 && dy >= 0 && dy < 7) {
        const edge = dx === 0 || dy === 0 || dx === 6 || dy === 6
        const core = dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4
        return edge || core
      }
    }
    return false
  }
  const cells: [number, number][] = []
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const on = finder(x, y) ? finderOn(x, y) : rand() > 0.52
      if (on) cells.push([x, y])
    }
  return cells
}

export function QrCode({ seed, size = 196 }: { seed: string; size?: number }) {
  const cells = cellsFor(seed)
  return (
    <svg width={size} height={size} viewBox={`-2 -2 ${n + 4} ${n + 4}`} role="img" aria-label="كود الدخول الشخصي" className="rounded-xl bg-white">
      <rect x="-2" y="-2" width={n + 4} height={n + 4} fill="#ffffff" />
      {cells.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="1.02" height="1.02" fill="#141a22" />
      ))}
    </svg>
  )
}
