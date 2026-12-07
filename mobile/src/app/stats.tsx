import { LinearGradient } from 'expo-linear-gradient'
import { router } from 'expo-router'
import { useEffect, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, {
  Easing, FadeInDown, useAnimatedProps, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withSequence, withTiming,
} from 'react-native-reanimated'
import Svg, { Circle, Path } from 'react-native-svg'
import { monthKcal, useHealth, weekKcal } from '@/data/healthStore'
import { strings, useLang, useStrings } from '@/i18n'
import { Icon } from '@/ui/Icon'
import { Chip, CountUp, Glass, Header, Press, Reveal, Screen, Txt } from '@/ui/kit'
import { dur, ease, timing } from '@/ui/motion'
import { Segment } from '@/ui/Segment'
import { useTheme } from '@/ui/theme'

const S = strings({
  ar: {
    title: 'إحصائياتي',
    sub: 'كل أرقامك في مكان واحد',
    week: 'الأسبوع',
    month: 'الشهر',
    score: 'سكور اللياقة',
    scoreHint: 'من 100 · أعلى من 72% من أعضاء الجيم',
    strength: 'قوة',
    cardio: 'كارديو',
    consistency: 'التزام',
    kcal: 'السعرات المحروقة',
    kcalUnit: 'سعرة',
    total: (n: string) => `المجموع ${n} سعرة`,
    rest: 'راحة',
    heart: 'نبض القلب',
    bpm: 'نبضة/د',
    resting: 'وقت الراحة · طبيعي',
    water: 'المية',
    assess: 'تقييم اللياقة',
    assessTake: 'خد التقييم · دقيقتين',
    assessScore: (n: number) => `آخر نتيجة ${n}`,
  },
  en: {
    title: 'My stats',
    sub: 'All your numbers in one place',
    week: 'Week',
    month: 'Month',
    score: 'Fitness score',
    scoreHint: 'Out of 100 · higher than 72% of members',
    strength: 'Strength',
    cardio: 'Cardio',
    consistency: 'Consistency',
    kcal: 'Calories burned',
    kcalUnit: 'kcal',
    total: (n: string) => `${n} kcal in total`,
    rest: 'Rest',
    heart: 'Heart rate',
    bpm: 'bpm',
    resting: 'Resting · normal',
    water: 'Water',
    assess: 'Fitness assessment',
    assessTake: 'Take it · 2 minutes',
    assessScore: (n: number) => `Last score ${n}`,
  },
})

export default function StatsScreen() {
  const t = useTheme()
  const s = useStrings(S)
  const { tx, num } = useLang()
  const h = useHealth()
  const [period, setPeriod] = useState<0 | 1>(0)
  const data = period === 0 ? weekKcal : monthKcal
  const [sel, setSel] = useState(5)
  const pick = data[Math.min(sel, data.length - 1)]
  const total = data.reduce((a, d) => a + d.v, 0)
  const score = h.assessment?.score ?? 82
  const parts = [
    { k: s.strength, v: 0.38, c: t.acc },
    { k: s.cardio, v: 0.34, c: t.acc2 },
    { k: s.consistency, v: 0.28, c: t.hue.violet },
  ]

  return (
    <Screen>
      <Header title={s.title} sub={s.sub} onBack={() => router.back()} />

      {/* Score donut */}
      <Reveal i={1}>
        <Glass>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 18 }}>
            <View style={{ alignItems: 'center', justifyContent: 'center' }}>
              <Donut size={136} stroke={16} parts={parts.map(p => ({ v: p.v * (score / 100), c: p.c }))} />
              <View style={{ position: 'absolute', alignItems: 'center' }}>
                <CountUp value={score} weight="display" size={38} style={{ lineHeight: 44 }} />
                <Txt muted={2} size={11} num>/ 100</Txt>
              </View>
            </View>
            <View style={{ flex: 1, gap: 8 }}>
              <Txt weight="display" size={19}>{s.score}</Txt>
              <Txt muted={1} size={12.5}>{s.scoreHint}</Txt>
              {parts.map(p => (
                <View key={p.k} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: p.c }} />
                  <Txt size={13} style={{ flex: 1 }}>{p.k}</Txt>
                  <Txt size={13} weight="bold" num>{Math.round(p.v * 100)}%</Txt>
                </View>
              ))}
            </View>
          </View>
        </Glass>
      </Reveal>

      {/* Calories */}
      <Reveal i={2}>
        <Glass>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
            <Txt weight="display" size={19}>{s.kcal}</Txt>
            <Segment items={[s.week, s.month]} value={period} onChange={v => { setPeriod(v); setSel(v === 0 ? 5 : 3) }} />
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 6, marginTop: 12, direction: 'ltr' }}>
            <Animated.View key={`${period}-${sel}`} entering={timingIn()}>
              <Txt weight="display" size={40} num style={{ lineHeight: 46 }}>{num(pick.v)}</Txt>
            </Animated.View>
            <Txt muted={1} size={14} style={{ marginBottom: 8 }}>{s.kcalUnit} · {tx(pick.d)}</Txt>
          </View>
          <Txt muted={2} size={12} num>{s.total(num(total))}</Txt>
          <View key={period} style={{ height: 150, flexDirection: 'row', alignItems: 'flex-end', gap: period === 0 ? 8 : 16, marginTop: 14 }}>
            {data.map((d, i) => {
              const max = Math.max(...data.map(x => x.v))
              return (
                <Press key={i} onPress={() => setSel(i)} haptic="light" label={`${tx(d.d)} ${d.v}`} style={{ flex: 1, height: '100%', alignItems: 'center', justifyContent: 'flex-end', gap: 6 }}>
                  <KcalBar h={d.v ? Math.max(10, (d.v / max) * 118) : 6} on={i === sel} delay={120 + i * 60} empty={!d.v} />
                  <Txt size={11.5} weight={i === sel ? 'bold' : 'regular'} color={i === sel ? t.fg : t.fg3}>{d.v ? tx(d.d) : s.rest}</Txt>
                </Press>
              )
            })}
          </View>
        </Glass>
      </Reveal>

      {/* Heart rate */}
      <Reveal i={3}>
        <Glass>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <Heartbeat bpm={72} />
            <View style={{ flex: 1 }}>
              <Txt muted={1} size={13}>{s.heart}</Txt>
              <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 6, direction: 'ltr' }}>
                <CountUp value={72} weight="display" size={36} style={{ lineHeight: 42 }} />
                <Txt muted={1} size={13} style={{ marginBottom: 6 }}>{s.bpm}</Txt>
              </View>
            </View>
            <Chip tone="good" dot>{s.resting}</Chip>
          </View>
          <Ecg />
        </Glass>
      </Reveal>

      {/* Links */}
      <Reveal i={4} style={{ flexDirection: 'row', gap: 10 }}>
        <Press onPress={() => router.push('/water')} label={s.water} style={{ flex: 1 }}>
          <Glass pad={14} r={22}>
            <View style={{ width: 40, height: 40, borderRadius: 14, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
              <LinearGradient colors={t.grad.cool} style={StyleSheet.absoluteFill} />
              <Icon name="drop" size={20} color={t.onAcc} />
            </View>
            <Txt weight="bold" style={{ marginTop: 10 }}>{s.water}</Txt>
            <Txt muted={1} size={12.5} num>{num(h.waterMl)} / {num(h.goalMl)}</Txt>
          </Glass>
        </Press>
        <Press onPress={() => router.push('/assessment')} label={s.assess} style={{ flex: 1 }}>
          <Glass pad={14} r={22}>
            <View style={{ width: 40, height: 40, borderRadius: 14, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
              <LinearGradient colors={t.grad.action} style={StyleSheet.absoluteFill} />
              <Icon name="target" size={20} color={t.onAcc} />
            </View>
            <Txt weight="bold" style={{ marginTop: 10 }} numberOfLines={1}>{s.assess}</Txt>
            <Txt muted={1} size={12.5} numberOfLines={1}>{h.assessment ? s.assessScore(h.assessment.score) : s.assessTake}</Txt>
          </Glass>
        </Press>
      </Reveal>
    </Screen>
  )
}

const timingIn = () => FadeInDown.duration(dur.base).easing(ease)

function KcalBar({ h, on, delay, empty }: { h: number; on: boolean; delay: number; empty: boolean }) {
  const t = useTheme()
  const v = useSharedValue(0)
  const glow = useSharedValue(on ? 1 : 0)
  useEffect(() => { v.set(withDelay(delay, withTiming(1, { duration: 800, easing: Easing.bezier(0.65, 0, 0.35, 1) }))) }, [delay, v])
  useEffect(() => { glow.set(withTiming(on ? 1 : 0, timing())) }, [on, glow])
  const a = useAnimatedStyle(() => ({ height: h * v.get() }))
  const hot = useAnimatedStyle(() => ({ opacity: glow.get() }))
  return (
    <Animated.View style={[{ width: '100%', maxWidth: 44, borderRadius: 12, overflow: 'hidden', backgroundColor: empty ? t.fill : t.fill2 }, a]}>
      <Animated.View style={[StyleSheet.absoluteFill, hot]}>
        <LinearGradient colors={t.grad.action} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} style={StyleSheet.absoluteFill} />
      </Animated.View>
    </Animated.View>
  )
}

/* Donut made of coloured segments that draw one after another. */
const ACircle = Animated.createAnimatedComponent(Circle)
function Donut({ size, stroke, parts }: { size: number; stroke: number; parts: { v: number; c: string }[] }) {
  const t = useTheme()
  const r = size / 2 - stroke / 2
  const C = 2 * Math.PI * r
  const gap = 0.012
  const starts = parts.map((_, i) => parts.slice(0, i).reduce((a, x) => a + x.v, 0))
  return (
    <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
      <Circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={t.fill2} strokeWidth={stroke} />
      {parts.map((p, i) => {
        return <Seg key={i} size={size} r={r} C={C} stroke={stroke} color={p.c} start={starts[i]} len={Math.max(0, p.v - gap)} delay={250 + i * 260} />
      })}
    </Svg>
  )
}
function Seg({ size, r, C, stroke, color, start, len, delay }: { size: number; r: number; C: number; stroke: number; color: string; start: number; len: number; delay: number }) {
  const p = useSharedValue(0)
  useEffect(() => { p.set(withDelay(delay, withTiming(1, { duration: 620, easing: Easing.bezier(0.65, 0, 0.35, 1) }))) }, [delay, p])
  const props = useAnimatedProps(() => ({ strokeDasharray: `${C * len * p.get()} ${C}` }))
  return (
    <ACircle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round"
      strokeDashoffset={-C * start} animatedProps={props} />
  )
}

/* Heart that beats at the real rate (still when Reduce Motion is on). */
function Heartbeat({ bpm }: { bpm: number }) {
  const t = useTheme()
  const reduce = useReducedMotion()
  const sc = useSharedValue(1)
  useEffect(() => {
    if (reduce) return
    const beat = 60000 / bpm
    sc.set(withRepeat(withSequence(
      withTiming(1.14, { duration: beat * 0.14, easing: Easing.out(Easing.quad) }),
      withTiming(0.98, { duration: beat * 0.16, easing: Easing.inOut(Easing.quad) }),
      withTiming(1.08, { duration: beat * 0.12, easing: Easing.out(Easing.quad) }),
      withTiming(1, { duration: beat * 0.58, easing: Easing.inOut(Easing.quad) }),
    ), -1, false))
  }, [bpm, reduce, sc])
  const a = useAnimatedStyle(() => ({ transform: [{ scale: sc.get() }] }))
  return (
    <Animated.View style={[{ width: 54, height: 54, borderRadius: 18, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }, a]}>
      <LinearGradient colors={t.grad.magenta} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <Icon name="heart" size={26} color={t.onAcc} />
    </Animated.View>
  )
}

/* ECG line that keeps drawing across the card. */
const APath = Animated.createAnimatedComponent(Path)
function Ecg() {
  const t = useTheme()
  const reduce = useReducedMotion()
  const L = 900
  const p = useSharedValue(reduce ? 1 : 0)
  useEffect(() => {
    if (reduce) return
    p.set(withRepeat(withTiming(1, { duration: 2600, easing: Easing.linear }), -1, false))
  }, [reduce, p])
  const props = useAnimatedProps(() => ({ strokeDashoffset: L * (1 - p.get()) }))
  const d = 'M0 30 H40 L48 30 L54 18 L60 30 H90 L96 30 L102 6 L110 52 L116 30 H150 L158 22 L166 30 H200 H240 L248 30 L254 18 L260 30 H290 L296 30 L302 6 L310 52 L316 30 H350 L358 22 L366 30 H400'
  return (
    <View style={{ height: 60, marginTop: 10, direction: 'ltr' }}>
      <Svg width="100%" height={60} viewBox="0 0 400 60" preserveAspectRatio="none">
        <Path d={d} stroke={t.acc2} strokeOpacity={0.15} strokeWidth={2} fill="none" />
        <APath d={d} stroke={t.acc2} strokeWidth={2.4} fill="none" strokeLinejoin="round" strokeLinecap="round" strokeDasharray={`${L} ${L}`} animatedProps={props} />
      </Svg>
    </View>
  )
}
