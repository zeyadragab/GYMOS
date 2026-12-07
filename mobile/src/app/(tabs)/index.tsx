import { LinearGradient } from 'expo-linear-gradient'
import { router } from 'expo-router'
import { useEffect } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withTiming, Easing } from 'react-native-reanimated'
import { classes, forecast, ME, todayPlan, units } from '@/data/data'
import { ClassCard } from '@/ui/ClassCard'
import { leaderboard, myPoints, useComp } from '@/data/store'
import { useWorkout } from '@/data/workoutStore'
import { dayKey, kcalOf, useHealth } from '@/data/healthStore'
import { motion } from '@/ui/motion'
import { strings, useLang, useStrings } from '@/i18n'
import { Icon, type IconName } from '@/ui/Icon'
import { Avatar } from '@/ui/Avatar'
import { Logo } from '@/ui/Logo'
import { Chip, CountUp, Glass, HotCard, HScroll, Press, Reveal, Rings, Screen, Track, Txt } from '@/ui/kit'
import { useTheme, type Grad, type GradName } from '@/ui/theme'

const S = strings({
  ar: {
    profile: 'بروفايلي',
    hey: (name: string) => {
      const h = new Date().getHours()
      return `${h < 12 ? 'صباح الخير' : h < 18 ? 'نهارك سعيد' : 'مساء الخير'} يا ${name}`
    },
    days: 'يوم',
    praise1: 'ده يومك الـ',
    praise2: ' ورا بعض. إنت أقوى بـ',
    praise3: ' من يونيو، كمّل كده.',
    winRecord: 'رقم قياسي جديد',
    winRecordSub: (kg: string) => `Bench Press 95 ${kg}`,
    winWeek: 'أحسن أسبوع ليك',
    winWeekSub: '4 تمرينات من 5',
    winGoal: 'قربت من هدفك',
    winGoalSub: 'فاضل 4.8% دهون',
    quiet: 'الجيم هادي دلوقتي',
    inside: (n: number, cap: number) => `${n} شخص جوه من ${cap}`,
    best1: 'أهدى وقت النهارده ',
    best2: ' · زحمة ',
    best3: ' بس',
    todayWorkout: 'تمرينة النهارده',
    workoutMeta: (done: number, total: number) => `${done}/${total} مجموعة · 43 دقيقة · 2 لتر مية`,
    liveChallenge: (days: number) => `التحدي الجاري · فاضل ${days} يوم`,
    pointsOf: (pts: number, people: number) => `${pts} نقطة · من ${people} مشترك`,
    todayClasses: 'كلاسات النهارده',
    allClasses: 'كل الكلاسات',
    membership: 'اشتراكك',
    notifications: (n: number) => (n ? `الإشعارات · ${n} جديد` : 'الإشعارات'),
    search: 'البحث',
    water: 'المية',
    score: 'سكور اللياقة',
    takeAssess: 'اعرف السكور بتاعك',
    twoMin: 'تقييم في دقيقتين',
    seeStats: 'شوف إحصائياتك',
    meals: 'وجباتي',
    kcal: 'سعرة',
    protein: (g: number) => `${g} جم بروتين النهارده`,
    coach: 'كوتش AI',
    askCoach: 'اسأل الكوتش',
    coachSub: 'أكل، تمرين، كلاسات',
    sub1: 'اشتراكك · فاضل ',
    sub2: ' يوم',
  },
  en: {
    profile: 'My profile',
    hey: (name: string) => {
      const h = new Date().getHours()
      return `${h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'}, ${name}`
    },
    days: 'days',
    praise1: 'Day ',
    praise2: ' in a row. You are ',
    praise3: ' stronger than in June. Keep it up.',
    winRecord: 'New personal best',
    winRecordSub: (kg: string) => `Bench Press 95 ${kg}`,
    winWeek: 'Your best week yet',
    winWeekSub: '4 of 5 workouts',
    winGoal: 'Close to your goal',
    winGoalSub: '4.8% body fat to go',
    quiet: 'The gym is quiet now',
    inside: (n: number, cap: number) => `${n} of ${cap} people inside`,
    best1: 'Quietest today at ',
    best2: ' · only ',
    best3: ' busy',
    todayWorkout: "Today's workout",
    workoutMeta: (done: number, total: number) => `${done}/${total} sets · 43 min · 2 L water`,
    liveChallenge: (days: number) => `Live challenge · ${days} ${days === 1 ? 'day' : 'days'} left`,
    pointsOf: (pts: number, people: number) => `${pts} points · ${people} taking part`,
    todayClasses: "Today's classes",
    allClasses: 'All classes',
    membership: 'Your membership',
    notifications: (n: number) => (n ? `Notifications · ${n} new` : 'Notifications'),
    search: 'Search',
    water: 'Water',
    score: 'Fitness score',
    takeAssess: 'Find your score',
    twoMin: 'A 2-minute check',
    seeStats: 'See your stats',
    meals: 'Meals',
    kcal: 'kcal',
    protein: (g: number) => `${g} g protein today`,
    coach: 'Coach AI',
    askCoach: 'Ask your coach',
    coachSub: 'Food, training, classes',
    sub1: 'Membership · ',
    sub2: ' days left',
  },
})

export default function Home() {
  const t = useTheme()
  const st = useStrings(S)
  const { tx } = useLang()
  const w = useWorkout()
  const hl = useHealth()
  const todayMeals = hl.meals.filter(m => m.date === dayKey(0))
  const todayKcal = todayMeals.reduce((a, m) => a + kcalOf(m), 0)
  const todayProtein = todayMeals.reduce((a, m) => a + m.protein, 0)
  const total = todayPlan.exercises.reduce((a, e) => a + e.sets, 0)
  const pct = Math.round((w.doneSets / total) * 100)
  const s = useComp(x => x)
  const live = s.comps.find(c => c.id === 'dec-iron')!
  const me = leaderboard(s, live).find(r => r.id === 'me')
  const best = forecast.reduce((a, b) => (b.v < a.v ? b : a))

  const wins: { icon: IconName; t: string; s: string; g: GradName }[] = [
    { icon: 'trophy', t: st.winRecord, s: st.winRecordSub(tx(units.kg)), g: 'gold' },
    { icon: 'flame', t: st.winWeek, s: st.winWeekSub, g: 'action' },
    { icon: 'target', t: st.winGoal, s: st.winGoalSub, g: 'cool' },
  ]

  return (
    <Screen>
      <Reveal i={0}><Logo size={40} /></Reveal>

      {/* Greeting */}
      <Reveal i={0} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Press onPress={() => router.push('/profile')} label={st.profile}><Avatar name={tx(ME.name)} size={52} ring /></Press>
        <View style={{ flex: 1 }}>
          <Txt weight="display" size={21}>{st.hey(tx(ME.first))}</Txt>
        </View>
        <Press onPress={() => router.push('/search')} label={st.search} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: t.fill2, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="search" size={20} color={t.fg} />
        </Press>
        <Press onPress={() => router.push('/notifications')} label={st.notifications(hl.unread)} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: t.fill2, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="bell" size={21} color={t.fg} />
          {hl.unread > 0 && (
            <Animated.View entering={motion.pop()} exiting={motion.crossOut()} style={{ position: 'absolute', top: 6, right: 6, minWidth: 17, height: 17, paddingHorizontal: 4, borderRadius: 9, backgroundColor: t.acc, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: t.base }}>
              <Txt size={9.5} weight="bold" num color={t.onAcc} style={{ lineHeight: 12 }}>{hl.unread}</Txt>
            </Animated.View>
          )}
        </Press>
      </Reveal>

      {/* Praise + wins */}
      <Reveal i={1} style={{ gap: 12 }}>
        <Txt muted={1} size={16}>
          {st.praise1}<Txt weight="bold" size={16} num>{ME.streak}</Txt>{st.praise2}<Txt weight="bold" size={16} color={t.accInk} num>19%</Txt>{st.praise3}
        </Txt>
        <HScroll gap={10}>
          {wins.map(x => (
            <Glass key={x.g} pad={12} r={22} style={{ width: 224 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View style={{ width: 40, height: 40, borderRadius: 14, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
                  <LinearGradient colors={t.grad[x.g]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
                  <Icon name={x.icon} size={20} color={t.onAcc} />
                </View>
                <View style={{ flex: 1 }}>
                  <Txt weight="bold" size={14} numberOfLines={1}>{x.t}</Txt>
                  <Txt muted={1} size={12} numberOfLines={1}>{x.s}</Txt>
                </View>
              </View>
            </Glass>
          ))}
        </HScroll>
      </Reveal>

      {/* Crowd meter */}
      <Reveal i={2}>
        <Glass>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Chip tone="good" dot>{st.quiet}</Chip>
            <Txt muted={2} size={12}>{tx(ME.branch)}</Txt>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 14, marginTop: 10 }}>
            <View>
              <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
                <CountUp value={34} weight="display" size={64} style={{ lineHeight: 70 }} />
                <Txt weight="display" size={34} style={{ marginBottom: 8 }}>%</Txt>
              </View>
              <Txt muted={1} size={13} num>{st.inside(61, 180)}</Txt>
            </View>
            <View style={{ flex: 1, height: 96, flexDirection: 'row', alignItems: 'flex-end', gap: 5 }}>
              {forecast.map((f, i) => (
                <View key={f.h} style={{ flex: 1, alignItems: 'center', gap: 4, justifyContent: 'flex-end', height: '100%' }}>
                  <Bar h={Math.max(10, f.v * 0.8)} delay={400 + i * 70} colors={f.h === best.h ? t.grad.good : f.v > 60 ? t.grad.action : [t.fill2, t.fill2]} />
                  <Txt size={10} num weight={f.h === best.h ? 'bold' : 'regular'} color={f.h === best.h ? t.good : t.fg3}>{f.h}</Txt>
                </View>
              ))}
            </View>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 }}>
            <Icon name="sparkle" size={16} color={t.good} />
            <Txt size={14}>{st.best1}<Txt weight="bold" size={14} num>{best.h}:00</Txt>{st.best2}<Txt weight="bold" size={14} num>{best.v}%</Txt>{st.best3}</Txt>
          </View>
        </Glass>
      </Reveal>

      {/* Today's workout */}
      <Reveal i={3}>
        <Press onPress={() => router.push('/workout')} label={st.todayWorkout}>
          <Glass>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
              <View style={{ alignItems: 'center', justifyContent: 'center' }}>
                <Rings size={112} stroke={11} rings={[{ value: pct, color: t.ring.move }, { value: 62, color: t.ring.time }, { value: 80, color: t.ring.water }]} />
                <Txt weight="bold" size={18} num style={{ position: 'absolute' }}>{pct}%</Txt>
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Txt muted={2} size={12}>{st.todayWorkout}</Txt>
                <Txt weight="display" size={21}>{todayPlan.title}</Txt>
                <Txt muted={1} size={13}>{tx(todayPlan.focus)}</Txt>
                <Txt muted={1} size={12} num style={{ marginTop: 4 }}>{st.workoutMeta(w.doneSets, total)}</Txt>
              </View>
              <Icon name="chevron" size={20} color={t.fg3} />
            </View>
          </Glass>
        </Press>
      </Reveal>

      {/* Water + score */}
      <Reveal i={4} style={{ flexDirection: 'row', gap: 10 }}>
        <Press onPress={() => router.push('/water')} label={st.water} style={{ flex: 1 }}>
          <Glass pad={14} r={24}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Txt muted={1} size={13}>{st.water}</Txt>
              <Icon name="drop" size={18} color={t.cyan} />
            </View>
            <Txt weight="display" size={24} num style={{ marginTop: 4, writingDirection: 'ltr' }}>{(hl.waterMl / 1000).toFixed(2)}<Txt muted={1} size={13}> / {(hl.goalMl / 1000).toFixed(1)} L</Txt></Txt>
            <View style={{ marginTop: 8 }}><Track value={Math.min(100, (hl.waterMl / hl.goalMl) * 100)} height={6} /></View>
          </Glass>
        </Press>
        <Press onPress={() => router.push(hl.assessment ? '/stats' : '/assessment')} label={st.score} style={{ flex: 1 }}>
          <Glass pad={14} r={24}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Txt muted={1} size={13}>{st.score}</Txt>
              <Icon name="chart" size={18} color={t.accInk} />
            </View>
            {hl.assessment ? (
              <CountUp value={hl.assessment.score} weight="display" size={24} style={{ marginTop: 4 }} />
            ) : (
              <Txt weight="bold" size={15} style={{ marginTop: 6 }} numberOfLines={2}>{st.takeAssess}</Txt>
            )}
            <Txt muted={2} size={11.5} style={{ marginTop: 4 }} numberOfLines={1}>{hl.assessment ? st.seeStats : st.twoMin}</Txt>
          </Glass>
        </Press>
      </Reveal>
      <Reveal i={4} style={{ flexDirection: 'row', gap: 10, marginTop: -4 }}>
        <Press onPress={() => router.push('/meals')} label={st.meals} style={{ flex: 1 }}>
          <Glass pad={14} r={24}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Txt muted={1} size={13}>{st.meals}</Txt>
              <Icon name="list" size={18} color={t.hue.amber} />
            </View>
            <Txt weight="display" size={24} num style={{ marginTop: 4 }}>{todayKcal}<Txt muted={1} size={13}> {st.kcal}</Txt></Txt>
            <Txt muted={2} size={11.5} style={{ marginTop: 4 }} numberOfLines={1}>{st.protein(todayProtein)}</Txt>
          </Glass>
        </Press>
        <Press onPress={() => router.push('/coach-chats')} label={st.coach} style={{ flex: 1 }}>
          <Glass pad={14} r={24}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Txt muted={1} size={13}>{st.coach}</Txt>
              <Icon name="sparkle" size={18} color={t.accInk} />
            </View>
            <Txt weight="bold" size={15} style={{ marginTop: 6 }} numberOfLines={2}>{st.askCoach}</Txt>
            <Txt muted={2} size={11.5} style={{ marginTop: 4 }} numberOfLines={1}>{st.coachSub}</Txt>
          </Glass>
        </Press>
      </Reveal>

      {/* Challenge */}
      <Reveal i={5}>
        <Press onPress={() => router.push('/challenge/dec-iron')} label={tx(live.title)}>
          <HotCard>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Txt size={12} weight="semibold" color={t.onAcc2}>{st.liveChallenge(27)}</Txt>
              <Icon name="trophy" size={20} color={t.onAcc} />
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 8 }}>
              <View style={{ flex: 1 }}>
                <Txt weight="display" size={21} color={t.onAcc}>{tx(live.title)}</Txt>
                <Txt size={13} color={t.onAcc2} num style={{ marginTop: 4 }}>{st.pointsOf(myPoints(s, live.id), live.participants.length + 1)}</Txt>
              </View>
              <Txt weight="display" size={48} color={t.onAcc} num style={{ lineHeight: 54 }}>#{me?.rank}</Txt>
            </View>
          </HotCard>
        </Press>
      </Reveal>

      {/* Classes */}
      <Reveal i={6} style={{ gap: 10 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Txt weight="display" size={19}>{st.todayClasses}</Txt>
          <Press onPress={() => router.push('/classes')} label={st.allClasses}><Txt weight="semibold" size={14} color={t.accInk}>{st.allClasses}</Txt></Press>
        </View>
        <HScroll gap={12}>
          {classes.filter(c => c.day === 0).map(c => <ClassCard key={c.id} c={c} />)}
        </HScroll>
      </Reveal>

      {/* Subscription */}
      <Reveal i={7}>
        <Press onPress={() => router.push('/renew')} label={st.membership}>
          <Glass>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={{ width: 44, height: 44, borderRadius: 16, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
                <LinearGradient colors={t.grad.royal} style={StyleSheet.absoluteFill} />
                <Icon name="card" size={20} color={t.onAcc} />
              </View>
              <View style={{ flex: 1, gap: 6 }}>
                <Txt weight="semibold">{st.sub1}<Txt weight="bold" num>28</Txt>{st.sub2}</Txt>
                <Track value={69} />
              </View>
              <Icon name="chevron" size={18} color={t.fg3} />
            </View>
          </Glass>
        </Press>
      </Reveal>
    </Screen>
  )
}

function Bar({ h, delay, colors }: { h: number; delay: number; colors: Grad }) {
  const v = useSharedValue(0)
  useEffect(() => {
    v.value = withDelay(delay, withTiming(1, { duration: 900, easing: Easing.bezier(0.65, 0, 0.35, 1) }))
  }, [delay, v])
  const a = useAnimatedStyle(() => ({ height: h * v.value }))
  return (
    <Animated.View style={[{ width: '100%', borderRadius: 99, overflow: 'hidden' }, a]}>
      <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} style={StyleSheet.absoluteFill} />
    </Animated.View>
  )
}
