import { useState } from 'react'
import { Bars, Heatmap } from '../components/charts'
import { Icon } from '../components/Icon'
import { Avatar, Badge, Card, CardTitle, Segmented, Stat } from '../components/ui'
import { branchStats, heatmap, hours, members, revenue30, weekdays } from '../data/mock'
import { money, num, riskLabel, riskTone } from '../lib/format'

export function Owner() {
  const [branch, setBranch] = useState<'all' | string>('all')
  const total = revenue30.reduce((a, b) => a + b, 0)
  const dayLabels = revenue30.map((_, i) => `${i + 5 > 30 ? i - 25 : i + 5}`)
  const atRisk = [...members].sort((a, b) => b.churnRisk - a.churnRisk).filter(m => m.churnRisk >= 40)
  const factor = branch === 'all' ? 1 : branch === 'التجمع الخامس' ? 0.44 : branch === 'الشيخ زايد' ? 0.33 : 0.23
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">نظرة عامة</h1>
          <p className="text-sm text-muted">آخر 30 يوم · بتوقيت القاهرة</p>
        </div>
        <Segmented label="الفرع" value={branch} onChange={setBranch} options={[{ value: 'all', label: 'كل الفروع' }, ...branchStats.map(b => ({ value: b.name, label: b.name }))]} />
      </div>

      <Card className="flex flex-wrap items-start gap-3 border-brand/30 bg-brand-soft">
        <span className="grid size-9 place-items-center rounded-xl bg-brand text-bg"><Icon name="bolt" size={18} /></span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-brand">ملخص الأسبوع</p>
          <p className="text-sm">الإيراد زاد <b>8%</b> عن الأسبوع اللي فات، بس <b>58 عضو</b> في المعادي حضورهم قل للنص. لو كلمتوهم النهارده ممكن ترجعوا حوالي <b>{money(140000)}</b> تجديدات. أهدى وقت في الأسبوع: الخميس 14:00، مناسب لعروض "ساعات هادية".</p>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="الإيراد" value={money(Math.round(total * factor))} hint="+8.2% عن الشهر اللي فات" tone="good" />
        <Stat label="أعضاء نشطين" value={num(Math.round(2875 * factor))} hint="+64 صافي الشهر ده" tone="good" />
        <Stat label="نسبة التجديد" value={branch === 'all' ? '67%' : `${branchStats.find(b => b.name === branch)?.renewal}%`} hint="الهدف 75%" tone="warn" />
        <Stat label="معرضين يسيبوا" value={num(Math.round(193 * factor))} hint="قيمتهم ≈ 470 ألف ج.م" tone="bad" />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <Card>
          <CardTitle action={<span className="text-xs text-muted">آخر يوم بالبرتقالي</span>}>الإيراد اليومي</CardTitle>
          <Bars data={revenue30.map(v => Math.round(v * factor))} labels={dayLabels} />
          <div className="mt-3 grid grid-cols-3 gap-2 text-center text-sm">
            {[['اشتراكات', '78%'], ['PT', '14%'], ['المتجر', '8%']].map(([k, v]) => (
              <div key={k} className="rounded-xl bg-surface-2 p-2"><p className="text-xs text-muted">{k}</p><p className="font-semibold num">{v}</p></div>
            ))}
          </div>
        </Card>
        <Card>
          <CardTitle action={<Badge tone="bad">{atRisk.length}</Badge>}>أعضاء محتاجين اتصال</CardTitle>
          <ul className="grid gap-3">
            {atRisk.map(m => (
              <li key={m.id} className="flex items-center gap-3">
                <Avatar name={m.name} size={36} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{m.name}</p>
                  <p className="truncate text-xs text-muted num">{m.visits30} زيارة في 30 يوم · {m.branch}</p>
                </div>
                <Badge tone={riskTone(m.churnRisk)}>{riskLabel(m.churnRisk)} {m.churnRisk}%</Badge>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card>
        <CardTitle action={<span className="text-xs text-muted">متوسط الإشغال % بالساعة</span>}>الزحمة خلال الأسبوع</CardTitle>
        <Heatmap rows={heatmap} rowLabels={weekdays} cols={hours} />
      </Card>

      <Card>
        <CardTitle>مقارنة الفروع</CardTitle>
        <div className="scroll-x">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="border-b border-line text-start text-xs text-muted">
                {['الفرع', 'الإيراد', 'أعضاء نشطين', 'التجديد', 'متوسط الإشغال', 'معرضين يسيبوا'].map(h => <th key={h} className="py-2 text-start font-medium">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {branchStats.map(b => (
                <tr key={b.name} className="border-b border-line last:border-0">
                  <td className="py-3 font-semibold">{b.name}</td>
                  <td className="num">{money(b.revenue)}</td>
                  <td className="num">{num(b.active)}</td>
                  <td><Badge tone={b.renewal >= 70 ? 'good' : b.renewal >= 60 ? 'warn' : 'bad'}>{b.renewal}%</Badge></td>
                  <td className="num">{b.occupancy}%</td>
                  <td className="num">{b.atRisk}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
