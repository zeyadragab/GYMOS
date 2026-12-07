import { router } from 'expo-router'
import { View } from 'react-native'
import Animated from 'react-native-reanimated'
import { useActivity } from '@/data/activityStore'
import { ACT_KINDS, kindOf, useManualActs, type ActKind } from '@/data/manualActivity'
import { strings, useLang, useStrings } from '@/i18n'
import { Icon, type IconName } from '@/ui/Icon'
import { Glass, Header, Press, Reveal, Screen, Txt } from '@/ui/kit'
import { motion } from '@/ui/motion'
import { useTheme } from '@/ui/theme'

const S = strings({
  ar: {
    title: 'النشاط',
    sub: 'جري، مشي، عجلة وأي حركة برا الجيم',
    heart: 'نبضات القلب',
    heartSub: 'من ساعتك أو موبايلك',
    empty: 'مفيش أنشطة لسه',
    emptySub: 'اختار نشاط تحت وابدأ العداد. هنحسب الوقت والسعرات.',
    add: 'ضيف نشاط جديد',
    recent: 'آخر الأنشطة',
    watch: 'من الساعة',
    min: (n: string) => `${n} دقيقة`,
    kcal: (n: string) => `${n} سعرة`,
  },
  en: {
    title: 'Activity',
    sub: 'Running, walking, cycling and any move outside the gym',
    heart: 'Heart rate',
    heartSub: 'From your watch or phone',
    empty: 'No activities yet',
    emptySub: 'Pick an activity below and start the timer. We count the time and calories.',
    add: 'Add new activity',
    recent: 'Recent activities',
    watch: 'From watch',
    min: (n: string) => `${n} min`,
    kcal: (n: string) => `${n} kcal`,
  },
})

const WATCH_KIND: Record<string, ActKind> = { strength: 'strength', cardio: 'run', hiit: 'hiit', mobility: 'yoga', other: 'other' }

/** Figma "Activity": empty state, the "add new activity" grid and the recent list. */
export default function ActivityScreen() {
  const t = useTheme()
  const s = useStrings(S)
  const { tx, num, lang } = useLang()
  const manual = useManualActs()
  const a = useActivity()
  const rows: { id: string; icon: IconName; name: string; at: number; minutes: number; kcal: number; watch: boolean }[] = [
    ...manual.map(x => ({ id: x.id, icon: kindOf(x.kind).icon, name: tx(kindOf(x.kind).name), at: x.startedAt, minutes: x.minutes, kcal: x.kcal, watch: false })),
    ...a.workouts.map(w => {
      const k = kindOf(WATCH_KIND[w.kind] ?? 'other')
      return { id: w.id, icon: k.icon, name: tx(k.name), at: w.startedAt, minutes: w.minutes, kcal: w.kcal, watch: true }
    }),
  ].sort((x, y) => y.at - x.at)
  const when = (ms: number) => new Date(ms).toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-GB', { weekday: 'short', hour: '2-digit', minute: '2-digit' })

  return (
    <Screen>
      <Header title={s.title} sub={s.sub} onBack={() => (router.canGoBack() ? router.back() : router.replace('/'))} />

      <Reveal i={1}>
        <Press onPress={() => router.push('/heart')} label={s.heart} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: 22, backgroundColor: t.paperInk }}>
          <View style={{ width: 48, height: 48, borderRadius: 16, backgroundColor: t.acc, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="heart" size={22} color={t.onAcc} />
          </View>
          <View style={{ flex: 1 }}>
            <Txt weight="bold" size={16} color={t.paper}>{s.heart}</Txt>
            <Txt size={12.5} color={t.paper} style={{ opacity: 0.7 }}>{s.heartSub}</Txt>
          </View>
          <Icon name="chevron" size={18} color={t.paper} />
        </Press>
      </Reveal>

      {rows.length === 0 && (
        <Reveal i={2} style={{ alignItems: 'center', gap: 8, paddingVertical: 18 }}>
          <View style={{ width: 120, height: 120 }}>
            <Animated.View entering={motion.pop()} style={{ width: 120, height: 120, borderRadius: 60, backgroundColor: t.card, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="pulse" size={48} color={t.fg} stroke={1.6} />
            </Animated.View>
          </View>
          <Txt weight="display" size={20} center>{s.empty}</Txt>
          <Txt muted={1} size={13.5} center style={{ maxWidth: 290 }}>{s.emptySub}</Txt>
        </Reveal>
      )}

      <Reveal i={3} style={{ gap: 10 }}>
        <Txt weight="display" size={18}>{s.add}</Txt>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {ACT_KINDS.map(k => (
            <View key={k.id} style={{ width: '22%', flexGrow: 1 }}>
            <Press onPress={() => router.push({ pathname: '/activity-live', params: { kind: k.id } })} label={tx(k.name)}
              style={{ height: 92, borderRadius: 20, backgroundColor: t.card, alignItems: 'center', justifyContent: 'center', gap: 8, borderWidth: t.look === 'flat' ? 0 : 1, borderColor: t.line }}>
              <View style={{ width: 42, height: 42, borderRadius: 14, backgroundColor: t.fill, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={k.icon} size={20} color={t.acc} />
              </View>
              <Txt size={12.5} weight="semibold" center numberOfLines={1}>{tx(k.name)}</Txt>
            </Press>
            </View>
          ))}
        </View>
      </Reveal>

      {rows.length > 0 && (
        <Reveal i={4}>
          <Glass pad={4}>
            <Txt weight="display" size={17} style={{ padding: 12, paddingBottom: 4 }}>{s.recent}</Txt>
            {rows.slice(0, 20).map((r, i) => (
              <View key={r.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderTopWidth: i ? 1 : 0, borderColor: t.line }}>
                <View style={{ width: 42, height: 42, borderRadius: 14, backgroundColor: t.paperInk, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name={r.icon} size={19} color={t.acc} />
                </View>
                <View style={{ flex: 1 }}>
                  <Txt weight="semibold">{r.name}{r.watch ? <Txt size={11.5} muted={2}>{`  · ${s.watch}`}</Txt> : null}</Txt>
                  <Txt muted={1} size={12} num>{when(r.at)}</Txt>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Txt weight="bold" size={14} num>{s.min(num(r.minutes))}</Txt>
                  <Txt muted={1} size={12} num>{s.kcal(num(r.kcal))}</Txt>
                </View>
              </View>
            ))}
          </Glass>
        </Reveal>
      )}
    </Screen>
  )
}
