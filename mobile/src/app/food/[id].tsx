import { router, useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { ScrollView, View } from 'react-native'
import Animated from 'react-native-reanimated'
import Svg, { Circle } from 'react-native-svg'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { FOOD_PHOTO } from '@/data/images'
import { Photo } from '@/ui/Photo'
import { FOODS, foodIcon, kcal100 } from '@/data/foods'
import { dayKey, health, MEAL_TYPES, typeForNow, type MealType } from '@/data/healthStore'
import { strings, useLang, useStrings } from '@/i18n'
import { ErrorState } from '@/ui/ErrorState'
import { Icon } from '@/ui/Icon'
import { Press, Reveal, tap, Txt, useApp } from '@/ui/kit'
import { motion } from '@/ui/motion'
import { useTheme } from '@/ui/theme'

const S = strings({
  ar: {
    back: 'رجوع',
    per100: 'لكل 100 جم',
    protein: 'بروتين',
    carbs: 'كارب',
    fat: 'دهون',
    kcal: 'سعرة',
    amount: 'الكمية',
    g: 'جم',
    less: 'قلل الكمية',
    more: 'زوّد الكمية',
    meal: 'الوجبة',
    total: 'الإجمالي',
    add: 'ضيف للوجبة',
    added: (n: string) => `${n} اتضاف ليومك`,
  },
  en: {
    back: 'Back',
    per100: 'per 100 g',
    protein: 'Protein',
    carbs: 'Carbs',
    fat: 'Fat',
    kcal: 'kcal',
    amount: 'Amount',
    g: 'g',
    less: 'Less',
    more: 'More',
    meal: 'Meal',
    total: 'Total',
    add: 'Add meal',
    added: (n: string) => `${n} added to your day`,
  },
})

/** Figma "Food detail": dark hero, macros per 100 g, amount and "Add meal". */
export default function FoodScreen() {
  const t = useTheme()
  const s = useStrings(S)
  const { tx, num } = useLang()
  const insets = useSafeAreaInsets()
  const { toast } = useApp()
  const { id } = useLocalSearchParams<{ id: string }>()
  const food = FOODS.find(x => x.id === id)
  const [grams, setGrams] = useState(food?.serving ?? 100)
  const [type, setType] = useState<MealType>(typeForNow())

  if (!food) return <ErrorState kind="notFound" />
  const ink = t.paper
  const k = grams / 100
  const macros = [
    { l: s.protein, v: food.protein, c: t.acc },
    { l: s.carbs, v: food.carbs, c: t.good },
    { l: s.fat, v: food.fat, c: t.warn },
  ]
  const total = Math.round(kcal100(food) * k)

  const add = () => {
    health.addMeal({ date: dayKey(0), type, name: food.name, grams, protein: Math.round(food.protein * k), carbs: Math.round(food.carbs * k), fat: Math.round(food.fat * k) })
    tap('success')
    toast(s.added(tx(food.name)))
    if (router.canGoBack()) router.back()
    else router.replace('/meals')
  }

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 110 }} showsVerticalScrollIndicator={false}>
        {/* Hero */}
        <View style={{ backgroundColor: t.paperInk, paddingTop: insets.top + 12, paddingHorizontal: 20, paddingBottom: 30, borderBottomLeftRadius: 32, borderBottomRightRadius: 32, gap: 14 }}>
          <Press onPress={() => (router.canGoBack() ? router.back() : router.replace('/nutrition'))} label={s.back} style={{ width: 40, height: 40, borderRadius: 20, borderWidth: 1.5, borderColor: ink, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="back" size={18} color={ink} />
          </Press>
          <View style={{ alignItems: 'center', gap: 8 }}>
            <View style={{ width: 130, height: 130 }}>
              <Animated.View entering={motion.pop()} style={{ width: 130, height: 130, borderRadius: 65, backgroundColor: ink + '14', alignItems: 'center', justifyContent: 'center' }}>
                <Photo id={FOOD_PHOTO[food.id]} w={300} h={300} label={tx(food.name)} style={{ width: 112, height: 112, borderRadius: 56, backgroundColor: t.acc }} fallback={<Icon name={foodIcon(food)} size={40} color={t.onAcc} />} />
              </Animated.View>
            </View>
            <Txt weight="display" size={28} color={ink} center>{tx(food.name)}</Txt>
            <Txt size={14} color={ink} center style={{ opacity: 0.7 }}>{tx(food.note)}</Txt>
            <View style={{ height: 32, paddingHorizontal: 14, borderRadius: 10, borderWidth: 1, borderColor: ink, justifyContent: 'center', marginTop: 4 }}>
              <Txt size={13} weight="bold" color={ink} num>{num(kcal100(food))} {s.kcal} · {s.per100}</Txt>
            </View>
          </View>
        </View>

        <View style={{ padding: 16, gap: 14 }}>
          {/* Macros per 100 g */}
          <Reveal i={1} style={{ flexDirection: 'row', gap: 10 }}>
            {macros.map(m => {
              const share = Math.min(1, m.v / 100)
              return (
                <View key={m.l} style={{ flex: 1, alignItems: 'center', gap: 6, paddingVertical: 14, borderRadius: 20, backgroundColor: t.card }}>
                  <View style={{ width: 58, height: 58, alignItems: 'center', justifyContent: 'center' }}>
                    <Svg width={58} height={58} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
                      <Circle cx={29} cy={29} r={24} stroke={t.fill2} strokeWidth={6} fill="none" />
                      <Circle cx={29} cy={29} r={24} stroke={m.c} strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray={`${2 * Math.PI * 24}`} strokeDashoffset={2 * Math.PI * 24 * (1 - share)} />
                    </Svg>
                    <Txt weight="bold" size={13} num>{num(m.v)}{s.g}</Txt>
                  </View>
                  <Txt size={12.5} muted={1}>{m.l}</Txt>
                </View>
              )
            })}
          </Reveal>

          {/* Amount */}
          <Reveal i={2} style={{ padding: 16, borderRadius: 22, backgroundColor: t.card, gap: 12 }}>
            <Txt weight="bold">{s.amount}</Txt>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Press onPress={() => { tap(); setGrams(g => Math.max(10, g - 10)) }} label={s.less} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: t.fill2, alignItems: 'center', justifyContent: 'center' }}>
                <Txt weight="bold" size={20}>−</Txt>
              </Press>
              <View style={{ flex: 1, alignItems: 'center' }}>
                <Txt weight="display" size={28} num>{num(grams)} <Txt size={15} muted={1}>{s.g}</Txt></Txt>
              </View>
              <Press onPress={() => { tap(); setGrams(g => Math.min(1000, g + 10)) }} label={s.more} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: t.fill2, alignItems: 'center', justifyContent: 'center' }}>
                <Txt weight="bold" size={20}>+</Txt>
              </Press>
            </View>
          </Reveal>

          {/* Meal type */}
          <Reveal i={3} style={{ gap: 8 }}>
            <Txt weight="bold">{s.meal}</Txt>
            <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: 8 }}>
              {MEAL_TYPES.map(m => {
                const on = m.id === type
                return (
                  <Press key={m.id} onPress={() => setType(m.id)} label={tx(m.name)} style={{ flex: 1, height: 64, borderRadius: 16, alignItems: 'center', justifyContent: 'center', gap: 4, backgroundColor: on ? t.acc : t.card }}>
                    <Icon name={m.icon} size={17} color={on ? t.onAcc : t.fg2} />
                    <Txt size={12.5} weight="semibold" color={on ? t.onAcc : t.fg2}>{tx(m.name)}</Txt>
                  </Press>
                )
              })}
            </View>
          </Reveal>
        </View>
      </ScrollView>

      {/* Sticky add bar */}
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingTop: 12, paddingBottom: insets.bottom + 14, backgroundColor: t.card, borderTopLeftRadius: 24, borderTopRightRadius: 24 }}>
        <View>
          <Txt muted={1} size={12}>{s.total}</Txt>
          <Txt weight="display" size={20} num>{num(total)} {s.kcal}</Txt>
        </View>
        <Press onPress={add} label={s.add} haptic="medium" style={{ flex: 1, height: 52, borderRadius: 16, backgroundColor: t.cta, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          <Txt weight="bold" size={16} color={t.onCta}>{s.add}</Txt>
          <Icon name="plus" size={18} color={t.onCta} />
        </Press>
      </View>
    </View>
  )
}
