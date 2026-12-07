import { router, useLocalSearchParams } from 'expo-router'
import { View } from 'react-native'
import Animated from 'react-native-reanimated'
import Svg, { Circle } from 'react-native-svg'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ruleMeta, type RuleKey } from '@/data/store'
import { strings, useLang, useStrings } from '@/i18n'
import { Icon } from '@/ui/Icon'
import { CountUp, Press, Reveal, Txt } from '@/ui/kit'
import { motion } from '@/ui/motion'
import { useTheme } from '@/ui/theme'

const S = strings({
  ar: {
    full: 'خلصت التمرينة كلها!',
    nice: 'شغل حلو النهارده',
    burned: (n: number) => `حرقت حوالي ${n} سعرة`,
    min: 'دقيقة',
    kcal: 'سعرة',
    sets: 'مجموعة',
    points: 'نقط التحدي',
    next: 'خلّص كل التمارين المرة الجاية وخد +20 نقطة',
    done: 'تمام',
  },
  en: {
    full: 'Workout complete!',
    nice: 'Nice work today',
    burned: (n: number) => `You burned about ${n} kcal`,
    min: 'Min',
    kcal: 'Kcal',
    sets: 'Sets',
    points: 'Challenge points',
    next: 'Finish every exercise next time to earn +20 points',
    done: 'Done',
  },
})

/** Figma "Back Workout Complete": dark screen, big check, three stats, one button. Opened by the workout tab's Finish. */
export default function WorkoutDone() {
  const t = useTheme()
  const s = useStrings(S)
  const { tx } = useLang()
  const insets = useSafeAreaInsets()
  const q = useLocalSearchParams<{ mins?: string; sets?: string; full?: string; pts?: string }>()
  const mins = Math.max(1, Number(q.mins) || 1)
  const sets = Math.max(0, Number(q.sets) || 0)
  const full = q.full === '1'
  // Rough estimate: ~7 kcal a minute of gym training. Shown as "about".
  const kcal = Math.round(mins * 7)
  // pts = "checklist:20,fastFinish:10"
  const pts = (q.pts ?? '').split(',').map(x => x.split(':')).filter(([k, v]) => k in ruleMeta && Number(v) > 0).map(([k, v]) => ({ rule: k as RuleKey, pts: Number(v) }))
  const ink = t.paper

  return (
    <View style={{ flex: 1, backgroundColor: t.paperInk, paddingTop: insets.top + 24, paddingBottom: insets.bottom + 20, paddingHorizontal: 20 }}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 }}>
        <View style={{ width: 200, height: 200 }}>
        <Animated.View entering={motion.pop()} style={{ width: 200, height: 200, alignItems: 'center', justifyContent: 'center' }}>
          <Svg width={200} height={200} style={{ position: 'absolute' }}>
            <Circle cx={100} cy={100} r={96} stroke={ink} strokeOpacity={0.08} strokeWidth={2} fill="none" />
            <Circle cx={100} cy={100} r={74} stroke={t.acc} strokeOpacity={0.35} strokeWidth={2} fill="none" />
          </Svg>
          <View style={{ width: 110, height: 110, borderRadius: 55, backgroundColor: t.acc, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name={full ? 'trophy' : 'check'} size={52} color={t.onAcc} stroke={2.2} />
          </View>
        </Animated.View>
        </View>
        <Reveal i={1} style={{ alignItems: 'center', gap: 4 }}>
          <Txt weight="display" size={30} color={ink} center>{full ? s.full : s.nice}</Txt>
          <Txt size={15} color={ink} center num style={{ opacity: 0.7 }}>{s.burned(kcal)}</Txt>
        </Reveal>

        <Reveal i={2} style={{ flexDirection: 'row', alignSelf: 'stretch', marginTop: 18 }}>
          {([[mins, s.min], [kcal, s.kcal], [sets, s.sets]] as const).map(([v, l], k) => (
            <View key={l} style={{ flex: 1, alignItems: 'center', borderStartWidth: k ? 1 : 0, borderColor: ink + '33' }}>
              <CountUp value={v} weight="display" size={26} color={ink} />
              <Txt size={12.5} color={ink} style={{ opacity: 0.65 }}>{l}</Txt>
            </View>
          ))}
        </Reveal>

        <Reveal i={3} style={{ alignSelf: 'stretch', marginTop: 18, padding: 14, borderRadius: 18, backgroundColor: ink + '12', gap: 8 }}>
          <Txt weight="bold" size={14} color={ink}>{s.points}</Txt>
          {pts.length ? pts.map(p => (
            <View key={p.rule} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Txt size={14} color={ink} style={{ opacity: 0.8 }}>{tx(ruleMeta[p.rule].label)}</Txt>
              <Txt weight="bold" size={14} color={t.acc} num>+{p.pts}</Txt>
            </View>
          )) : <Txt size={13.5} color={ink} style={{ opacity: 0.7 }}>{s.next}</Txt>}
        </Reveal>
      </View>

      <Reveal i={4}>
        <Press onPress={() => (router.canGoBack() ? router.back() : router.replace('/workout'))} label={s.done} haptic="medium" style={{ height: 54, borderRadius: 16, backgroundColor: t.acc, alignItems: 'center', justifyContent: 'center' }}>
          <Txt weight="bold" size={16} color={t.onAcc}>{s.done}</Txt>
        </Press>
      </Reveal>
    </View>
  )
}
