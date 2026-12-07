import { router } from 'expo-router'
import { useEffect } from 'react'
import { View } from 'react-native'
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated'
import { activity, useActivity } from '@/data/activityStore'
import { useHealth } from '@/data/healthStore'
import { strings, useLang, useStrings } from '@/i18n'
import { Icon } from '@/ui/Icon'
import { Btn, Glass, Header, Reveal, Screen, Txt } from '@/ui/kit'
import { useTheme } from '@/ui/theme'

const S = strings({
  ar: {
    title: 'نبضات القلب',
    sub: 'من Apple Health أو Health Connect',
    bpm: 'نبضة/دقيقة',
    avgToday: 'متوسط النهارده',
    maxToday: (n: string) => `أعلى نبض: ${n}`,
    week: 'آخر 7 أيام',
    zones: 'مناطق النبض بتاعتك',
    zonesSub: (n: string) => `على أساس أقصى نبض تقريباً ${n} (220 − السن)`,
    z1: 'إحماء', z2: 'حرق دهون', z3: 'كارديو', z4: 'مجهود عالي', z5: 'أقصى مجهود',
    noData: 'مفيش قراءات نبض لسه',
    noDataSub: 'البس ساعتك وقت التمرين، والقراءات هتظهر هنا.',
    connect: 'اربط ساعتك',
    connectSub: 'اسمح للتطبيق يقرأ النبض من الموبايل. البيانات بتفضل على موبايلك.',
    denied: 'الإذن مقفول',
    deniedSub: 'افتح إعدادات الصحة في الموبايل واسمح للتطبيق يقرأ النبض.',
    unsupported: 'متاحة على الموبايل بس',
    unsupportedSub: 'قراءة النبض بتشتغل من تطبيق الموبايل على iPhone أو Android.',
    refresh: 'حدّث',
    tryAgain: 'جرب تاني',
  },
  en: {
    title: 'Heart rate',
    sub: 'From Apple Health or Health Connect',
    bpm: 'bpm',
    avgToday: 'Average today',
    maxToday: (n: string) => `Highest: ${n}`,
    week: 'Last 7 days',
    zones: 'Your heart rate zones',
    zonesSub: (n: string) => `Based on a max of about ${n} (220 − age)`,
    z1: 'Warm up', z2: 'Fat burn', z3: 'Cardio', z4: 'Hard', z5: 'Max effort',
    noData: 'No heart rate readings yet',
    noDataSub: 'Wear your watch while you train and readings will show here.',
    connect: 'Connect your watch',
    connectSub: 'Let the app read heart rate from your phone. Data stays on your phone.',
    denied: 'Permission is off',
    deniedSub: "Open your phone's health settings and allow the app to read heart rate.",
    unsupported: 'Phone app only',
    unsupportedSub: 'Heart rate works in the phone app on iPhone or Android.',
    refresh: 'Refresh',
    tryAgain: 'Try again',
  },
})

/** Figma "Heart rate": big live-looking number, the week, and training zones. */
export default function HeartScreen() {
  const t = useTheme()
  const s = useStrings(S)
  const { num, lang } = useLang()
  const a = useActivity()
  const h = useHealth()
  const age = h.assessment?.age ?? 27
  const max = 220 - age
  const withHr = a.days.filter(d => d.avgHr)
  const today = a.today
  const zones = [
    { l: s.z1, lo: 0.5, hi: 0.6 },
    { l: s.z2, lo: 0.6, hi: 0.7 },
    { l: s.z3, lo: 0.7, hi: 0.8 },
    { l: s.z4, lo: 0.8, hi: 0.9 },
    { l: s.z5, lo: 0.9, hi: 1 },
  ]
  const top = Math.max(120, ...withHr.map(d => d.maxHr ?? d.avgHr ?? 0))

  return (
    <Screen>
      <Header title={s.title} sub={s.sub} onBack={() => (router.canGoBack() ? router.back() : router.replace('/activity'))} />

      {/* Status: not available / not connected */}
      {a.status !== 'connected' ? (
        <Reveal i={1}>
          <Glass>
            <View style={{ alignItems: 'center', gap: 10, paddingVertical: 10 }}>
              <Beat size={92} />
              <Txt weight="display" size={20} center>{a.status === 'unsupported' ? s.unsupported : a.status === 'denied' ? s.denied : s.connect}</Txt>
              <Txt muted={1} size={13.5} center style={{ maxWidth: 290 }}>{a.status === 'unsupported' ? s.unsupportedSub : a.status === 'denied' ? s.deniedSub : s.connectSub}</Txt>
              {(a.status === 'idle' || a.status === 'denied') && <Btn solid title={a.status === 'denied' ? s.tryAgain : s.connect} icon="heart" onPress={() => activity.connect()} style={{ alignSelf: 'stretch', marginTop: 6 }} />}
            </View>
          </Glass>
        </Reveal>
      ) : withHr.length === 0 ? (
        <Reveal i={1}>
          <Glass>
            <View style={{ alignItems: 'center', gap: 10, paddingVertical: 10 }}>
              <Beat size={92} />
              <Txt weight="display" size={20} center>{s.noData}</Txt>
              <Txt muted={1} size={13.5} center style={{ maxWidth: 290 }}>{s.noDataSub}</Txt>
              <Btn title={s.refresh} icon="bolt" onPress={() => activity.sync()} disabled={a.syncing} />
            </View>
          </Glass>
        </Reveal>
      ) : (
        <>
          <Reveal i={1}>
            <View style={{ backgroundColor: t.paperInk, borderRadius: 28, padding: 22, alignItems: 'center', gap: 6 }}>
              <Beat size={74} />
              <Txt size={13} color={t.paper} style={{ opacity: 0.7, marginTop: 6 }}>{s.avgToday}</Txt>
              <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 6 }}>
                <Txt weight="display" size={56} color={t.paper} num>{today?.avgHr ? num(Math.round(today.avgHr)) : '—'}</Txt>
                <Txt size={15} color={t.paper} style={{ opacity: 0.7, marginBottom: 12 }}>{s.bpm}</Txt>
              </View>
              {today?.maxHr ? <Txt size={13} color={t.acc} weight="bold" num>{s.maxToday(num(Math.round(today.maxHr)))}</Txt> : null}
            </View>
          </Reveal>
          <Reveal i={2}>
            <Glass>
              <Txt weight="bold" style={{ marginBottom: 12 }}>{s.week}</Txt>
              <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 120, gap: 8 }}>
                {a.days.slice(-7).map(d => (
                  <View key={d.date} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
                    <View style={{ width: '100%', height: 100, justifyContent: 'flex-end' }}>
                      {d.avgHr ? (
                        <View style={{ height: `${(d.avgHr / top) * 100}%`, borderRadius: 8, backgroundColor: t.acc, opacity: d.date === today?.date ? 1 : 0.55 }} />
                      ) : <View style={{ height: 4, borderRadius: 2, backgroundColor: t.fill2 }} />}
                    </View>
                    <Txt size={10.5} muted={2}>{new Date(d.date + 'T12:00:00').toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', { weekday: 'narrow' })}</Txt>
                  </View>
                ))}
              </View>
            </Glass>
          </Reveal>
        </>
      )}

      {/* Zones (useful even before any reading) */}
      <Reveal i={3}>
        <Glass>
          <Txt weight="bold">{s.zones}</Txt>
          <Txt muted={1} size={12.5} num style={{ marginBottom: 10 }}>{s.zonesSub(num(max))}</Txt>
          {zones.map((z, i) => (
            <View key={z.l} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, borderTopWidth: i ? 1 : 0, borderColor: t.line }}>
              <View style={{ width: 10, height: 28, borderRadius: 5, backgroundColor: t.acc, opacity: 0.3 + i * 0.175 }} />
              <Txt weight="semibold" style={{ flex: 1 }}>{z.l}</Txt>
              <Txt muted={1} size={13} num>{num(Math.round(max * z.lo))}–{num(Math.round(max * z.hi))} {s.bpm}</Txt>
            </View>
          ))}
        </Glass>
      </Reveal>
    </Screen>
  )
}

/** A heart that beats twice a second (still when the phone asks for less motion). */
function Beat({ size }: { size: number }) {
  const t = useTheme()
  const reduce = useReducedMotion()
  const v = useSharedValue(1)
  useEffect(() => {
    if (reduce) return
    v.set(withRepeat(withSequence(withTiming(1.12, { duration: 140 }), withTiming(1, { duration: 140 }), withTiming(1.08, { duration: 120 }), withTiming(1, { duration: 400 })), -1))
  }, [reduce, v])
  const a = useAnimatedStyle(() => ({ transform: [{ scale: v.get() }] }))
  return (
    <Animated.View style={[{ width: size, height: size, borderRadius: size / 2, backgroundColor: t.acc + '22', alignItems: 'center', justifyContent: 'center' }, a]}>
      <Icon name="heart" size={size * 0.45} color={t.acc} />
    </Animated.View>
  )
}
