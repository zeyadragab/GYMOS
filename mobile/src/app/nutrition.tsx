import { router } from 'expo-router'
import { useState } from 'react'
import { Pressable, View } from 'react-native'
import Animated from 'react-native-reanimated'
import Svg, { Circle, Line, Path } from 'react-native-svg'
import { dayKey, health, kcalOf, useHealth } from '@/data/healthStore'
import { FOOD_PHOTO } from '@/data/images'
import { Photo } from '@/ui/Photo'
import { FOOD_CATS, FOODS, foodIcon, kcal100, type FoodCat } from '@/data/foods'
import { strings, useLang, useStrings } from '@/i18n'
import { Icon } from '@/ui/Icon'
import { Glass, Header, HScroll, Press, Reveal, Screen, tap, Txt } from '@/ui/kit'
import { motion } from '@/ui/motion'
import { useTheme } from '@/ui/theme'

const S = strings({
  ar: {
    title: 'التغذية',
    sub: 'كُل على قد هدفك',
    heroTitle: 'الأكل نص التمرين',
    heroSub: 'اختار أكلك، شوف السعرات، وسجله في ثانية.',
    today: 'النهارده',
    of: (g: number) => `من ${g} سعرة`,
    log: 'سجل وجبة',
    plan: 'خطة أكلي (اليوم والأسبوع)',
    goal: 'هدف السعرات اليومي',
    goalHint: 'دوس على الخط أو استخدم + و −',
    less: 'قلل الهدف',
    more: 'زوّد الهدف',
    kcal: 'سعرة',
    week: 'سعراتك آخر 7 أيام',
    weekEmpty: 'سجل وجباتك عشان الرسم يتملي',
    goalLine: 'الهدف',
    foods: 'دوّر على أكلك',
    per100: 'لكل 100 جم',
  },
  en: {
    title: 'Nutrition',
    sub: 'Eat for your goal',
    heroTitle: 'Food is half the workout',
    heroSub: 'Pick your food, see the calories and log it in a second.',
    today: 'Today',
    of: (g: number) => `of ${g} kcal`,
    log: 'Log a meal',
    plan: 'My meal plan (day and week)',
    goal: 'Daily calorie goal',
    goalHint: 'Tap the line or use + and −',
    less: 'Lower goal',
    more: 'Raise goal',
    kcal: 'kcal',
    week: 'Your calories, last 7 days',
    weekEmpty: 'Log your meals to fill this chart',
    goalLine: 'Goal',
    foods: 'Find your food',
    per100: 'per 100 g',
  },
})

const MIN = 1200
const MAX = 4500

/** Figma "Nutrition": intro hero, calorie goal slider, intake chart and food categories. */
export default function NutritionScreen() {
  const t = useTheme()
  const s = useStrings(S)
  const { tx, num, lang } = useLang()
  const h = useHealth()
  const [cat, setCat] = useState<FoodCat>('protein')
  const eaten = h.meals.filter(m => m.date === dayKey(0)).reduce((a, m) => a + kcalOf(m), 0)
  const pct = Math.min(1, eaten / h.kcalGoal)
  const days = Array.from({ length: 7 }, (_, i) => {
    const key = dayKey(i - 6)
    return { key, v: h.meals.filter(m => m.date === key).reduce((a, m) => a + kcalOf(m), 0) }
  })
  const list = FOODS.filter(x => x.cat === cat)
  const ink = t.paper

  return (
    <Screen>
      <Header title={s.title} sub={s.sub} onBack={() => (router.canGoBack() ? router.back() : router.replace('/'))} />

      {/* Intro hero */}
      <Reveal i={1}>
        <View style={{ backgroundColor: t.paperInk, borderRadius: 28, padding: 20, flexDirection: 'row', alignItems: 'center', gap: 16, overflow: 'hidden' }}>
          <View style={{ flex: 1, gap: 6 }}>
            <Txt weight="display" size={21} color={ink}>{s.heroTitle}</Txt>
            <Txt size={13} color={ink} style={{ opacity: 0.7 }}>{s.heroSub}</Txt>
            <Press onPress={() => router.push('/meal-add')} label={s.log} haptic="light" style={{ alignSelf: 'flex-start', marginTop: 8, height: 40, paddingHorizontal: 16, borderRadius: 12, backgroundColor: t.acc, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Icon name="plus" size={16} color={t.onAcc} />
              <Txt weight="bold" size={14} color={t.onAcc}>{s.log}</Txt>
            </Press>
          </View>
          <View style={{ width: 108, height: 108, alignItems: 'center', justifyContent: 'center' }}>
            <Svg width={108} height={108} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
              <Circle cx={54} cy={54} r={46} stroke={ink} strokeOpacity={0.12} strokeWidth={10} fill="none" />
              <Circle cx={54} cy={54} r={46} stroke={t.acc} strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray={`${2 * Math.PI * 46}`} strokeDashoffset={2 * Math.PI * 46 * (1 - pct)} />
            </Svg>
            <Txt weight="display" size={20} color={ink} num>{num(eaten)}</Txt>
            <Txt size={10.5} color={ink} num style={{ opacity: 0.65 }}>{s.of(h.kcalGoal)}</Txt>
          </View>
        </View>
      </Reveal>

      {/* Calorie goal slider */}
      <Reveal i={2}>
        <Press onPress={() => router.push('/meal-plan')} label={s.plan} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, height: 52, paddingHorizontal: 16, borderRadius: 16, backgroundColor: t.card, borderWidth: t.look === 'flat' ? 0 : 1, borderColor: t.line }}>
          <Icon name="calendar" size={19} color={t.acc} />
          <Txt weight="bold" size={14.5} style={{ flex: 1 }}>{s.plan}</Txt>
          <Icon name="chevron" size={16} color={t.fg3} />
        </Press>
      </Reveal>

      <Reveal i={2}>
        <Glass>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', marginBottom: 4 }}>
            <View style={{ flex: 1 }}>
              <Txt weight="bold">{s.goal}</Txt>
              <Txt muted={2} size={12}>{s.goalHint}</Txt>
            </View>
            <Txt weight="display" size={24} num>{num(h.kcalGoal)}</Txt>
            <Txt muted={1} size={13} style={{ marginStart: 4, marginBottom: 3 }}>{s.kcal}</Txt>
          </View>
          <GoalSlider value={h.kcalGoal} less={s.less} more={s.more} label={s.goal} />
        </Glass>
      </Reveal>

      {/* Intake chart */}
      <Reveal i={3}>
        <Glass>
          <Txt weight="bold" style={{ marginBottom: 10 }}>{s.week}</Txt>
          <IntakeChart days={days} goal={h.kcalGoal} goalLabel={s.goalLine} />
          <View style={{ flexDirection: 'row', marginTop: 6 }}>
            {days.map(d => (
              <Txt key={d.key} size={11} muted={2} center style={{ flex: 1 }}>
                {new Date(d.key + 'T12:00:00').toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', { weekday: 'short' })}
              </Txt>
            ))}
          </View>
          {days.every(d => d.v === 0) && <Txt muted={1} size={12.5} center style={{ marginTop: 8 }}>{s.weekEmpty}</Txt>}
        </Glass>
      </Reveal>

      {/* Food categories */}
      <Reveal i={4} style={{ gap: 10 }}>
        <Txt weight="display" size={18}>{s.foods}</Txt>
        <HScroll gap={8}>
          {FOOD_CATS.map(c => {
            const on = c.id === cat
            return (
              <Press key={c.id} onPress={() => setCat(c.id)} label={tx(c.name)} style={{ flexDirection: 'row', alignItems: 'center', gap: 7, height: 42, paddingHorizontal: 14, borderRadius: 14, backgroundColor: on ? t.acc : t.card, borderWidth: on ? 0 : 1, borderColor: t.line }}>
                <Icon name={c.icon} size={15} color={on ? t.onAcc : t.fg2} />
                <Txt size={13.5} weight="bold" color={on ? t.onAcc : t.fg}>{tx(c.name)}</Txt>
              </Press>
            )
          })}
        </HScroll>
      </Reveal>
      <View key={cat} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {list.map((x, i) => (
          <Animated.View key={x.id} entering={motion.reveal(i)} style={{ width: '48%', flexGrow: 1 }}>
            <Press onPress={() => router.push({ pathname: '/food/[id]', params: { id: x.id } })} label={tx(x.name)} style={{ padding: 14, borderRadius: 20, backgroundColor: t.card, gap: 8, borderWidth: t.look === 'flat' ? 0 : 1, borderColor: t.line }}>
              <Photo id={FOOD_PHOTO[x.id]} w={360} h={240} label={tx(x.name)} style={{ height: 88, borderRadius: 14, backgroundColor: t.paperInk }} fallback={<Icon name={foodIcon(x)} size={22} color={t.acc} />} />
              <Txt weight="bold" size={14} numberOfLines={1}>{tx(x.name)}</Txt>
              <Txt muted={1} size={12} num>{num(kcal100(x))} {s.kcal} · {s.per100}</Txt>
            </Press>
          </Animated.View>
        ))}
      </View>
    </Screen>
  )
}

/** Simple slider: tap anywhere on the line, or use − / +. Works with screen readers (adjustable). */
function GoalSlider({ value, less, more, label }: { value: number; less: string; more: string; label: string }) {
  const t = useTheme()
  const { rtl } = useLang()
  const [w, setW] = useState(0)
  const pct = (value - MIN) / (MAX - MIN)
  const step = (d: number) => { tap(); health.setKcalGoal(value + d) }
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 }}>
      <Press onPress={() => step(-50)} label={less} style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: t.fill2, alignItems: 'center', justifyContent: 'center' }}>
        <Txt weight="bold" size={18}>−</Txt>
      </Press>
      <Pressable
        onLayout={e => setW(e.nativeEvent.layout.width)}
        onPress={e => {
          if (!w) return
          const x = Math.min(w, Math.max(0, e.nativeEvent.locationX))
          const p = rtl ? 1 - x / w : x / w
          tap()
          health.setKcalGoal(MIN + p * (MAX - MIN))
        }}
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityValue={{ min: MIN, max: MAX, now: value }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={e => step(e.nativeEvent.actionName === 'increment' ? 50 : -50)}
        style={{ flex: 1, height: 36, justifyContent: 'center' }}>
        <View style={{ height: 8, borderRadius: 4, backgroundColor: t.fill2 }}>
          <View style={{ width: `${pct * 100}%`, height: 8, borderRadius: 4, backgroundColor: t.acc }} />
        </View>
        <View pointerEvents="none" style={{ position: 'absolute', start: Math.max(0, pct * w - 12), width: 24, height: 24, borderRadius: 12, backgroundColor: t.card, borderWidth: 4, borderColor: t.acc }} />
      </Pressable>
      <Press onPress={() => step(50)} label={more} style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: t.fill2, alignItems: 'center', justifyContent: 'center' }}>
        <Txt weight="bold" size={18}>+</Txt>
      </Press>
    </View>
  )
}

/** Line chart of daily calories with the goal as a dashed line. */
function IntakeChart({ days, goal, goalLabel }: { days: { key: string; v: number }[]; goal: number; goalLabel: string }) {
  const t = useTheme()
  const { rtl } = useLang()
  const [W, setW] = useState(300)
  const H = 120
  const top = Math.max(goal * 1.2, ...days.map(d => d.v))
  const pts = days.map((d, i) => {
    const x = 10 + (i * (W - 20)) / (days.length - 1)
    return [rtl ? W - x : x, H - 8 - (d.v / top) * (H - 16)] as const
  })
  const path = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')
  const gy = H - 8 - (goal / top) * (H - 16)
  return (
    <View accessibilityLabel={`${goalLabel} ${goal}`} onLayout={e => setW(Math.max(100, e.nativeEvent.layout.width))}>
      <Svg width={W} height={H}>
        <Line x1={0} x2={W} y1={gy} y2={gy} stroke={t.fg3} strokeDasharray="5 5" strokeWidth={1} />
        <Path d={`${path} L${pts[pts.length - 1][0]} ${H} L${pts[0][0]} ${H} Z`} fill={t.acc} fillOpacity={0.12} />
        <Path d={path} stroke={t.acc} strokeWidth={3} fill="none" strokeLinejoin="round" strokeLinecap="round" />
        {pts.map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={4} fill={t.card} stroke={t.acc} strokeWidth={2.5} />)}
      </Svg>
    </View>
  )
}
