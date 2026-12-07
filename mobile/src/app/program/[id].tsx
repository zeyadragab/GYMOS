import { router, useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import Animated from 'react-native-reanimated'
import Svg, { Circle, Path } from 'react-native-svg'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { units } from '@/data/data'
import { CATEGORIES, PROGRAMS, setsOf } from '@/data/programs'
import { setWs, useWorkout } from '@/data/workoutStore'
import { strings, useLang, useStrings } from '@/i18n'
import { Icon } from '@/ui/Icon'
import { Press, Reveal, Txt, useApp } from '@/ui/kit'
import { motion } from '@/ui/motion'
import { useTheme } from '@/ui/theme'
import { ErrorState } from '@/ui/ErrorState'

const S = strings({
  ar: {
    back: 'رجوع',
    exercises: (n: number) => `${n} تمارين`,
    with: (c: string) => `مع ${c}`,
    time: 'الوقت',
    kcal: 'سعرات',
    sets: 'مجموعات',
    min: 'دقيقة',
    details: 'التفاصيل',
    hide: 'اخفي',
    start: 'ابدأ',
    replaced: 'خطة النهارده اتغيرت للتمرينة دي',
  },
  en: {
    back: 'Back',
    exercises: (n: number) => `${n} exercises`,
    with: (c: string) => `With ${c}`,
    time: 'Time',
    kcal: 'Calories',
    sets: 'Sets',
    min: 'min',
    details: 'Details',
    hide: 'Hide',
    start: 'Start',
    replaced: "Today's plan is now this workout",
  },
})

const nowMs = () => Date.now()

/** Figma "Back Workout": a dark full screen, stats in three columns, Details + Start. */
export default function ProgramScreen() {
  const t = useTheme()
  const s = useStrings(S)
  const { tx } = useLang()
  const insets = useSafeAreaInsets()
  const { toast } = useApp()
  const w = useWorkout()
  const { id } = useLocalSearchParams<{ id: string }>()
  const p = PROGRAMS.find(x => x.id === id)
  const [open, setOpen] = useState(false)

  if (!p) return <ErrorState kind="notFound" />
  const c = CATEGORIES.find(x => x.id === p.cat)!
  const ink = t.paper // text on the dark screen

  const start = () => {
    // Load this program as today's plan and go to the workout tab, which runs the sets and timer.
    if (w.list.map(e => e.id).join() !== p.exercises.map(e => e.id).join()) toast(s.replaced)
    setWs({ list: p.exercises, done: {}, startedAt: nowMs(), finished: false })
    router.replace('/workout')
  }

  return (
    <View style={{ flex: 1, backgroundColor: t.paperInk }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 12, paddingBottom: insets.bottom + 20, paddingHorizontal: 20 }} showsVerticalScrollIndicator={false}>
        <Press onPress={() => (router.canGoBack() ? router.back() : router.replace('/workouts'))} label={s.back} style={{ width: 40, height: 40, borderRadius: 20, borderWidth: 1.5, borderColor: ink, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="back" size={18} color={ink} />
        </Press>

        {/* Art: rings around the category icon (stands in for the Figma photo) */}
        <View style={{ alignItems: 'center', justifyContent: 'center', height: open ? 170 : 290 }}>
         <Animated.View entering={motion.pop()} style={{ width: 240, height: 240, alignItems: 'center', justifyContent: 'center' }}>
          <Svg width={240} height={240} viewBox="0 0 240 240" style={StyleSheet.absoluteFill as object} pointerEvents="none">
            <Circle cx={120} cy={120} r={110} stroke={ink} strokeOpacity={0.08} strokeWidth={1.5} fill="none" />
            <Circle cx={120} cy={120} r={80} stroke={ink} strokeOpacity={0.12} strokeWidth={1.5} fill="none" />
            <Path d="M20 200 C 80 140, 150 120, 230 40" stroke={t.acc} strokeOpacity={0.6} strokeWidth={2} fill="none" />
          </Svg>
          <View style={{ width: 104, height: 104, borderRadius: 32, backgroundColor: t.acc, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name={c.icon} size={52} color={t.onAcc} />
          </View>
         </Animated.View>
        </View>

        <Reveal i={1} style={{ alignItems: 'center', gap: 10 }}>
          <View style={{ height: 32, paddingHorizontal: 14, borderRadius: 10, borderWidth: 1, borderColor: ink, justifyContent: 'center' }}>
            <Txt size={13} weight="bold" color={ink} num>{s.exercises(p.exercises.length)}</Txt>
          </View>
          <Txt weight="display" size={32} color={ink} center>{tx(p.title)}</Txt>
          <Txt size={15} color={ink} center style={{ opacity: 0.7 }}>{s.with(tx(p.coach))}</Txt>
        </Reveal>

        <Reveal i={2} style={{ flexDirection: 'row', marginTop: 24 }}>
          {([[`${p.minutes}${s.min}`, s.time], [`${p.kcal}`, s.kcal], [`${setsOf(p)}`, s.sets]] as const).map(([v, l], k) => (
            <View key={l} style={{ flex: 1, alignItems: 'center', gap: 2, borderStartWidth: k ? 1 : 0, borderColor: ink + '33' }}>
              <Txt weight="display" size={20} color={ink} num>{v}</Txt>
              <Txt size={12.5} color={ink} style={{ opacity: 0.65 }}>{l}</Txt>
            </View>
          ))}
        </Reveal>

        {open && (
          <Animated.View entering={motion.crossIn()} style={{ marginTop: 22, gap: 8 }}>
            {p.exercises.map((e, i) => (
              <View key={e.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 16, backgroundColor: ink + '12' }}>
                <View style={{ width: 30, height: 30, borderRadius: 10, backgroundColor: t.acc, alignItems: 'center', justifyContent: 'center' }}>
                  <Txt weight="bold" size={13} color={t.onAcc} num>{i + 1}</Txt>
                </View>
                <View style={{ flex: 1 }}>
                  <Txt weight="bold" size={14.5} color={ink}>{e.name}</Txt>
                  <Txt size={12.5} color={ink} num style={{ opacity: 0.65 }}>
                    {tx(e.muscle)} · {e.sets} × {e.reps}{e.unit ? ` ${tx(units[e.unit])}` : ''}{e.weight ? ` · ${e.weight} ${tx(units.kg)}` : ''}
                  </Txt>
                </View>
              </View>
            ))}
          </Animated.View>
        )}

        <View style={{ flex: 1, minHeight: 24 }} />
        <Reveal i={3} style={{ flexDirection: 'row', gap: 12 }}>
          <Press onPress={() => setOpen(o => !o)} label={open ? s.hide : s.details} style={{ flex: 1, height: 54, borderRadius: 16, borderWidth: 1.5, borderColor: ink, alignItems: 'center', justifyContent: 'center' }}>
            <Txt weight="bold" size={16} color={ink}>{open ? s.hide : s.details}</Txt>
          </Press>
          <Press onPress={start} label={s.start} haptic="medium" style={{ flex: 1, height: 54, borderRadius: 16, backgroundColor: t.acc, alignItems: 'center', justifyContent: 'center' }}>
            <Txt weight="bold" size={16} color={t.onAcc}>{s.start}</Txt>
          </Press>
        </Reveal>
      </ScrollView>
    </View>
  )
}
