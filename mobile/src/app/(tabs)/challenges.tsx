import { router } from 'expo-router'
import { useState } from 'react'
import { View } from 'react-native'
import { compStatus, daysBetween, leaderboard, myPoints, useComp, type Competition } from '@/data/store'
import { strings, useLang, useStrings } from '@/i18n'
import { Icon } from '@/ui/Icon'
import { Face, Glass, HotCard, Press, Reveal, Screen, Title, Txt } from '@/ui/kit'
import { useTheme } from '@/ui/theme'

const TODAY = '2026-12-04'
type F = 'live' | 'soon' | 'ended'

const S = strings({
  ar: {
    title: 'التحديات',
    sub: 'اشترك، جمّع نقط، واطلع على الليدربورد',
    live: 'جارية',
    soon: 'جاية',
    ended: 'خلصت',
    empty: 'مفيش تحديات هنا دلوقتي',
    emptyHint: 'هنبعتلك إشعار أول ما الجيم ينزل تحدي جديد',
    daysLeft: (n: number) => `فاضل ${n} يوم`,
    startsIn: (n: number) => `يبدأ بعد ${n} يوم`,
    over: 'خلص',
    by: (name: string) => `من ${name}`,
    taking: (n: number) => `${n} مشترك`,
    myRank: (rank: number, pts: number) => `#${rank} · ${pts} نقطة`,
    results: 'النتايج',
    join: 'اشترك',
  },
  en: {
    title: 'Challenges',
    sub: 'Join, earn points and climb the leaderboard',
    live: 'Live',
    soon: 'Upcoming',
    ended: 'Ended',
    empty: 'No challenges here right now',
    emptyHint: 'We will let you know as soon as your gym posts a new one',
    daysLeft: (n: number) => `${n} ${n === 1 ? 'day' : 'days'} left`,
    startsIn: (n: number) => `Starts in ${n} ${n === 1 ? 'day' : 'days'}`,
    over: 'Over',
    by: (name: string) => `By ${name}`,
    taking: (n: number) => `${n} taking part`,
    myRank: (rank: number, pts: number) => `#${rank} · ${pts} pts`,
    results: 'Results',
    join: 'Join',
  },
})

export default function Challenges() {
  const t = useTheme()
  const tr = useStrings(S)
  const s = useComp(x => x)
  const [f, setF] = useState<F>('live')
  const list = s.comps.filter(c => compStatus(c) === f)
  return (
    <Screen>
      <Title title={tr.title} sub={tr.sub} />
      <Reveal i={1} style={{ flexDirection: 'row', gap: 8 }}>
        {(['live', 'soon', 'ended'] as F[]).map(k => (
          <Press key={k} onPress={() => setF(k)} label={tr[k]} style={{ height: 38, paddingHorizontal: 18, borderRadius: 99, justifyContent: 'center', backgroundColor: f === k ? t.acc : t.fill }}>
            <Txt weight="semibold" size={14} color={f === k ? t.onAcc : t.fg2}>{tr[k]}</Txt>
          </Press>
        ))}
      </Reveal>
      {list.length === 0 ? (
        <Glass>
          <View style={{ alignItems: 'center', gap: 6, paddingVertical: 20 }}>
            <Icon name="trophy" size={32} color={t.fg3} />
            <Txt weight="semibold">{tr.empty}</Txt>
            <Txt muted={1} size={13} center>{tr.emptyHint}</Txt>
          </View>
        </Glass>
      ) : (
        list.map((c, i) => <Reveal key={c.id} i={2 + i}><Poster c={c} /></Reveal>)
      )}
    </Screen>
  )
}

function Poster({ c }: { c: Competition }) {
  const s = useComp(x => x)
  const tr = useStrings(S)
  const { tx } = useLang()
  const joined = s.joined.includes(c.id)
  const st = compStatus(c)
  const me = leaderboard(s, c).find(r => r.id === 'me')
  const t = useTheme()
  const g = t.grad[c.hue] ?? t.grad.action
  return (
    <Press onPress={() => router.push(`/challenge/${c.id}`)} label={tx(c.title)}>
      <HotCard colors={g}>
        <View style={{ position: 'absolute', bottom: -30, end: -20, opacity: 0.22 }}><Icon name="trophy" size={150} color={t.onAcc} stroke={1.2} /></View>
        <View style={{ gap: 10 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View style={{ backgroundColor: t.onAccFill, borderRadius: 99, paddingHorizontal: 10, paddingVertical: 3 }}>
              <Txt size={12} weight="semibold" color={t.onAcc} num>{st === 'live' ? tr.daysLeft(daysBetween(TODAY, c.endsOn)) : st === 'soon' ? tr.startsIn(daysBetween(TODAY, c.startsOn)) : tr.over}</Txt>
            </View>
            <Txt size={12} color={t.onAcc2}>{tr.by(tx(c.createdBy))}</Txt>
          </View>
          <View>
            <Txt weight="display" size={24} color={t.onAcc}>{tx(c.title)}</Txt>
            <Txt size={14} color={t.onAcc2}>{tx(c.tagline)}</Txt>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Icon name="gift" size={16} color={t.onAcc} />
            <Txt size={14} color={t.onAcc} style={{ flex: 1 }}>{tx(c.prize)}</Txt>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              {c.participants.slice(0, 3).map(p => <View key={p.id} style={{ borderRadius: 16, borderWidth: 2, borderColor: t.onAcc, marginEnd: -6 }}><Face name={tx(p.name)} size={28} /></View>)}
              <Txt size={12} color={t.onAcc} num style={{ marginStart: 10 }}>{tr.taking(c.participants.length + (joined ? 1 : 0))}</Txt>
            </View>
            <View style={{ backgroundColor: t.paper, borderRadius: 99, paddingHorizontal: 12, paddingVertical: 4 }}>
              <Txt weight="bold" size={14} color={joined ? t.paperInk : g[g.length - 1]} num>{joined ? tr.myRank(me?.rank ?? 0, myPoints(s, c.id)) : st === 'ended' ? tr.results : tr.join}</Txt>
            </View>
          </View>
        </View>
      </HotCard>
    </Press>
  )
}
