import { LinearGradient } from 'expo-linear-gradient'
import { router } from 'expo-router'
import { useState } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import { FOOD_CATS, FOODS, foodIcon, kcal100, type FoodCat } from '@/data/foods'
import { dayKey, health, MEAL_TYPES, type MealType } from '@/data/healthStore'
import { FOOD_PHOTO } from '@/data/images'
import { emptyDay, mealPlan, useMealPlan, type DayPlan, type PlanItem } from '@/data/mealPlan'
import { strings, useLang, useStrings } from '@/i18n'
import { Icon } from '@/ui/Icon'
import { Btn, Glass, Header, HScroll, Press, Reveal, Screen, Txt, useApp } from '@/ui/kit'
import { Sheet } from '@/ui/overlay'
import { Photo } from '@/ui/Photo'
import { useTheme } from '@/ui/theme'

const S = strings({
  ar: {
    title: 'خطة أكلي',
    sub: 'رتّب وجباتك على اليوم والأسبوع',
    today: 'النهارده',
    kcal: 'سعرة',
    protein: 'بروتين',
    carbs: 'كارب',
    fat: 'دهون',
    g: 'جم',
    week: 'الأسبوع كله',
    perDay: 'متوسط اليوم',
    add: 'ضيف أكلة',
    empty: 'لسه مفيش حاجة',
    pick: 'اختار أكلة',
    added: 'اتضافت للخطة',
    removed: 'اتشالت',
    log: 'سجّلها',
    logged: 'اتسجلت في وجباتي النهارده',
    copyAll: 'انسخ اليوم ده لكل الأيام',
    copied: 'اتنسخ لكل أيام الأسبوع',
    clear: 'امسح اليوم',
    cleared: 'اتمسح اليوم',
    less: 'أقل',
    more: 'أكتر',
    remove: 'شيل',
  },
  en: {
    title: 'My meal plan',
    sub: 'Plan your meals for the day and the week',
    today: 'Today',
    kcal: 'kcal',
    protein: 'Protein',
    carbs: 'Carbs',
    fat: 'Fat',
    g: 'g',
    week: 'Whole week',
    perDay: 'Daily average',
    add: 'Add food',
    empty: 'Nothing here yet',
    pick: 'Pick a food',
    added: 'Added to your plan',
    removed: 'Removed',
    log: 'Log it',
    logged: 'Logged to today’s meals',
    copyAll: 'Copy this day to every day',
    copied: 'Copied to the whole week',
    clear: 'Clear this day',
    cleared: 'Day cleared',
    less: 'Less',
    more: 'More',
    remove: 'Remove',
  },
})

const foodOf = (id: string) => FOODS.find(f => f.id === id)
const macrosOf = (it: PlanItem) => {
  const f = foodOf(it.foodId)
  const k = it.grams / 100
  return f ? { protein: f.protein * k, carbs: f.carbs * k, fat: f.fat * k, kcal: kcal100(f) * k } : { protein: 0, carbs: 0, fat: 0, kcal: 0 }
}
const sumOf = (items: PlanItem[]) =>
  items.reduce((a, it) => {
    const m = macrosOf(it)
    return { protein: a.protein + m.protein, carbs: a.carbs + m.carbs, fat: a.fat + m.fat, kcal: a.kcal + m.kcal }
  }, { protein: 0, carbs: 0, fat: 0, kcal: 0 })

/** Week order for Egypt: Saturday first. Values follow Date.getDay(). */
const WEEK = [6, 0, 1, 2, 3, 4, 5]

export default function MealPlanScreen() {
  const t = useTheme()
  const s = useStrings(S)
  const { tx, num, lang } = useLang()
  const { toast } = useApp()
  const store = useMealPlan()
  const dayOf = (d: number): DayPlan => ({ ...emptyDay(), ...(store[d] ?? {}) })
  const todayIdx = new Date().getDay()
  const [sel, setSel] = useState(todayIdx)
  const [pickFor, setPickFor] = useState<MealType | null>(null)
  const [cat, setCat] = useState<FoodCat>('protein')

  const plan = dayOf(sel)
  const all = (d: number) => Object.values(dayOf(d)).flat()
  const total = sumOf(all(sel))
  const weekKcal = WEEK.reduce((a, d) => a + sumOf(all(d)).kcal, 0)
  const wd = (d: number, w: 'short' | 'long') => new Date(2024, 0, 7 + d).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US', { weekday: w }) // 7 Jan 2024 is a Sunday

  const logToday = (it: PlanItem, type: MealType) => {
    const f = foodOf(it.foodId)
    if (!f) return
    const k = it.grams / 100
    health.addMeal({ date: dayKey(0), type, name: f.name, grams: it.grams, protein: Math.round(f.protein * k), carbs: Math.round(f.carbs * k), fat: Math.round(f.fat * k) })
    toast(s.logged)
  }

  const macroTiles: [string, number, string][] = [
    [s.protein, total.protein, t.acc],
    [s.carbs, total.carbs, t.hue.amber],
    [s.fat, total.fat, t.hue.violet],
  ]

  return (
    <Screen>
      <Header title={s.title} sub={s.sub} onBack={() => (router.canGoBack() ? router.back() : router.replace('/nutrition'))} />

      {/* Week strip */}
      <Reveal i={1}>
        <HScroll gap={8}>
          {WEEK.map(d => {
            const on = d === sel
            const n = all(d).length
            return (
              <Press key={d} onPress={() => setSel(d)} label={wd(d, 'long')} style={{ width: 66, height: 72, borderRadius: 20, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', gap: 4, backgroundColor: on ? undefined : t.look === 'flat' ? t.card : t.fill }}>
                {on && <LinearGradient colors={t.grad.action} start={{ x: 1, y: 0 }} end={{ x: 0, y: 1 }} style={StyleSheet.absoluteFill} />}
                <Txt weight="bold" size={14} color={on ? t.onAcc : t.fg}>{d === todayIdx ? s.today : wd(d, 'short')}</Txt>
                <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: n ? (on ? t.onAcc : t.acc) : 'transparent' }} />
              </Press>
            )
          })}
        </HScroll>
      </Reveal>

      {/* Totals */}
      <Reveal i={2}>
        <Glass>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12 }}>
            <View style={{ flexShrink: 1 }}>
              <Txt muted={1} size={13}>{wd(sel, 'long')}</Txt>
              <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
                <Txt weight="display" size={34} num>{num(Math.round(total.kcal))}</Txt>
                <Txt muted={1} size={14}>{s.kcal}</Txt>
              </View>
            </View>
            <View style={{ alignItems: 'flex-end', flexShrink: 1 }}>
              <Txt muted={2} size={12}>{s.week}</Txt>
              <Txt weight="bold" size={15} num>{num(Math.round(weekKcal))} {s.kcal}</Txt>
              <Txt muted={2} size={11.5} num>{s.perDay} {num(Math.round(weekKcal / 7))}</Txt>
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
            {macroTiles.map(([l, v, c]) => (
              <View key={l} style={{ flex: 1, padding: 10, borderRadius: 14, backgroundColor: t.fill, gap: 2 }}>
                <View style={{ width: 18, height: 4, borderRadius: 2, backgroundColor: c }} />
                <Txt weight="bold" size={16} num>{num(Math.round(v))} {s.g}</Txt>
                <Txt muted={1} size={11.5}>{l}</Txt>
              </View>
            ))}
          </View>
        </Glass>
      </Reveal>

      {/* Meals of the day */}
      {MEAL_TYPES.map((mt, i) => {
        const items = plan[mt.id]
        const sub = sumOf(items)
        return (
          <Reveal key={mt.id} i={3 + i} style={{ gap: 8 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Icon name={mt.icon} size={18} color={t.acc} />
              <Txt weight="display" size={18} style={{ flex: 1 }}>{tx(mt.name)}</Txt>
              <Txt muted={1} size={13} num>{num(Math.round(sub.kcal))} {s.kcal}</Txt>
            </View>
            <Glass pad={10} r={22} style={{ gap: 8 }}>
              {items.length === 0 && <Txt muted={2} size={13} style={{ paddingHorizontal: 6, paddingTop: 4 }}>{s.empty}</Txt>}
              {items.map(it => {
                const f = foodOf(it.foodId)
                if (!f) return null
                const m = macrosOf(it)
                return (
                  <View key={it.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <Photo id={FOOD_PHOTO[f.id]} w={140} h={140} label={tx(f.name)} style={{ width: 54, height: 54, borderRadius: 16 }} fallback={<Icon name={foodIcon(f)} size={20} color={t.acc} />} />
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Txt weight="bold" size={14} numberOfLines={1}>{tx(f.name)}</Txt>
                      <Txt muted={1} size={12} num numberOfLines={1}>{num(Math.round(m.kcal))} {s.kcal} · {num(Math.round(m.protein))} {s.g} {s.protein}</Txt>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}>
                        <Press onPress={() => mealPlan.setGrams(sel, mt.id, it.id, it.grams - 10)} label={s.less} style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: t.fill2, alignItems: 'center', justifyContent: 'center' }}>
                          <Txt weight="bold" size={15} style={{ lineHeight: 18 }}>−</Txt>
                        </Press>
                        <Txt weight="bold" size={13} num style={{ minWidth: 52, textAlign: 'center' }}>{num(it.grams)} {s.g}</Txt>
                        <Press onPress={() => mealPlan.setGrams(sel, mt.id, it.id, it.grams + 10)} label={s.more} style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: t.fill2, alignItems: 'center', justifyContent: 'center' }}>
                          <Txt weight="bold" size={15} style={{ lineHeight: 18 }}>+</Txt>
                        </Press>
                      </View>
                    </View>
                    <View style={{ gap: 6, alignItems: 'center' }}>
                      {sel === todayIdx && (
                        <Press onPress={() => logToday(it, mt.id)} label={s.log} style={{ height: 28, paddingHorizontal: 10, borderRadius: 14, backgroundColor: t.fill2, justifyContent: 'center' }}>
                          <Txt weight="bold" size={12}>{s.log}</Txt>
                        </Press>
                      )}
                      <Press onPress={() => { mealPlan.remove(sel, mt.id, it.id); toast(s.removed) }} label={s.remove} style={{ width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' }}>
                        <Icon name="x" size={15} color={t.fg3} />
                      </Press>
                    </View>
                  </View>
                )
              })}
              <Btn small title={s.add} icon="plus" onPress={() => setPickFor(mt.id)} />
            </Glass>
          </Reveal>
        )
      })}

      <Reveal i={8} style={{ gap: 8 }}>
        <Btn title={s.copyAll} onPress={() => { mealPlan.copy(sel, WEEK.filter(d => d !== sel)); toast(s.copied) }} disabled={all(sel).length === 0} />
        <Btn title={s.clear} onPress={() => { mealPlan.clear(sel); toast(s.cleared) }} disabled={all(sel).length === 0} />
      </Reveal>

      <Sheet open={pickFor !== null} onClose={() => setPickFor(null)}>
        <Txt weight="display" size={20} style={{ marginBottom: 10 }}>{s.pick}</Txt>
        <HScroll gap={8}>
          {FOOD_CATS.map(c => {
            const on = c.id === cat
            return (
              <Press key={c.id} onPress={() => setCat(c.id)} label={tx(c.name)} style={{ height: 38, paddingHorizontal: 14, borderRadius: 19, justifyContent: 'center', backgroundColor: on ? t.acc : t.fill2 }}>
                <Txt weight="bold" size={13} color={on ? t.onAcc : t.fg}>{tx(c.name)}</Txt>
              </Press>
            )
          })}
        </HScroll>
        <ScrollView style={{ maxHeight: 400, marginTop: 12 }} showsVerticalScrollIndicator={false}>
          <View style={{ gap: 8 }}>
            {FOODS.filter(f => f.cat === cat).map(f => (
              <Press key={f.id} onPress={() => { if (pickFor) mealPlan.add(sel, pickFor, f.id, f.serving); setPickFor(null); toast(s.added) }} label={tx(f.name)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 8, borderRadius: 18, backgroundColor: t.fill }}>
                <Photo id={FOOD_PHOTO[f.id]} w={140} h={140} label={tx(f.name)} style={{ width: 56, height: 56, borderRadius: 14 }} fallback={<Icon name={foodIcon(f)} size={20} color={t.acc} />} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Txt weight="bold" size={14.5} numberOfLines={1}>{tx(f.name)}</Txt>
                  <Txt muted={1} size={12} num>{num(Math.round((kcal100(f) * f.serving) / 100))} {s.kcal} · {num(f.serving)} {s.g}</Txt>
                </View>
                <Icon name="plus" size={18} color={t.acc} />
              </Press>
            ))}
          </View>
        </ScrollView>
      </Sheet>
    </Screen>
  )
}
