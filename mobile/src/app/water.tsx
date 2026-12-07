import { LinearGradient } from 'expo-linear-gradient'
import { router } from 'expo-router'
import { useEffect, useRef, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated'
import Svg, { Path } from 'react-native-svg'
import { health, useHealth } from '@/data/healthStore'
import { strings, useLang, useStrings } from '@/i18n'
import { Icon } from '@/ui/Icon'
import { Chip, Glass, Header, Press, Reveal, Screen, Txt, useApp } from '@/ui/kit'
import { motion } from '@/ui/motion'
import { useTheme } from '@/ui/theme'

const S = strings({
  ar: {
    title: 'المية',
    sub: 'اشرب على مدار اليوم',
    of: (goal: string) => `من ${goal} مل`,
    left: (ml: string) => `فاضل ${ml} مل`,
    done: 'كملت هدفك',
    add: 'زوّد',
    glass: 'كوباية',
    bottle: 'زجاجة',
    big: 'زجاجة كبيرة',
    undo: 'تراجع',
    goalHit: 'برافو! كملت هدف المية النهارده',
    log: 'النهارده',
    empty: 'لسه مشربتش حاجة النهارده',
    ml: 'مل',
    need: (ml: string) => `محتاج ${ml} مل كمان النهارده`,
    goal: 'الهدف',
    now: 'دلوقتي',
  },
  en: {
    title: 'Water',
    sub: 'Drink through the day',
    of: (goal: string) => `of ${goal} ml`,
    left: (ml: string) => `${ml} ml to go`,
    done: 'Goal reached',
    add: 'Add',
    glass: 'Glass',
    bottle: 'Bottle',
    big: 'Big bottle',
    undo: 'Undo',
    goalHit: "Well done! You hit today's water goal",
    log: 'Today',
    empty: 'No water logged yet today',
    ml: 'ml',
    need: (ml: string) => `You need ${ml} ml more today`,
    goal: 'Goal',
    now: 'Current',
  },
})

const TANK = 340

export default function WaterScreen() {
  const t = useTheme()
  const s = useStrings(S)
  const { num } = useLang()
  const { celebrate, toast } = useApp()
  const h = useHealth()
  const pct = Math.min(1, h.waterMl / h.goalMl)
  const shown = useTween(h.waterMl)
  const [drop, setDrop] = useState(0)

  const add = (ml: number) => {
    const before = h.waterMl
    health.drink(ml)
    setDrop(d => d + 1)
    if (before < h.goalMl && before + ml >= h.goalMl) {
      celebrate()
      toast(s.goalHit)
    }
  }

  const sizes = [
    { ml: 150, label: s.glass, icon: 18 },
    { ml: 330, label: s.bottle, icon: 22 },
    { ml: 500, label: s.big, icon: 26 },
  ]

  return (
    <Screen>
      <Header title={s.title} sub={s.sub} onBack={() => router.back()} />

      {/* Big number first, then the tank (Figma "Hydration") */}
      <Reveal i={1} style={{ alignItems: 'center', gap: 2 }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 4, direction: 'ltr' }}>
          <Txt weight="display" size={56} num style={{ lineHeight: 64 }}>{num(Math.round(shown))}</Txt>
          <Txt weight="display" size={20} color={t.fg2} style={{ marginBottom: 10 }}>{s.ml}</Txt>
        </View>
        <Txt size={14} weight="semibold" color={pct >= 1 ? t.good : t.fg2} num>{pct >= 1 ? s.done : s.need(num(h.goalMl - h.waterMl))}</Txt>
      </Reveal>

      <Reveal i={2}>
        <View style={{ height: TANK, overflow: 'hidden', borderRadius: 36, backgroundColor: t.fill2 }}>
          <Water pct={pct} />
          {drop > 0 && <FallingDrop key={drop} to={TANK * (1 - pct) - 10} />}
          <View style={{ position: 'absolute', top: 18, left: 20, right: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }} pointerEvents="none">
            <View>
              <Txt size={12.5} muted={1}>{s.goal}</Txt>
              <Txt weight="display" size={22} num>{num(h.goalMl)}<Txt size={13} muted={1}> {s.ml}</Txt></Txt>
            </View>
            <Chip><Txt weight="bold" size={12} num>{Math.round(pct * 100)}%</Txt></Chip>
          </View>
          {pct > 0.16 && (
            <View style={{ position: 'absolute', bottom: 18, right: 20, alignItems: 'flex-end' }} pointerEvents="none">
              <Txt size={12.5} color={t.onAcc2}>{s.now}</Txt>
              <Txt weight="display" size={22} num color={t.onAcc}>{num(Math.round(shown))}<Txt size={13} color={t.onAcc2}> {s.ml}</Txt></Txt>
            </View>
          )}
        </View>
      </Reveal>

      <Reveal i={3} style={{ flexDirection: 'row', gap: 10 }}>
        {sizes.map(x => (
          <Press key={x.ml} onPress={() => add(x.ml)} label={`${s.add} ${x.ml} ${s.ml}`} style={{ flex: 1 }}>
            <Glass pad={14} r={22}>
              <View style={{ alignItems: 'center', gap: 6 }}>
                <View style={{ width: 46, height: 46, borderRadius: 16, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
                  <LinearGradient colors={t.grad.cool} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
                  <Icon name="drop" size={x.icon} color={t.onAcc} />
                </View>
                <Txt weight="bold" size={15} num>+{x.ml}</Txt>
                <Txt muted={1} size={11.5} numberOfLines={1}>{x.label}</Txt>
              </View>
            </Glass>
          </Press>
        ))}
      </Reveal>

      <Reveal i={4} style={{ gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Txt weight="display" size={19}>{s.log}</Txt>
          {h.drinks.length > 0 && (
            <Press onPress={() => health.undoDrink()} label={s.undo} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, height: 34, paddingHorizontal: 12, borderRadius: 17, backgroundColor: t.fill2 }}>
              <Icon name="undo" size={15} color={t.fg} />
              <Txt size={13} weight="semibold">{s.undo}</Txt>
            </Press>
          )}
        </View>
        <Glass pad={6}>
          {h.drinks.length === 0 && <Txt muted={1} center style={{ padding: 18 }}>{s.empty}</Txt>}
          {[...h.drinks].reverse().map((d, i) => (
            <Animated.View key={d.id} entering={motion.rowIn()} layout={motion.rowMove()} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderTopWidth: i ? StyleSheet.hairlineWidth : 0, borderColor: t.line }}>
              <View style={{ width: 34, height: 34, borderRadius: 12, backgroundColor: t.cyan + '26', alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="drop" size={17} color={t.cyan} />
              </View>
              <Txt weight="semibold" num style={{ flex: 1 }}>+{d.ml} {s.ml}</Txt>
              <Txt muted={2} size={13} num>{clock(d.at)}</Txt>
            </Animated.View>
          ))}
        </Glass>
      </Reveal>
    </Screen>
  )
}

const clock = (ms: number) => {
  const d = new Date(ms)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

/** Number that glides from its last value to the new one. */
function useTween(target: number, ms = 700) {
  const [v, setV] = useState(target)
  const from = useRef(target)
  useEffect(() => {
    const start = Date.now()
    const a = from.current
    let raf = 0
    const tick = () => {
      const p = Math.min(1, (Date.now() - start) / ms)
      const e = 1 - Math.pow(1 - p, 3)
      const n = a + (target - a) * e
      setV(n)
      from.current = n
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, ms])
  return v
}

/** The water: rises to `pct` and its surface drifts in a slow, endless wave (still when Reduce Motion is on). */
function Water({ pct }: { pct: number }) {
  const t = useTheme()
  const reduce = useReducedMotion()
  const level = useSharedValue(0)
  const phase = useSharedValue(0)
  const phase2 = useSharedValue(0)
  useEffect(() => { level.set(withTiming(pct, { duration: 900, easing: Easing.bezier(0.22, 1, 0.36, 1) })) }, [pct, level])
  useEffect(() => {
    if (reduce) return
    phase.set(withRepeat(withTiming(1, { duration: 4200, easing: Easing.linear }), -1, false))
    phase2.set(withRepeat(withTiming(1, { duration: 6800, easing: Easing.linear }), -1, false))
  }, [reduce, phase, phase2])

  const body = useAnimatedStyle(() => ({ height: `${level.get() * 100}%` }))
  const w1 = useAnimatedStyle(() => ({ transform: [{ translateX: -200 * phase.get() }] }))
  const w2 = useAnimatedStyle(() => ({ transform: [{ translateX: -200 + 200 * phase2.get() }] }))
  // One wave period is 200 wide; the path is 4 periods so it can slide one period and loop seamlessly.
  const wave = 'M0 12 Q50 0 100 12 T200 12 T300 12 T400 12 T500 12 T600 12 T700 12 T800 12 V40 H0 Z'
  return (
    <Animated.View style={[{ position: 'absolute', left: 0, right: 0, bottom: 0 }, body]}>
      <Animated.View style={[{ position: 'absolute', top: -22, left: 0, width: 800, height: 40 }, w2]}>
        <Svg width={800} height={40}><Path d={wave} fill={t.cyan} opacity={0.35} /></Svg>
      </Animated.View>
      <Animated.View style={[{ position: 'absolute', top: -14, left: 0, width: 800, height: 40 }, w1]}>
        <Svg width={800} height={40}><Path d={wave} fill={t.cyan} opacity={0.85} /></Svg>
      </Animated.View>
      <LinearGradient colors={[t.cyan, t.hue.blue]} start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 1 }} style={[StyleSheet.absoluteFill, { top: 12 }]} />
    </Animated.View>
  )
}

/** A drop falls from the top and fades into the surface. */
function FallingDrop({ to }: { to: number }) {
  const t = useTheme()
  const y = useSharedValue(-30)
  const o = useSharedValue(1)
  useEffect(() => {
    y.set(withTiming(Math.max(30, to), { duration: 520, easing: Easing.in(Easing.quad) }))
    o.set(withTiming(0, { duration: 620, easing: Easing.in(Easing.cubic) }))
  }, [to, y, o])
  const a = useAnimatedStyle(() => ({ opacity: o.get(), transform: [{ translateY: y.get() }] }))
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', top: 0, left: '50%', marginLeft: -12 }, a]}>
      <Icon name="drop" size={24} color={t.cyan} stroke={2.4} />
    </Animated.View>
  )
}
