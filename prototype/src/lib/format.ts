import { TODAY, type SubStatus } from '../data/mock'

const egp = new Intl.NumberFormat('ar-EG', { maximumFractionDigits: 0 })
export const money = (n: number) => `${egp.format(n)} ج.م`
export const num = (n: number) => egp.format(n)

export const fmtDate = (iso: string) =>
  new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Africa/Cairo' }).format(new Date(iso + 'T12:00:00'))

export const daysLeft = (endIso: string) =>
  Math.round((new Date(endIso + 'T00:00:00').getTime() - new Date(TODAY + 'T00:00:00').getTime()) / 86400000)

export const statusMeta: Record<SubStatus, { label: string; tone: Tone }> = {
  active: { label: 'ساري', tone: 'good' },
  expiring: { label: 'قرب يخلص', tone: 'warn' },
  expired: { label: 'منتهي', tone: 'bad' },
  frozen: { label: 'متجمد', tone: 'brand' },
}

export type Tone = 'good' | 'warn' | 'bad' | 'brand' | 'accent' | 'muted'

export const riskTone = (r: number): Tone => (r >= 70 ? 'bad' : r >= 40 ? 'warn' : 'good')
export const riskLabel = (r: number) => (r >= 70 ? 'خطر عالي' : r >= 40 ? 'متوسط' : 'منخفض')

export const crowdLabel = (pct: number) =>
  pct < 40 ? { text: 'هادي', tone: 'good' as Tone } : pct < 70 ? { text: 'متوسط', tone: 'warn' as Tone } : { text: 'زحمة', tone: 'bad' as Tone }

export function downloadCsv(filename: string, rows: (string | number)[][]) {
  const csv = '﻿' + rows.map(r => r.map(c => `"${String(c).replaceAll('"', '""')}"`).join(',')).join('\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
