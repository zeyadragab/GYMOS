import { num } from '../lib/format'

/** Vertical bars, drawn to one scale, with the last bar emphasized. */
export function Bars({ data, height = 160, labels }: { data: number[]; height?: number; labels?: string[] }) {
  const w = 600
  const pad = { t: 10, b: 22, l: 44, r: 4 }
  const max = Math.ceil(Math.max(...data) / 20000) * 20000
  const ih = height - pad.t - pad.b
  const bw = (w - pad.l - pad.r) / data.length
  const ticks = [0, max / 2, max]
  return (
    <div className="scroll-x">
      <svg viewBox={`0 0 ${w} ${height}`} className="w-full min-w-[420px]" role="img" aria-label="الإيراد اليومي آخر 30 يوم">
        {ticks.map(t => {
          const y = pad.t + ih - (t / max) * ih
          return (
            <g key={t}>
              <line x1={pad.l} x2={w - pad.r} y1={y} y2={y} stroke="var(--line)" strokeDasharray={t ? '3 4' : undefined} />
              <text x={pad.l - 6} y={y + 4} textAnchor="end" fontSize="10" fill="var(--muted)" direction="ltr">
                {t ? `${t / 1000}k` : '0'}
              </text>
            </g>
          )
        })}
        {data.map((v, i) => {
          const h = (v / max) * ih
          const last = i === data.length - 1
          return (
            <rect key={i} x={pad.l + i * bw + bw * 0.18} y={pad.t + ih - h} width={bw * 0.64} height={h} rx={2} fill={last ? 'var(--accent)' : 'var(--brand)'} opacity={last ? 1 : 0.75}>
              <title>{`${labels?.[i] ?? `يوم ${i + 1}`}: ${num(v)} ج.م`}</title>
            </rect>
          )
        })}
        {labels &&
          labels.map((l, i) =>
            i % 5 === 0 || i === labels.length - 1 ? (
              <text key={i} x={pad.l + i * bw + bw / 2} y={height - 6} textAnchor="middle" fontSize="10" fill="var(--muted)">
                {l}
              </text>
            ) : null,
          )}
      </svg>
    </div>
  )
}

/** Occupancy heatmap: rows = weekdays, columns = hours. Color = accent with opacity by value. */
export function Heatmap({ rows, rowLabels, cols }: { rows: number[][]; rowLabels: string[]; cols: number[] }) {
  return (
    <div className="scroll-x">
      <table className="min-w-[560px] w-full border-separate border-spacing-[3px] text-[11px]">
        <thead>
          <tr>
            <th className="w-14" />
            {cols.map(h => (
              <th key={h} className="font-normal text-muted num">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              <th className="text-start font-medium text-muted pe-1 whitespace-nowrap">{rowLabels[i]}</th>
              {r.map((v, j) => (
                <td key={j} title={`${rowLabels[i]} ${cols[j]}:00 · ${v}%`} className="h-6 rounded-[4px]" style={{ background: `color-mix(in oklab, var(--accent) ${Math.max(6, v)}%, var(--surface-2))` }} />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-2 flex items-center gap-2 text-xs text-muted">
        <span>هادي</span>
        <span className="h-2 w-24 rounded-full" style={{ background: 'linear-gradient(to left, var(--accent), var(--surface-2))' }} />
        <span>زحمة</span>
      </div>
    </div>
  )
}

/** Semi-circle gauge for live occupancy. */
export function Gauge({ pct, tone }: { pct: number; tone: string }) {
  const r = 70
  const c = Math.PI * r
  return (
    <svg viewBox="0 0 180 104" className="w-full max-w-[220px]" role="img" aria-label={`الإشغال ${pct}%`}>
      <path d="M20 92 A70 70 0 0 1 160 92" fill="none" stroke="var(--surface-2)" strokeWidth="14" strokeLinecap="round" />
      <path d="M20 92 A70 70 0 0 1 160 92" fill="none" stroke={`var(--${tone})`} strokeWidth="14" strokeLinecap="round" strokeDasharray={`${(pct / 100) * c} ${c}`} />
      <text x="90" y="84" textAnchor="middle" fontSize="30" fontWeight="700" fill="var(--ink)" fontFamily="Readex Pro, sans-serif" direction="ltr">
        {pct}%
      </text>
    </svg>
  )
}

/** Small occupancy forecast for the next hours. */
export function MiniForecast({ values, startHour }: { values: number[]; startHour: number }) {
  return (
    <div className="flex items-end gap-1.5 h-20" role="img" aria-label="توقع الزحمة الساعات الجاية">
      {values.map((v, i) => {
        const best = v === Math.min(...values)
        return (
          <div key={i} className="flex flex-1 flex-col items-center gap-1">
            <div className={`w-full rounded-t-md ${best ? 'bg-good' : 'bg-brand/40'}`} style={{ height: `${Math.max(8, v * 0.6)}px` }} title={`${startHour + i}:00 · ${v}%`} />
            <span className={`text-[10px] num ${best ? 'text-good font-semibold' : 'text-muted'}`}>{startHour + i}</span>
          </div>
        )
      })}
    </div>
  )
}
