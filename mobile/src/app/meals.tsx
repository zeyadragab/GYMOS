import { LinearGradient } from 'expo-linear-gradient'
import { router } from 'expo-router'
import { useEffect, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated'
import { FOODS } from '@/data/foods'
import { mealPhoto } from '@/data/images'
import { Photo } from '@/ui/Photo'
import { dayKey, health, kcalOf, MEAL_TYPES, useHealth, type Meal, type MealType } from '@/data/healthStore'
import { strings, useLang, useStrings, type Loc } from '@/i18n'
import { Icon, type IconName } from '@/ui/Icon'
import { Btn, CountUp, Glass, Header, HScroll, Press, Reveal, Rings, Screen, Txt, useApp } from '@/ui/kit'
import { motion, timing } from '@/ui/motion'
import { useTheme } from '@/ui/theme'

const S = strings({
  ar: {
    title: 'وجباتي',
    sub: 'سجل أكلك وتابع البروتين',
    foods: 'تصفح الأكلات والسعرات',
    plan: 'خطة أكلي (اليوم والأسبوع)',
    today: 'النهارده',
    kcal: 'سعرة',
    left: (n: string) => `فاضل ${n} سعرة`,
    over: (n: string) => `زيادة ${n} سعرة`,
    protein: 'بروتين',
    carbs: 'كارب',
    fat: 'دهون',
    all: 'الكل',
    add: 'سجل وجبة',
    empty: 'مفيش وجبات متسجلة في اليوم ده',
    emptySub: 'سجل أول وجبة عشان نحسبلك السعرات',
    removed: 'اتشالت الوجبة',
    remove: 'شيل',
    g: 'جم',
  },
  en: {
    title: 'Meal log',
    sub: 'Log your food, track your protein',
    foods: 'Browse foods and calories',
    plan: 'My meal plan (day and week)',
    today: 'Today',
    kcal: 'kcal',
    left: (n: string) => `${n} kcal left`,
    over: (n: string) => `${n} kcal over`,
    protein: 'Protein',
    carbs: 'Carbs',
    fat: 'Fat',
    all: 'All',
    add: 'Log a meal',
    empty: 'No meals logged on this day',
    emptySub: 'Log your first meal and we count the calories',
    removed: 'Meal removed',
    remove: 'Remove',
    g: 'g',
  },
})

/** Daily macro targets in grams (sample; in production from the coach's plan). */
const TARGET = { protein: 150, carbs: 260, fat: 75 }

export default function MealsScreen() {
  const t = useTheme()
  const s = useStrings(S)
  const { tx, num, lang } = useLang()
  const { toast } = useApp()
  const h = useHealth()
  const [day, setDay] = useState(0)
  const [filter, setFilter] = useState<MealType | 'all'>('all')
  const key = dayKey(day)
  const ofDay = h.meals.filter(m => m.date === key)
  const list = ofDay.filter(m => filter === 'all' || m.type === filter).sort((a, b) => a.at - b.at)
  const sum = ofDay.reduce((a, m) => ({ protein: a.protein + m.protein, carbs: a.carbs + m.carbs, fat: a.fat + m.fat }), { protein: 0, carbs: 0, fat: 0 })
  const kcal = kcalOf(sum)
  const diff = h.kcalGoal - kcal

  // Today first, so it is always on screen; older days scroll away.
  const days = Array.from({ length: 7 }, (_, i) => -i)
  const label = (off: number) => {
    const d = new Date()
    d.setDate(d.getDate() + off)
    return { wd: d.toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US', { weekday: 'short' }), n: d.getDate() }
  }

  return (
    <Screen>
      <Header title={s.title} sub={s.sub} onBack={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
      <Press onPress={() => router.push('/meal-plan')} label={s.plan} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, height: 48, paddingHorizontal: 14, borderRadius: 16, backgroundColor: t.card }}>
        <Icon name="calendar" size={18} color={t.acc} />
        <Txt weight="bold" size={14} style={{ flex: 1 }}>{s.plan}</Txt>
        <Icon name="chevron" size={16} color={t.fg3} />
      </Press>
      <Press onPress={() => router.push('/nutrition')} label={s.foods} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, height: 48, paddingHorizontal: 14, borderRadius: 16, backgroundColor: t.paperInk }}>
        <Icon name="flame" size={18} color={t.acc} />
        <Txt weight="bold" size={14} color={t.paper} style={{ flex: 1 }}>{s.foods}</Txt>
        <Icon name="chevron" size={16} color={t.paper} />
      </Press>

      {/* Date strip */}
      <Reveal i={1}>
        <HScroll gap={8}>
          {days.map(off => {
            const on = off === day
            const l = label(off)
            const has = h.meals.some(m => m.date === dayKey(off))
            return (
              <Press key={off} onPress={() => setDay(off)} label={off === 0 ? s.today : `${l.wd} ${l.n}`} style={{ width: 58, height: 76, borderRadius: 20, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', gap: 2, backgroundColor: on ? undefined : t.look === 'flat' ? t.card : t.fill }}>
                {on && <LinearGradient colors={t.grad.action} start={{ x: 1, y: 0 }} end={{ x: 0, y: 1 }} style={StyleSheet.absoluteFill} />}
                <Txt size={11.5} color={on ? t.onAcc2 : t.fg3}>{off === 0 ? s.today : l.wd}</Txt>
                <Txt weight="display" size={21} num color={on ? t.onAcc : t.fg}>{l.n}</Txt>
                <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: has ? (on ? t.onAcc : t.acc) : 'transparent' }} />
              </Press>
            )
          })}
        </HScroll>
      </Reveal>

      {/* Day summary */}
      <Reveal i={2}>
        <Glass>
          <View key={key} style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
            <View style={{ alignItems: 'center', justifyContent: 'center' }}>
              <Rings size={120} stroke={13} rings={[{ value: Math.min(100, (kcal / h.kcalGoal) * 100), color: t.ring.move }]} />
              <View style={{ position: 'absolute', alignItems: 'center' }}>
                <CountUp value={kcal} weight="display" size={26} style={{ lineHeight: 30 }} />
                <Txt muted={2} size={11}>{s.kcal}</Txt>
              </View>
            </View>
            <View style={{ flex: 1, gap: 9 }}>
              <Txt weight="bold" size={14} color={diff >= 0 ? t.fg2 : t.warn} num>{diff >= 0 ? s.left(num(diff)) : s.over(num(-diff))}</Txt>
              <Macro label={s.protein} v={sum.protein} max={TARGET.protein} color={t.acc} g={s.g} delay={300} />
              <Macro label={s.carbs} v={sum.carbs} max={TARGET.carbs} color={t.hue.amber} g={s.g} delay={380} />
              <Macro label={s.fat} v={sum.fat} max={TARGET.fat} color={t.hue.violet} g={s.g} delay={460} />
            </View>
          </View>
        </Glass>
      </Reveal>

      {/* Filter */}
      <Reveal i={3}>
        <HScroll gap={8}>
          {([{ id: 'all', icon: 'list', name: { ar: s.all, en: s.all } }, ...MEAL_TYPES] as { id: MealType | 'all'; icon: IconName; name: Loc }[]).map(f => {
            const on = filter === f.id
            const n = f.id === 'all' ? ofDay.length : ofDay.filter(m => m.type === f.id).length
            return (
              <Press key={f.id} onPress={() => setFilter(f.id)} label={tx(f.name)} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, height: 38, paddingHorizontal: 14, borderRadius: 19, backgroundColor: on ? t.fg : t.fill }}>
                <Icon name={f.icon} size={15} color={on ? t.base : t.fg2} />
                <Txt size={13} weight="semibold" color={on ? t.base : t.fg}>{tx(f.name)}</Txt>
                {n > 0 && <Txt size={12} weight="bold" num color={on ? t.base : t.fg3}>{n}</Txt>}
              </Press>
            )
          })}
        </HScroll>
      </Reveal>

      {/* Meals */}
      <View style={{ gap: 10 }}>
        {list.length === 0 && (
          <Animated.View entering={motion.crossIn()}>
            <Glass>
              <View style={{ alignItems: 'center', gap: 6, paddingVertical: 18 }}>
                <Icon name="list" size={32} color={t.fg3} />
                <Txt weight="bold" center>{s.empty}</Txt>
                <Txt muted={1} size={13} center>{s.emptySub}</Txt>
              </View>
            </Glass>
          </Animated.View>
        )}
        {list.map((m, i) => (
          <MealCard key={m.id} m={m} i={i} onRemove={() => { health.removeMeal(m.id); toast(s.removed) }} removeLabel={s.remove} />
        ))}
      </View>

      <Reveal i={5}>
        <Btn solid icon="plus" title={s.add} onPress={() => router.push({ pathname: '/meal-add', params: { date: key } })} />
      </Reveal>
    </Screen>
  )
}

function Macro({ label, v, max, color, g, delay }: { label: string; v: number; max: number; color: string; g: string; delay: number }) {
  const t = useTheme()
  const w = useSharedValue(0)
  useEffect(() => { w.set(withDelay(delay, withTiming(Math.min(1, v / max), { duration: 900, easing: Easing.bezier(0.65, 0, 0.35, 1) }))) }, [v, max, delay, w])
  const a = useAnimatedStyle(() => ({ width: `${w.get() * 100}%` }))
  return (
    <View style={{ gap: 4 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Txt size={12.5} muted={1}>{label}</Txt>
        <Txt size={12.5} weight="bold" num>{v}<Txt size={11} muted={2}> / {max}{g}</Txt></Txt>
      </View>
      <View style={{ height: 6, borderRadius: 3, backgroundColor: t.fill2, overflow: 'hidden' }}>
        <Animated.View style={[{ height: '100%', borderRadius: 3, backgroundColor: color }, a]} />
      </View>
    </View>
  )
}

function MealCard({ m, i, onRemove, removeLabel }: { m: Meal; i: number; onRemove: () => void; removeLabel: string }) {
  const t = useTheme()
  const { tx } = useLang()
  const s = useStrings(S)
  const type = MEAL_TYPES.find(x => x.id === m.type)!
  const name = typeof m.name === 'string' ? m.name : tx(m.name)
  const time = new Date(m.at)
  const hhmm = `${String(time.getHours()).padStart(2, '0')}:${String(time.getMinutes()).padStart(2, '0')}`
  const fade = useSharedValue(1)
  const a = useAnimatedStyle(() => ({ opacity: fade.get() }))
  return (
    <Animated.View entering={motion.reveal(i)} layout={motion.rowMove()} style={a}>
      <Glass pad={14} r={22}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Photo id={mealPhoto(m.name, FOODS)} w={140} h={140} label={name} style={{ width: 52, height: 52, borderRadius: 16 }} fallback={<Icon name={type.icon} size={20} color={t.accInk} />} />
          <View style={{ flex: 1 }}>
            <Txt weight="bold" size={15} numberOfLines={1}>{name}</Txt>
            <Txt muted={2} size={12} num>{tx(type.name)} · {m.grams}{s.g} · {hhmm}</Txt>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Txt weight="display" size={18} num>{kcalOf(m)}</Txt>
            <Txt muted={2} size={11}>{s.kcal}</Txt>
          </View>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 }}>
          {([['P', m.protein, t.acc], ['C', m.carbs, t.hue.amber], ['F', m.fat, t.hue.violet]] as const).map(([k, v, c]) => (
            <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 5, height: 26, paddingHorizontal: 9, borderRadius: 13, backgroundColor: c + '22' }}>
              <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: c }} />
              <Txt size={12} weight="semibold" num>{k} {v}{s.g}</Txt>
            </View>
          ))}
          <View style={{ flex: 1 }} />
          <Press onPress={() => { fade.set(withTiming(0, timing(160))); setTimeout(onRemove, 170) }} label={removeLabel} style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: t.fill, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="x" size={15} color={t.fg3} />
          </Press>
        </View>
      </Glass>
    </Animated.View>
  )
}
