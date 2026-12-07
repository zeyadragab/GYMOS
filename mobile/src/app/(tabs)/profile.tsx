import { router } from 'expo-router'
import * as ImagePicker from 'expo-image-picker'
import { Image } from 'expo-image'
import { LinearGradient } from 'expo-linear-gradient'
import { useEffect, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import Animated, { Easing, useAnimatedProps, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated'
import Svg, { Line, Path, Text as SvgText } from 'react-native-svg'
import { badges, inbody, ME, records, weekCompletion, weekLabels } from '@/data/data'
import { useWorkout } from '@/data/workoutStore'
import { available, LANGS, strings, useLang, useStrings } from '@/i18n'
import { Icon, type IconName } from '@/ui/Icon'
import { Btn, Chip, CountUp, Glass, Press, Reveal, Rings, Screen, Txt, useApp } from '@/ui/kit'
import { signOut } from '@/data/session'
import { WatchCard } from '@/ui/WatchCard'
import { font, useTheme, type Grad } from '@/ui/theme'

const S = strings({
  ar: {
    needPhotoPerm: 'محتاجين إذن الوصول للصور',
    photoUpdated: 'صورتك اتحدثت',
    changePhoto: 'غيّر الصورة',
    addGymPhoto: 'ضيف صورتك في الجيم',
    level: (n: number) => `مستوى ${n}`,
    memberSince: 'عضو من مارس 2025',
    goalWith: (goal: string, coach: string) => `${goal} · مع ${coach}`,
    toNextLevel: (pts: number, next: number, lvl: number) => `${pts} / ${next} نقطة للمستوى ${lvl}`,
    streak: 'يوم ورا بعض',
    visits: 'زيارة الشهر ده',
    rank: 'ترتيبك في الجيم',
    dailyTitle: 'نسبة تمرينك كل يوم',
    dailySub: 'قد إيه خلصت من خطة اليوم',
    weekAvg: 'متوسط الأسبوع',
    rest: 'راحة',
    ringWorkout: 'التمرين',
    ringTime: '43 من 70 دقيقة',
    ringWater: '2 من 2.5 لتر مية',
    lastScan: 'آخر قياس 20 نوفمبر',
    weight: 'الوزن',
    fat: 'الدهون',
    muscle: 'العضل',
    kg: 'كجم',
    chartLabel: 'الوزن نزل 7.2 كجم، الدهون نزلت 5.6%، العضل زاد 2.9 كجم من يونيو لنوفمبر',
    beforeAfter: 'قبل وبعد',
    lostKg: '−7.2 كجم',
    start: 'البداية · يونيو',
    now: 'دلوقتي · ديسمبر',
    addPhoto: 'ضيف صورة',
    photosPrivate: 'الصور دي ليك إنت بس، ومحدش في الجيم يشوفها غير لو شاركتها مع الكوتش.',
    records: 'أرقامك القياسية',
    badges: 'الشارات',
    membership: 'اشتراكك وتجديده',
    membershipSub: 'فاضل 28 يوم',
    classes: 'الكلاسات',
    classesSub: 'احجز كلاسك الجاي',
    invite: 'ادعي صاحبك',
    inviteSub: 'يوم ببلاش + 500 نقطة',
    stats: 'إحصائياتي',
    statsSub: 'السكور، السعرات، النبض',
    assess: 'تقييم اللياقة',
    assessSub: 'السن والوزن والهدف · دقيقتين',
    meals: 'وجباتي',
    mealsSub: 'السعرات والبروتين كل يوم',
    nutrition: 'التغذية',
    nutritionSub: 'أكلات، سعرات وهدفك اليومي',
    activity: 'النشاط',
    activitySub: 'جري، مشي، ونبضات القلب',
    coach: 'كوتش AI',
    coachSub: 'اسأل عن الأكل والتمرين',
    settings: 'الإعدادات',
    settingsSub: 'الإشعارات، المظهر، اللغة',
    language: 'اللغة',
    langHint: 'التطبيق هيتغير على طول',
    logout: 'تسجيل الخروج',
    logoutDemo: 'ده نموذج، مفيش تسجيل خروج',
  },
  en: {
    needPhotoPerm: 'We need access to your photos',
    photoUpdated: 'Photo updated',
    changePhoto: 'Change photo',
    addGymPhoto: 'Add your gym photo',
    level: (n: number) => `Level ${n}`,
    memberSince: 'Member since Mar 2025',
    goalWith: (goal: string, coach: string) => `${goal} · with ${coach}`,
    toNextLevel: (pts: number, next: number, lvl: number) => `${pts} / ${next} points to level ${lvl}`,
    streak: 'days in a row',
    visits: 'visits this month',
    rank: 'your gym rank',
    dailyTitle: 'Daily workout %',
    dailySub: 'How much of today’s plan you finished',
    weekAvg: 'Weekly average',
    rest: 'Rest',
    ringWorkout: 'Workout',
    ringTime: '43 of 70 min',
    ringWater: '2 of 2.5 L water',
    lastScan: 'Last scan Nov 20',
    weight: 'Weight',
    fat: 'Body fat',
    muscle: 'Muscle',
    kg: 'kg',
    chartLabel: 'Weight down 7.2 kg, body fat down 5.6%, muscle up 2.9 kg from June to November',
    beforeAfter: 'Before & after',
    lostKg: '−7.2 kg',
    start: 'Start · Jun',
    now: 'Now · Dec',
    addPhoto: 'Add photo',
    photosPrivate: 'Only you can see these photos, unless you share them with your coach.',
    records: 'Your records',
    badges: 'Badges',
    membership: 'Membership & renewal',
    membershipSub: '28 days left',
    classes: 'Classes',
    classesSub: 'Book your next class',
    invite: 'Invite a friend',
    inviteSub: 'A free day + 500 points',
    stats: 'My stats',
    statsSub: 'Score, calories, heart rate',
    assess: 'Fitness assessment',
    assessSub: 'Age, weight and goal · 2 minutes',
    meals: 'Meal log',
    mealsSub: 'Calories and protein every day',
    nutrition: 'Nutrition',
    nutritionSub: 'Foods, calories and your daily goal',
    activity: 'Activity',
    activitySub: 'Running, walking and heart rate',
    coach: 'Coach AI',
    coachSub: 'Ask about food and training',
    settings: 'Settings',
    settingsSub: 'Notifications, appearance, language',
    language: 'Language',
    langHint: 'The app switches right away',
    logout: 'Log out',
    logoutDemo: 'This is a demo, there is no logout',
  },
})

export default function Profile() {
  const t = useTheme()
  const tr = useStrings(S)
  const { tx, lang, setLang } = useLang()
  const { toast } = useApp()
  const [photo, setPhoto] = useState<string | null>(null)
  const [before, setBefore] = useState<string | null>(null)
  const w = useWorkout()
  const total = w.list.reduce((a, e) => a + e.sets, 0)
  const todayPct = total ? Math.round((w.doneSets / total) * 100) : 0
  const week = weekCompletion.map((v, i) => (i === 5 ? todayPct : v))
  const trained = week.filter(v => v != null) as number[]
  const avg = Math.round(trained.reduce((a, b) => a + b, 0) / trained.length)
  const first = inbody[0]
  const last = inbody[inbody.length - 1]
  const langs = LANGS.filter(l => available.includes(l.id))

  const pick = async (set: (u: string) => void) => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (!perm.granted) return toast(tr.needPhotoPerm)
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, quality: 0.8 })
    if (!r.canceled) { set(r.assets[0].uri); toast(tr.photoUpdated) }
  }

  return (
    <Screen>
      {/* Cover photo */}
      <Reveal i={0}>
        <View style={{ height: 440, borderRadius: 34, overflow: 'hidden', borderWidth: 1, borderColor: t.rimHi }}>
          {photo ? <Image source={{ uri: photo }} style={StyleSheet.absoluteFill} contentFit="cover" /> : <PhotoPlaceholder />}
          <LinearGradient colors={[t.photoShadeTop, 'transparent', 'transparent', t.photoShade]} locations={[0, 0.3, 0.45, 1]} style={StyleSheet.absoluteFill} />
          <Press onPress={() => pick(setPhoto)} label={tr.changePhoto} style={{ position: 'absolute', top: 16, start: 16, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: t.photoPill, borderRadius: 99, paddingHorizontal: 12, paddingVertical: 8 }}>
            <Icon name="camera" size={16} color={t.onAcc} />
            <Txt size={12} weight="semibold" color={t.onAcc}>{photo ? tr.changePhoto : tr.addGymPhoto}</Txt>
          </Press>
          <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: 20, gap: 6 }}>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <View style={{ borderRadius: 99, overflow: 'hidden', paddingHorizontal: 10, paddingVertical: 3 }}>
                <LinearGradient colors={t.grad.action} style={StyleSheet.absoluteFill} />
                <Txt size={12} weight="bold" color={t.onAcc} num>{tr.level(ME.level)}</Txt>
              </View>
              <View style={{ borderRadius: 99, backgroundColor: t.onAccFill, paddingHorizontal: 10, paddingVertical: 3 }}>
                <Txt size={12} weight="semibold" color={t.onAcc}>{tr.memberSince}</Txt>
              </View>
            </View>
            <Txt weight="display" size={34} color={t.onAcc}>{tx(ME.name)}</Txt>
            <Txt size={14} color={t.onAcc2}>{tr.goalWith(tx(ME.goal), tx(ME.coach))}</Txt>
            <View style={{ height: 6, borderRadius: 3, backgroundColor: t.onAccFill, overflow: 'hidden' }}>
              <View style={{ height: '100%', width: `${(ME.points / ME.nextLevelAt) * 100}%`, backgroundColor: t.onAcc, borderRadius: 3 }} />
            </View>
            <Txt size={12} color={t.onAcc2} num>{tr.toNextLevel(ME.points, ME.nextLevelAt, ME.level + 1)}</Txt>
          </View>
        </View>
      </Reveal>

      {/* Stats */}
      <Reveal i={1} style={{ flexDirection: 'row', gap: 8 }}>
        {([
          { k: 'streak', v: ME.streak, l: tr.streak, icon: 'flame', c: t.hue.orange },
          { k: 'visits', v: 18, l: tr.visits, icon: 'scan', c: t.hue.cyan },
          { k: 'rank', v: 12, l: tr.rank, icon: 'trophy', c: t.hue.gold, pre: '#' },
        ] as { k: string; v: number; l: string; icon: IconName; c: string; pre?: string }[]).map(x => (
          <Glass key={x.k} pad={12} r={22} style={{ flex: 1 }}>
            <View style={{ alignItems: 'center', gap: 2 }}>
              <Icon name={x.icon} size={20} color={x.c} />
              <View style={{ flexDirection: 'row', direction: 'ltr' }}>
                {x.pre && <Txt weight="display" size={24} color={x.c}>{x.pre}</Txt>}
                <CountUp value={x.v} weight="display" size={24} color={x.c} />
              </View>
              <Txt muted={1} size={11} center>{x.l}</Txt>
            </View>
          </Glass>
        ))}
      </Reveal>

      {/* Daily % */}
      <Reveal i={2}>
        <Glass>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
            <View style={{ flex: 1 }}>
              <Txt weight="display" size={18}>{tr.dailyTitle}</Txt>
              <Txt muted={1} size={12}>{tr.dailySub}</Txt>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Txt weight="display" size={24} num>{avg}%</Txt>
              <Txt muted={2} size={11}>{tr.weekAvg}</Txt>
            </View>
          </View>
          <View style={{ flexDirection: 'row', height: 160, gap: 9 }}>
            {week.map((v, i) => (
              <View key={i} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
                <Txt size={10} muted={1} num>{v == null ? '' : `${v}%`}</Txt>
                <View style={{ flex: 1, alignSelf: 'stretch', borderRadius: 14, backgroundColor: t.fill, overflow: 'hidden', justifyContent: 'flex-end' }}>
                  {v != null ? <Grow pct={Math.max(v, 6)} delay={350 + i * 80} colors={v >= 100 ? t.grad.good : i === 5 ? t.ring.move : t.grad.magenta} /> : <Txt size={10} muted={2} center style={{ marginBottom: 'auto', marginTop: 'auto' }}>{tr.rest}</Txt>}
                </View>
                <Txt size={12} weight="semibold" color={i === 5 ? t.accInk : t.fg3}>{tx(weekLabels[i])}</Txt>
              </View>
            ))}
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 16, paddingTop: 16, borderTopWidth: StyleSheet.hairlineWidth, borderColor: t.line }}>
            <Rings size={84} stroke={9} rings={[{ value: todayPct, color: t.ring.move }, { value: 62, color: t.ring.time }, { value: 80, color: t.ring.water }]} />
            <View style={{ flex: 1, gap: 4 }}>
              {[[t.ring.move[1], tr.ringWorkout, `${todayPct}%`], [t.ring.time[1], tr.ringTime, '62%'], [t.ring.water[1], tr.ringWater, '80%']].map(([c, l, v]) => (
                <View key={c + l} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: c }} />
                  <Txt size={13} style={{ flex: 1 }}>{l}</Txt>
                  <Txt size={13} weight="bold" num>{v}</Txt>
                </View>
              ))}
            </View>
          </View>
        </Glass>
      </Reveal>

      {/* Watch / health-app activity (renders nothing on web) */}
      <Reveal i={3}>
        <WatchCard />
      </Reveal>

      {/* InBody */}
      <Reveal i={3}>
        <Glass>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Txt weight="display" size={18}>InBody</Txt>
            <Txt muted={2} size={12}>{tr.lastScan}</Txt>
          </View>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
            {[
              { k: 'weight', l: tr.weight, v: last.weight, d: last.weight - first.weight, u: tr.kg, good: -1 },
              { k: 'fat', l: tr.fat, v: last.fat, d: last.fat - first.fat, u: '%', good: -1 },
              { k: 'muscle', l: tr.muscle, v: last.muscle, d: last.muscle - first.muscle, u: tr.kg, good: 1 },
            ].map(m => (
              <View key={m.k} style={{ flex: 1, padding: 12, borderRadius: 18, backgroundColor: t.fill, gap: 2 }}>
                <Txt muted={1} size={12}>{m.l}</Txt>
                <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 3 }}>
                  <CountUp value={m.v} digits={1} weight="display" size={20} />
                  <Txt muted={1} size={11}>{m.u}</Txt>
                </View>
                <Txt size={12} weight="semibold" num color={m.d * m.good > 0 ? t.good : t.bad}>{m.d > 0 ? '+' : ''}{m.d.toFixed(1)}</Txt>
              </View>
            ))}
          </View>
          <InbodyChart />
        </Glass>
      </Reveal>

      {/* Before / now */}
      <Reveal i={4}>
        <Glass>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <Txt weight="display" size={18}>{tr.beforeAfter}</Txt>
            <Chip tone="good">{tr.lostKg}</Chip>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {[{ k: 'before', uri: before, l: tr.start, onPick: () => pick(setBefore) }, { k: 'now', uri: photo, l: tr.now, onPick: () => pick(setPhoto) }].map(x => (
              <Press key={x.k} onPress={x.onPick} label={x.l} style={{ flex: 1, aspectRatio: 3 / 4, borderRadius: 22, overflow: 'hidden', backgroundColor: t.fill, alignItems: 'center', justifyContent: 'center' }}>
                {x.uri ? <Image source={{ uri: x.uri }} style={StyleSheet.absoluteFill} contentFit="cover" /> : <View style={{ alignItems: 'center', gap: 4 }}><Icon name="camera" size={22} color={t.fg2} /><Txt muted={1} size={12}>{tr.addPhoto}</Txt></View>}
                <View style={{ position: 'absolute', left: 8, right: 8, bottom: 8, borderRadius: 99, backgroundColor: t.photoPill, paddingVertical: 4 }}>
                  <Txt size={11} weight="semibold" color={t.onAcc} center>{x.l}</Txt>
                </View>
              </Press>
            ))}
          </View>
          <Txt muted={2} size={12} style={{ marginTop: 8 }}>{tr.photosPrivate}</Txt>
        </Glass>
      </Reveal>

      {/* Records */}
      <Reveal i={5}>
        <Glass>
          <Txt weight="display" size={18} style={{ marginBottom: 4 }}>{tr.records}</Txt>
          {records.map((r, i) => (
            <View key={r.lift} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderTopWidth: i ? StyleSheet.hairlineWidth : 0, borderColor: t.line }}>
              <View style={{ width: 40, height: 40, borderRadius: 14, backgroundColor: t.fill, alignItems: 'center', justifyContent: 'center' }}><Icon name="dumbbell" size={18} color={t.fg} /></View>
              <Txt weight="semibold" style={{ flex: 1 }}>{r.lift}</Txt>
              <Txt muted={2} size={13} num style={{ textDecorationLine: 'line-through' }}>{r.from}</Txt>
              <Txt weight="display" size={18} num>{r.to}</Txt>
              <Chip tone="good">{`+${Math.round(((r.to - r.from) / r.from) * 100)}%`}</Chip>
            </View>
          ))}
        </Glass>
      </Reveal>

      {/* Badges */}
      <Reveal i={6}>
        <Glass>
          <Txt weight="display" size={18} style={{ marginBottom: 12 }}>{tr.badges}</Txt>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 16 }}>
            {badges.map((b, i) => (
              <View key={b.id} style={{ width: '33.33%', alignItems: 'center', gap: 6 }}>
                <View style={{ width: 64, height: 64, borderRadius: 32, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: t.fill }}>
                  {b.got && <LinearGradient colors={t.grad.spectrum} start={{ x: i % 2, y: 0 }} end={{ x: 1 - (i % 2), y: 1 }} style={StyleSheet.absoluteFill} />}
                  <View style={{ width: 54, height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center', backgroundColor: b.got ? t.glassThick : 'transparent' }}>
                    <Icon name={b.got ? (['star', 'medal', 'flame', 'target', 'trophy', 'users'] as const)[i] : 'lock'} size={24} color={b.got ? t.fg : t.fg3} />
                  </View>
                </View>
                <Txt size={11} weight="semibold" center color={b.got ? t.fg : t.fg3}>{tx(b.name)}</Txt>
              </View>
            ))}
          </View>
        </Glass>
      </Reveal>

      <Reveal i={7}>
        <Glass pad={6}>
          {([['card', tr.membership, tr.membershipSub, '/renew'], ['calendar', tr.classes, tr.classesSub, '/classes'], ['gift', tr.invite, tr.inviteSub, '/invite'], ['chart', tr.stats, tr.statsSub, '/stats'], ['target', tr.assess, tr.assessSub, '/assessment'], ['list', tr.meals, tr.mealsSub, '/meals'], ['flame', tr.nutrition, tr.nutritionSub, '/nutrition'], ['pulse', tr.activity, tr.activitySub, '/activity'], ['sparkle', tr.coach, tr.coachSub, '/coach-chats'], ['user', tr.settings, tr.settingsSub, '/settings']] as const).map(([ic, l, sub, href], k) => (
            <Press key={href} onPress={() => router.push(href)} label={l} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderTopWidth: k ? StyleSheet.hairlineWidth : 0, borderColor: t.line }}>
              <View style={{ width: 40, height: 40, borderRadius: 14, backgroundColor: t.fill, alignItems: 'center', justifyContent: 'center' }}><Icon name={ic} size={19} color={t.fg} /></View>
              <View style={{ flex: 1 }}>
                <Txt weight="semibold">{l}</Txt>
                <Txt muted={1} size={12}>{sub}</Txt>
              </View>
              <Icon name="chevron" size={18} color={t.fg3} />
            </Press>
          ))}
        </Glass>
      </Reveal>

      {/* Language */}
      {langs.length > 1 && (
        <Reveal i={8}>
          <Glass>
            <Txt weight="display" size={18} style={{ marginBottom: 10 }}>{tr.language}</Txt>
            <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: 8 }}>
              {langs.map(l => {
                const on = lang === l.id
                return (
                  <Pressable key={l.id} onPress={() => setLang(l.id)} accessibilityRole="radio" accessibilityState={{ selected: on, checked: on }} accessibilityLabel={l.name}
                    style={{ flex: 1, height: 42, borderRadius: 99, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? t.acc : t.fill }}>
                    <Txt weight="semibold" size={14} color={on ? t.onAcc : t.fg2} style={{ writingDirection: l.dir, textAlign: 'center' }}>{l.name}</Txt>
                  </Pressable>
                )
              })}
            </View>
            <Txt muted={2} size={12} style={{ marginTop: 8 }}>{tr.langHint}</Txt>
          </Glass>
        </Reveal>
      )}

      <Reveal i={9}>
        <Btn title={tr.logout} icon="logout" onPress={() => { signOut(); router.replace('/login') }} />
      </Reveal>
    </Screen>
  )
}

function Grow({ pct, delay, colors }: { pct: number; delay: number; colors: Grad }) {
  const v = useSharedValue(0)
  useEffect(() => { v.value = withDelay(delay, withTiming(1, { duration: 900, easing: Easing.bezier(0.65, 0, 0.35, 1) })) }, [delay, v])
  const a = useAnimatedStyle(() => ({ height: `${pct * v.value}%` }))
  return (
    <Animated.View style={[{ borderRadius: 14, overflow: 'hidden' }, a]}>
      <LinearGradient colors={colors} style={StyleSheet.absoluteFill} />
    </Animated.View>
  )
}

const APath = Animated.createAnimatedComponent(Path)
function DrawPath({ d, color, delay }: { d: string; color: string; delay: number }) {
  const p = useSharedValue(0)
  useEffect(() => { p.value = withDelay(delay, withTiming(1, { duration: 1400, easing: Easing.bezier(0.65, 0, 0.35, 1) })) }, [delay, p])
  const props = useAnimatedProps(() => ({ strokeDashoffset: 1000 * (1 - p.value) }))
  return <APath d={d} fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" strokeDasharray="1000 1000" animatedProps={props} />
}

function InbodyChart() {
  const t = useTheme()
  const tr = useStrings(S)
  const { tx, rtl } = useLang()
  const W = 340, H = 150, P = { l: 6, r: 6, t: 16, b: 22 }
  const xs = (i: number) => P.l + (i * (W - P.l - P.r)) / (inbody.length - 1)
  const line = (vals: number[], min: number, max: number) => {
    const pts = vals.map((v, i) => [xs(i), P.t + (1 - (v - min) / (max - min)) * (H - P.t - P.b)] as const)
    return pts.reduce((d, [x, y], i) => {
      if (!i) return `M${x},${y}`
      const [px, py] = pts[i - 1]
      const cx = (px + x) / 2
      return `${d} C${cx},${py} ${cx},${y} ${x},${y}`
    }, '')
  }
  // The chart reads left to right (time) in both languages; only the legend follows the reading direction.
  const row = rtl ? 'row-reverse' : 'row'
  return (
    <View style={{ marginTop: 14, direction: 'ltr' }}>
      <Svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} accessibilityLabel={tr.chartLabel}>
        {[0, 1, 2].map(i => <Line key={i} x1={P.l} x2={W - P.r} y1={P.t + (i * (H - P.t - P.b)) / 2} y2={P.t + (i * (H - P.t - P.b)) / 2} stroke={t.line} strokeDasharray="3 5" />)}
        <DrawPath d={line(inbody.map(d => d.weight), 80, 91)} color={t.ring.move[0]} delay={400} />
        <DrawPath d={line(inbody.map(d => d.fat), 18, 27)} color={t.ring.time[1]} delay={600} />
        <DrawPath d={line(inbody.map(d => d.muscle), 33, 38)} color={t.ring.water[1]} delay={800} />
        {inbody.map((d, i) => (
          <SvgText key={d.date} x={xs(i)} y={H - 4} fontSize={10} fontFamily={font.regular} fill={t.fg3} textAnchor={i === 0 ? 'start' : i === inbody.length - 1 ? 'end' : 'middle'}>{tx(d.label)}</SvgText>
        ))}
      </Svg>
      <View style={{ flexDirection: row, gap: 14, marginTop: 4 }}>
        {[[t.ring.move[0], tr.weight], [t.ring.time[1], tr.fat], [t.ring.water[1], tr.muscle]].map(([c, l]) => (
          <View key={c + l} style={{ flexDirection: row, alignItems: 'center', gap: 5 }}>
            <View style={{ width: 12, height: 3, borderRadius: 2, backgroundColor: c }} />
            <Txt size={11} muted={1}>{l}</Txt>
          </View>
        ))}
      </View>
    </View>
  )
}

function PhotoPlaceholder() {
  const t = useTheme()
  return (
    <Svg width="100%" height="100%" viewBox="0 0 400 460" preserveAspectRatio="xMidYMid slice" style={StyleSheet.absoluteFill}>
      <Path d="M0 0H400V460H0Z" fill={t.art[0]} />
      <Path d="M0 260 C120 200 260 320 400 240 V460 H0Z" fill={t.art[1]} opacity={0.8} />
      <Path d="M0 360 C140 300 280 420 400 340 V460 H0Z" fill={t.art[2]} opacity={0.7} />
      <Path d="M40 60v360M360 60v360M40 150h320" stroke={t.onAcc} strokeOpacity={0.18} strokeWidth={10} strokeLinecap="round" />
      <Path d="M200 136a34 34 0 1 1 0 68 34 34 0 0 1 0-68zM150 230c0-20 22-30 50-30s50 10 50 30l-6 120h-88zM150 238L95 150l18-10 57 82zM250 238l55-88-18-10-57 82zM60 128h280v12H60zM160 350h34l-6 100h-26zM206 350h34l-2 100h-26z" fill={t.onAcc} fillOpacity={0.22} />
    </Svg>
  )
}
