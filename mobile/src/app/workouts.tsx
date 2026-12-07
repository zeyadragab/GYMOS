import { router, useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { ScrollView, View } from 'react-native'
import Animated from 'react-native-reanimated'
import Svg, { Path } from 'react-native-svg'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { CATEGORY_PHOTO } from '@/data/images'
import { Photo } from '@/ui/Photo'
import { CATEGORIES, PROGRAMS, type CategoryId, type Program } from '@/data/programs'
import { strings, useLang, useStrings } from '@/i18n'
import { Icon } from '@/ui/Icon'
import { HScroll, Press, Reveal, Txt } from '@/ui/kit'
import { motion } from '@/ui/motion'
import { useTheme } from '@/ui/theme'

const S = strings({
  ar: {
    back: 'رجوع',
    total: (n: number) => `${n} تمرينة`,
    all: 'كل التمارين',
    exercises: (n: number) => `${n} تمارين`,
    min: (n: number) => `${n} دقيقة`,
    empty: 'مفيش تمارين هنا لسه',
    emptySub: 'الكوتشات هيضيفوا تمارين قريب',
    level: (n: number) => ['مبتدئ', 'متوسط', 'متقدم'][n - 1] ?? '',
  },
  en: {
    back: 'Back',
    total: (n: number) => `${n} total`,
    all: 'All workouts',
    exercises: (n: number) => `${n} exercises`,
    min: (n: number) => `${n} min`,
    empty: 'No workouts here yet',
    emptySub: 'Your coaches will add some soon',
    level: (n: number) => ['Beginner', 'Intermediate', 'Advanced'][n - 1] ?? '',
  },
})

/** Figma "Strength · All workouts": dark header with the category, then the list. */
export default function WorkoutsScreen() {
  const t = useTheme()
  const s = useStrings(S)
  const { tx } = useLang()
  const insets = useSafeAreaInsets()
  const params = useLocalSearchParams<{ cat?: string }>()
  const [cat, setCat] = useState<CategoryId>(CATEGORIES.some(c => c.id === params.cat) ? (params.cat as CategoryId) : 'strength')
  const c = CATEGORIES.find(x => x.id === cat)!
  const list = PROGRAMS.filter(p => p.cat === cat)

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: insets.bottom + 40 }} showsVerticalScrollIndicator={false}>
      {/* Dark header */}
      <View style={{ backgroundColor: t.paperInk, paddingTop: insets.top + 12, paddingHorizontal: 20, paddingBottom: 44, borderBottomLeftRadius: 32, borderBottomRightRadius: 32, overflow: 'hidden', gap: 14 }}>
        <Svg width={260} height={220} viewBox="0 0 260 220" style={{ position: 'absolute', top: -20, right: -40, opacity: 0.18 }} pointerEvents="none">
          <Path d="M10 220 C 60 120, 120 40, 250 0" stroke={t.paper} strokeWidth={3} fill="none" />
          <Path d="M60 220 C 110 130, 170 70, 260 40" stroke={t.paper} strokeWidth={1.5} fill="none" />
        </Svg>
        <Press onPress={() => (router.canGoBack() ? router.back() : router.replace('/workout'))} label={s.back} style={{ width: 40, height: 40, borderRadius: 20, borderWidth: 1.5, borderColor: t.paper, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="back" size={18} color={t.paper} />
        </Press>
        <Animated.View key={cat} entering={motion.crossIn()} style={{ gap: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Txt weight="display" size={32} color={t.paper} style={{ flex: 1 }}>{tx(c.name)}</Txt>
            <View style={{ height: 32, paddingHorizontal: 12, borderRadius: 10, borderWidth: 1, borderColor: t.paper, justifyContent: 'center' }}>
              <Txt size={13} weight="bold" color={t.paper} num>{s.total(list.length)}</Txt>
            </View>
          </View>
          <Txt size={14} color={t.paper} style={{ opacity: 0.8 }}>{tx(c.sub)}</Txt>
        </Animated.View>
      </View>

      <View style={{ paddingHorizontal: 16, gap: 14, marginTop: -22 }}>
        {/* Categories */}
        <Reveal i={1}>
          <HScroll gap={8}>
            {CATEGORIES.map(x => {
              const on = x.id === cat
              return (
                <Press key={x.id} onPress={() => setCat(x.id)} label={tx(x.name)} style={{ flexDirection: 'row', alignItems: 'center', gap: 7, height: 44, paddingHorizontal: 16, borderRadius: 14, backgroundColor: on ? t.acc : t.card, borderWidth: on ? 0 : 1, borderColor: t.line }}>
                  <Icon name={x.icon} size={16} color={on ? t.onAcc : t.fg2} />
                  <Txt size={14} weight="bold" color={on ? t.onAcc : t.fg}>{tx(x.name)}</Txt>
                </Press>
              )
            })}
          </HScroll>
        </Reveal>

        <Reveal i={2}>
          <Txt weight="display" size={20}>{s.all}</Txt>
        </Reveal>

        {list.length === 0 && (
          <View style={{ alignItems: 'center', gap: 6, paddingVertical: 40 }}>
            <Icon name="dumbbell" size={34} color={t.fg3} />
            <Txt weight="bold">{s.empty}</Txt>
            <Txt muted={1} size={13}>{s.emptySub}</Txt>
          </View>
        )}
        {list.map((p, i) => <ProgramRow key={p.id} p={p} i={i} />)}
      </View>
    </ScrollView>
  )
}

function ProgramRow({ p, i }: { p: Program; i: number }) {
  const t = useTheme()
  const s = useStrings(S)
  const { tx } = useLang()
  const c = CATEGORIES.find(x => x.id === p.cat)!
  return (
    <Animated.View key={p.id} entering={motion.reveal(i + 3)}>
      <Press onPress={() => router.push({ pathname: '/program/[id]', params: { id: p.id } })} label={tx(p.title)} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 12, borderRadius: 22, backgroundColor: t.card, borderWidth: t.look === 'flat' ? 0 : 1, borderColor: t.line }}>
        <Photo id={CATEGORY_PHOTO[p.cat]} w={200} h={200} label={tx(p.title)} style={{ width: 72, height: 72, borderRadius: 18, backgroundColor: t.paperInk }} fallback={<Icon name={c.icon} size={28} color={t.acc} />} />
        <View style={{ flex: 1, gap: 2 }}>
          <Txt weight="bold" size={16} numberOfLines={1}>{tx(p.title)}</Txt>
          <Txt muted={1} size={13} num>{s.exercises(p.exercises.length)} · {s.min(p.minutes)}</Txt>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 }}>
            {[1, 2, 3].map(l => <View key={l} style={{ width: 14, height: 4, borderRadius: 2, backgroundColor: l <= p.level ? t.acc : t.fill2 }} />)}
            <Txt size={11.5} muted={2} style={{ marginStart: 4 }}>{s.level(p.level)}</Txt>
          </View>
        </View>
        <Icon name="chevron" size={18} color={t.fg3} />
      </Press>
    </Animated.View>
  )
}
