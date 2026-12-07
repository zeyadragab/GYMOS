import { LinearGradient } from 'expo-linear-gradient'
import * as ImagePicker from 'expo-image-picker'
import { router } from 'expo-router'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { StyleSheet, useWindowDimensions, View } from 'react-native'
import Animated, {
  Easing, FadeInLeft, FadeInRight, interpolate, useAnimatedProps, useAnimatedReaction, useAnimatedRef, useAnimatedScrollHandler,
  useAnimatedStyle, useSharedValue, withTiming, Extrapolation, type SharedValue,
} from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Svg, { Circle, Defs, LinearGradient as SvgLinear, Path, Stop } from 'react-native-svg'
import { scheduleOnRN } from 'react-native-worklets'
import { ME } from '@/data/data'
import { health, scoreOf, useHealth, type Gender, type Goal } from '@/data/healthStore'
import { setPrefs, usePrefs } from '@/data/prefs'
import { Avatar, PresetFace, PRESETS } from '@/ui/Avatar'
import { strings, useLang, useStrings } from '@/i18n'
import { Icon, type IconName } from '@/ui/Icon'
import { Btn, Chip, CountUp, Face, Glass, Press, Rings, tap, Txt, useApp } from '@/ui/kit'
import { dur, ease, timing } from '@/ui/motion'
import { radius, useTheme } from '@/ui/theme'

const S = strings({
  ar: {
    back: 'رجوع',
    step: (n: number, of: number) => `${n} من ${of}`,
    title: 'تقييم اللياقة',
    goalQ: 'إيه هدفك الأساسي؟',
    goalHint: 'هنظبط خطتك وتحدياتك على أساسه',
    ageQ: 'عندك كام سنة؟',
    ageHint: 'اسحب لفوق أو لتحت',
    years: 'سنة',
    weightQ: 'وزنك كام دلوقتي؟',
    weightHint: 'اسحب المسطرة يمين أو شمال',
    levelQ: 'مستوى لياقتك إيه؟',
    levelHint: 'كن صريح، هنبدأ من مكانك',
    next: 'كمّل',
    seeScore: 'شوف النتيجة',
    save: 'احفظ النتيجة',
    saved: 'اتحفظ تقييمك',
    scoreTitle: 'سكور لياقتك',
    scoreSub: 'من 100 · بنحدثه بعد كل InBody',
    goal: 'الهدف',
    age: 'السن',
    weight: 'الوزن',
    level: 'المستوى',
    redo: 'عيد التقييم',
    genderQ: 'إنت راجل ولا ست؟',
    genderHint: 'بيساعدنا نظبط السعرات والأوزان',
    male: 'راجل',
    female: 'ست',
    noSay: 'مش عايز أقول',
    focusQ: 'عايز تركز على إيه كمان؟',
    focusHint: 'اختار كل اللي يناسبك',
    avatarQ: 'اختار شكلك في التطبيق',
    avatarHint: 'صورة ليك أو أفاتار جاهز',
    upload: 'ارفع صورة',
    needPerm: 'محتاجين إذن الصور',
    initials: 'الحروف',
    gender: 'النوع',
    focus: 'التركيز',
  },
  en: {
    back: 'Back',
    step: (n: number, of: number) => `${n} of ${of}`,
    title: 'Fitness assessment',
    goalQ: "What's your main goal?",
    goalHint: 'We tune your plan and challenges to it',
    ageQ: 'How old are you?',
    ageHint: 'Swipe up or down',
    years: 'years',
    weightQ: "What's your weight now?",
    weightHint: 'Drag the ruler left or right',
    levelQ: "What's your fitness level?",
    levelHint: "Be honest, we'll start where you are",
    next: 'Continue',
    seeScore: 'See my score',
    save: 'Save result',
    saved: 'Assessment saved',
    scoreTitle: 'Your fitness score',
    scoreSub: 'Out of 100 · updated after every InBody',
    goal: 'Goal',
    age: 'Age',
    weight: 'Weight',
    level: 'Level',
    redo: 'Start over',
    genderQ: 'What is your gender?',
    genderHint: 'It helps us set calories and weights',
    male: 'Male',
    female: 'Female',
    noSay: 'Prefer not to say',
    focusQ: 'What else do you want to work on?',
    focusHint: 'Pick all that fit',
    avatarQ: 'Choose your look in the app',
    avatarHint: 'Your photo or a ready avatar',
    upload: 'Upload photo',
    needPerm: 'We need access to your photos',
    initials: 'Initials',
    gender: 'Gender',
    focus: 'Focus',
  },
})

const GOALS: { id: Goal; icon: IconName; ar: string; en: string; subAr: string; subEn: string }[] = [
  { id: 'lose', icon: 'flame', ar: 'نزول وزن', en: 'Lose weight', subAr: 'حرق دهون وكارديو', subEn: 'Burn fat, more cardio' },
  { id: 'muscle', icon: 'dumbbell', ar: 'بناء عضل', en: 'Build muscle', subAr: 'أوزان تقيلة وبروتين', subEn: 'Heavy lifts, more protein' },
  { id: 'endurance', icon: 'pulse', ar: 'تحمل', en: 'Endurance', subAr: 'نفَس أطول وقلب أقوى', subEn: 'Longer breath, stronger heart' },
  { id: 'health', icon: 'heart', ar: 'صحة عامة', en: 'Stay healthy', subAr: 'حركة كل يوم ونوم أحسن', subEn: 'Move daily, sleep better' },
]
const LEVELS = [
  { ar: 'مبتدئ', en: 'Beginner' },
  { ar: 'خفيف', en: 'Light' },
  { ar: 'نشيط', en: 'Active' },
  { ar: 'رياضي', en: 'Athletic' },
  { ar: 'محترف', en: 'Pro' },
]
const FOCUS: { id: string; icon: IconName; ar: string; en: string }[] = [
  { id: 'belly', icon: 'target', ar: 'دهون البطن', en: 'Belly fat' },
  { id: 'energy', icon: 'bolt', ar: 'طاقة أكتر', en: 'More energy' },
  { id: 'sleep', icon: 'moon', ar: 'نوم أحسن', en: 'Better sleep' },
  { id: 'back', icon: 'dumbbell', ar: 'ضهر أقوى', en: 'Stronger back' },
  { id: 'flex', icon: 'sparkle', ar: 'مرونة', en: 'Flexibility' },
  { id: 'stress', icon: 'heart', ar: 'توتر أقل', en: 'Less stress' },
]
const FLOW = ['gender', 'goal', 'focus', 'age', 'weight', 'level', 'avatar', 'result'] as const
const STEPS = FLOW.length

export default function AssessmentScreen() {
  const t = useTheme()
  const s = useStrings(S)
  const { rtl, lang, tx } = useLang()
  const insets = useSafeAreaInsets()
  const { toast, celebrate } = useApp()
  const saved = useHealth().assessment
  const [step, setStep] = useState(0)
  const [fwd, setFwd] = useState(true)
  const [goal, setGoal] = useState<Goal>(saved?.goal ?? 'muscle')
  const [age, setAge] = useState(saved?.age ?? 27)
  const [weight, setWeight] = useState(saved?.weight ?? 82.5)
  const [level, setLevel] = useState(saved?.level ?? 3)
  const [gender, setGender] = useState<Gender>(saved?.gender ?? 'none')
  const [focus, setFocus] = useState<string[]>(saved?.focus ?? [])
  const { avatar } = usePrefs()
  const now = FLOW[step]
  const pickPhoto = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (!perm.granted) return toast(s.needPerm)
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.7 })
    if (!r.canceled) setPrefs({ avatar: r.assets[0].uri })
  }

  const go = (d: 1 | -1) => {
    if (d === -1 && step === 0) return router.canGoBack() ? router.back() : router.replace('/')
    setFwd(d === 1)
    setStep(x => x + d)
  }
  const score = scoreOf({ goal, age, weight, level })
  const save = () => {
    health.saveAssessment({ goal, age, weight, level, score, at: new Date().toISOString(), gender, focus })
    celebrate()
    toast(s.saved)
    if (router.canGoBack()) router.back()
    else router.replace('/')
  }

  // Forward steps come in from the reading end; going back, from the start.
  const fromEnd = fwd !== rtl
  const entering = (fromEnd ? FadeInRight : FadeInLeft).duration(dur.slow).easing(ease)

  return (
    <View style={{ flex: 1, paddingTop: insets.top + 12, paddingBottom: insets.bottom + 16 }}>
      {/* Top bar */}
      <View style={{ paddingHorizontal: 16, gap: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Press onPress={() => go(-1)} label={s.back} style={{ width: 44, height: 44, borderRadius: 22, ...(t.look === 'flat' ? { borderWidth: 1.5, borderColor: t.fg, width: 40, height: 40, borderRadius: 20 } : { backgroundColor: t.fill2 }), alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="back" size={20} color={t.fg} />
          </Press>
          <Txt weight="display" size={20} style={{ flex: 1 }}>{s.title}</Txt>
          <Chip tone="acc"><Txt size={12} weight="bold" color={t.accInk} num>{s.step(step + 1, STEPS)}</Txt></Chip>
        </View>
        <Progress value={(step + 1) / STEPS} />
      </View>

      <Animated.View key={step} entering={entering} style={{ flex: 1, paddingHorizontal: 16, paddingTop: 26 }}>
        {now === 'gender' && (
          <Question q={s.genderQ} hint={s.genderHint}>
            <View style={{ gap: 12 }}>
              <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: 12 }}>
                {([['male', s.male], ['female', s.female]] as const).map(([id, label]) => {
                  const on = gender === id
                  return (
                    <View key={id} style={{ flex: 1 }}>
                    <Press onPress={() => setGender(id)} label={label} style={{ height: 210, borderRadius: 26, overflow: 'hidden', backgroundColor: on ? t.paperInk : t.look === 'flat' ? t.card : t.fill, borderWidth: 1.5, borderColor: on ? t.acc : t.line, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 18, gap: 12 }}>
                      <View style={{ position: 'absolute', top: 22, width: 110, height: 110, borderRadius: 55, backgroundColor: on ? t.acc : t.fill2, alignItems: 'center', justifyContent: 'center' }}>
                        <Icon name="user" size={56} color={on ? t.onAcc : t.fg2} stroke={1.6} />
                      </View>
                      <Txt weight="bold" size={17} color={on ? t.paper : t.fg}>{label}</Txt>
                      {on && <View style={{ position: 'absolute', top: 12, end: 12, width: 26, height: 26, borderRadius: 13, backgroundColor: t.acc, alignItems: 'center', justifyContent: 'center' }}><Icon name="check" size={15} color={t.onAcc} stroke={2.4} /></View>}
                    </Press>
                    </View>
                  )
                })}
              </View>
              <Press onPress={() => setGender('none')} label={s.noSay} style={{ height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: gender === 'none' ? t.acc : t.line }}>
                <Txt weight="semibold" color={gender === 'none' ? t.accInk : t.fg2}>{s.noSay}</Txt>
              </Press>
            </View>
          </Question>
        )}
        {now === 'focus' && (
          <Question q={s.focusQ} hint={s.focusHint}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
              {FOCUS.map(x => {
                const on = focus.includes(x.id)
                return (
                  <View key={x.id} style={{ width: '47%', flexGrow: 1 }}>
                  <Press onPress={() => setFocus(f => (on ? f.filter(i => i !== x.id) : [...f, x.id]))} label={lang === 'ar' ? x.ar : x.en}
                    style={{ minHeight: 66, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderRadius: 18, borderWidth: 1.5, borderColor: on ? t.acc : t.line, backgroundColor: on ? t.acc + '18' : t.look === 'flat' ? t.card : t.fill }}>
                    <View style={{ width: 24, height: 24, borderRadius: 7, borderWidth: 2, borderColor: on ? t.acc : t.fg3, backgroundColor: on ? t.acc : 'transparent', alignItems: 'center', justifyContent: 'center' }} accessibilityState={{ checked: on }}>
                      {on && <Icon name="check" size={14} color={t.onAcc} stroke={2.6} />}
                    </View>
                    <Icon name={x.icon} size={17} color={t.fg2} />
                    <Txt weight="semibold" size={14} style={{ flex: 1 }}>{lang === 'ar' ? x.ar : x.en}</Txt>
                  </Press>
                  </View>
                )
              })}
            </View>
          </Question>
        )}
        {now === 'avatar' && (
          <Question q={s.avatarQ} hint={s.avatarHint}>
            <View style={{ alignItems: 'center', gap: 22 }}>
              <Avatar name={tx(ME.name)} size={120} ring />
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12 }}>
                <Press onPress={() => setPrefs({ avatar: null })} label={s.initials} style={{ borderRadius: 34, borderWidth: 2.5, borderColor: avatar === null ? t.acc : 'transparent', padding: 2 }}>
                  <Face name={tx(ME.name)} size={60} />
                </Press>
                {PRESETS.map(p => (
                  <Press key={p.id} onPress={() => setPrefs({ avatar: `preset:${p.id}` })} label={p.icon} style={{ borderRadius: 34, borderWidth: 2.5, borderColor: avatar === `preset:${p.id}` ? t.acc : 'transparent', padding: 2 }}>
                    <PresetFace id={p.id} size={60} />
                  </Press>
                ))}
              </View>
              <Btn title={s.upload} icon="upload" onPress={pickPhoto} />
            </View>
          </Question>
        )}
        {now === 'goal' && (
          <Question q={s.goalQ} hint={s.goalHint}>
            <View style={{ gap: 10 }}>
              {GOALS.map(g => (
                <Option key={g.id} on={goal === g.id} icon={g.icon} title={lang === 'ar' ? g.ar : g.en} sub={lang === 'ar' ? g.subAr : g.subEn} onPress={() => setGoal(g.id)} />
              ))}
            </View>
          </Question>
        )}
        {now === 'age' && (
          <Question q={s.ageQ} hint={s.ageHint}>
            <AgeWheel value={age} onChange={setAge} unit={s.years} />
          </Question>
        )}
        {now === 'weight' && (
          <Question q={s.weightQ} hint={s.weightHint}>
            <WeightRuler value={weight} onChange={setWeight} unit={lang === 'ar' ? 'كجم' : 'kg'} />
          </Question>
        )}
        {now === 'level' && (
          <Question q={s.levelQ} hint={s.levelHint}>
            <LevelGauge value={level} onChange={setLevel} labels={LEVELS.map(l => (lang === 'ar' ? l.ar : l.en))} />
          </Question>
        )}
        {now === 'result' && (
          <Result
            score={score}
            rows={[
              [s.goal, (() => { const g = GOALS.find(x => x.id === goal)!; return lang === 'ar' ? g.ar : g.en })(), GOALS.find(x => x.id === goal)!.icon],
              [s.age, `${age} ${s.years}`, 'cake'],
              [s.weight, `${weight.toFixed(1)} ${lang === 'ar' ? 'كجم' : 'kg'}`, 'scale'],
              [s.level, lang === 'ar' ? LEVELS[level - 1].ar : LEVELS[level - 1].en, 'bolt'],
            ]}
            title={s.scoreTitle}
            sub={s.scoreSub}
          />
        )}
      </Animated.View>

      <View style={{ paddingHorizontal: 16, gap: 8 }}>
        {step < STEPS - 1 ? (
          <Btn solid title={step === STEPS - 2 ? s.seeScore : s.next} icon={step === STEPS - 2 ? 'sparkle' : undefined} onPress={() => go(1)} />
        ) : (
          <>
            <Btn solid title={s.save} icon="check" onPress={save} />
            <Btn title={s.redo} onPress={() => { setFwd(false); setStep(0) }} />
          </>
        )}
      </View>
    </View>
  )
}

/* ───────── Pieces ───────── */

function Progress({ value }: { value: number }) {
  const t = useTheme()
  const v = useSharedValue(value)
  useEffect(() => { v.set(withTiming(value, timing(dur.slow))) }, [value, v])
  const a = useAnimatedStyle(() => ({ width: `${v.get() * 100}%` }))
  return (
    <View style={{ height: 6, borderRadius: 6, backgroundColor: t.fill2, overflow: 'hidden' }}>
      <Animated.View style={[{ height: '100%', borderRadius: 6, overflow: 'hidden' }, a]}>
        <LinearGradient colors={[t.acc2, t.acc]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
      </Animated.View>
    </View>
  )
}

function Question({ q, hint, children }: { q: string; hint: string; children: ReactNode }) {
  return (
    <View style={{ flex: 1, gap: 22 }}>
      <View style={{ gap: 4 }}>
        <Txt weight="display" size={28}>{q}</Txt>
        <Txt muted={1} size={14}>{hint}</Txt>
      </View>
      <View style={{ flex: 1, justifyContent: 'center' }}>{children}</View>
    </View>
  )
}

function Option({ on, icon, title, sub, onPress }: { on: boolean; icon: IconName; title: string; sub: string; onPress: () => void }) {
  const t = useTheme()
  const v = useSharedValue(on ? 1 : 0)
  useEffect(() => { v.set(withTiming(on ? 1 : 0, timing())) }, [on, v])
  const fill = useAnimatedStyle(() => ({ opacity: v.get() }))
  const dot = useAnimatedStyle(() => ({ transform: [{ scale: v.get() }] }))
  return (
    <Press onPress={onPress} label={title} style={{ borderRadius: radius.md, overflow: 'hidden', borderWidth: 1.5, borderColor: on ? t.acc : t.line, backgroundColor: t.look === 'flat' ? t.card : t.fill }}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: t.acc + '22' }, fill]} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 }} accessibilityState={{ selected: on }}>
        <View style={{ width: 44, height: 44, borderRadius: 14, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: t.fill2 }}>
          {on && <LinearGradient colors={t.grad.action} start={{ x: 1, y: 0 }} end={{ x: 0, y: 1 }} style={StyleSheet.absoluteFill} />}
          <Icon name={icon} size={21} color={on ? t.onAcc : t.fg} />
        </View>
        <View style={{ flex: 1 }}>
          <Txt weight="bold" size={16}>{title}</Txt>
          <Txt muted={1} size={12.5}>{sub}</Txt>
        </View>
        <View style={{ width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: on ? t.acc : t.fg3, alignItems: 'center', justifyContent: 'center' }}>
          <Animated.View style={[{ width: 12, height: 12, borderRadius: 6, backgroundColor: t.acc }, dot]} />
        </View>
      </View>
    </Press>
  )
}

/* Age: a vertical wheel. Rows fade and shrink away from the centre; the centre row sits on an accent pill. */
const ITEM = 64
const AGE_MIN = 14
const AGE_MAX = 80

function AgeWheel({ value, onChange, unit }: { value: number; onChange: (n: number) => void; unit: string }) {
  const t = useTheme()
  const ref = useAnimatedRef<Animated.ScrollView>()
  const y = useSharedValue((value - AGE_MIN) * ITEM)
  const [idx, setIdx] = useState(value - AGE_MIN)
  const ages = Array.from({ length: AGE_MAX - AGE_MIN + 1 }, (_, i) => AGE_MIN + i)

  const onScroll = useAnimatedScrollHandler(e => { y.set(e.contentOffset.y) })
  const pick = (i: number) => { setIdx(i); onChange(AGE_MIN + i); tap() }
  useAnimatedReaction(
    () => Math.min(ages.length - 1, Math.max(0, Math.round(y.get() / ITEM))),
    (cur, prev) => { if (prev !== null && cur !== prev) scheduleOnRN(pick, cur) },
  )
  const to = (i: number) => ref.current?.scrollTo({ y: Math.min(ages.length - 1, Math.max(0, i)) * ITEM, animated: true })

  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={unit}
      accessibilityValue={{ text: `${AGE_MIN + idx} ${unit}` }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={e => to(idx + (e.nativeEvent.actionName === 'increment' ? 1 : -1))}
      style={{ height: ITEM * 5, alignSelf: 'center', width: 220 }}
    >
      <View style={{ position: 'absolute', top: ITEM * 2, left: 30, right: 30, height: ITEM, borderRadius: 22, overflow: 'hidden' }}>
        <LinearGradient colors={t.grad.action} start={{ x: 1, y: 0 }} end={{ x: 0, y: 1 }} style={StyleSheet.absoluteFill} />
      </View>
      <Animated.ScrollView
        ref={ref}
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM}
        decelerationRate="fast"
        contentContainerStyle={{ paddingVertical: ITEM * 2 }}
        onLayout={() => setTimeout(() => ref.current?.scrollTo({ y: (value - AGE_MIN) * ITEM, animated: false }), 0)}
      >
        {ages.map((a, i) => <WheelRow key={a} i={i} y={y} label={String(a)} on={i === idx} onPress={() => to(i)} />)}
      </Animated.ScrollView>
    </View>
  )
}

function WheelRow({ i, y, label, on, onPress }: { i: number; y: SharedValue<number>; label: string; on: boolean; onPress: () => void }) {
  const t = useTheme()
  const a = useAnimatedStyle(() => {
    const d = [(i - 2) * ITEM, i * ITEM, (i + 2) * ITEM]
    return {
      opacity: interpolate(y.get(), d, [0.2, 1, 0.2], Extrapolation.CLAMP),
      transform: [{ scale: interpolate(y.get(), d, [0.62, 1, 0.62], Extrapolation.CLAMP) }],
    }
  })
  return (
    <Press onPress={onPress} haptic={false} label={label} style={{ height: ITEM, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View style={a}>
        <Txt weight="display" size={44} num color={on ? t.onAcc : t.fg} style={{ lineHeight: 54 }}>{label}</Txt>
      </Animated.View>
    </Press>
  )
}

/* Weight: a horizontal ruler. One tick = 0.5 kg. Numbers read left to right in every language. */
const TICK = 12
const W_MIN = 35
const W_MAX = 160

function WeightRuler({ value, onChange, unit }: { value: number; onChange: (n: number) => void; unit: string }) {
  const t = useTheme()
  const { width } = useWindowDimensions()
  const ref = useAnimatedRef<Animated.ScrollView>()
  const count = (W_MAX - W_MIN) * 2
  const x = useSharedValue((value - W_MIN) * 2 * TICK)
  const [shown, setShown] = useState(value)
  const last = useRef(value)
  const side = (width - 32) / 2

  const onScroll = useAnimatedScrollHandler(e => { x.set(e.contentOffset.x) })
  const update = (n: number) => {
    setShown(n)
    onChange(n)
    if (Math.round(n) !== Math.round(last.current)) tap()
    last.current = n
  }
  useAnimatedReaction(
    () => W_MIN + Math.min(count, Math.max(0, Math.round(x.get() / TICK))) / 2,
    (cur, prev) => { if (prev !== null && cur !== prev) scheduleOnRN(update, cur) },
  )
  const nudge = (d: number) => ref.current?.scrollTo({ x: Math.min(count, Math.max(0, Math.round((shown - W_MIN) * 2) + d)) * TICK, animated: true })

  return (
    <View style={{ gap: 26 }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 6, direction: 'ltr' }}>
        <Txt weight="display" size={68} num style={{ lineHeight: 76 }}>{shown.toFixed(1)}</Txt>
        <Txt weight="display" size={24} muted={1} style={{ marginBottom: 12 }}>{unit}</Txt>
      </View>
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={unit}
        accessibilityValue={{ text: `${shown.toFixed(1)} ${unit}` }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={e => nudge(e.nativeEvent.actionName === 'increment' ? 1 : -1)}
        style={{ height: 96, direction: 'ltr', marginHorizontal: -16 }}
      >
        <Animated.ScrollView
          ref={ref}
          horizontal
          onScroll={onScroll}
          scrollEventThrottle={16}
          showsHorizontalScrollIndicator={false}
          snapToInterval={TICK}
          decelerationRate="fast"
          contentContainerStyle={{ paddingHorizontal: side + 16 - TICK / 2, alignItems: 'flex-start' }}
          onLayout={() => setTimeout(() => ref.current?.scrollTo({ x: (value - W_MIN) * 2 * TICK, animated: false }), 0)}
        >
          {Array.from({ length: count + 1 }, (_, i) => {
            const major = i % 10 === 0
            const mid = i % 2 === 0
            return (
              <View key={i} style={{ width: TICK, alignItems: 'center' }}>
                <View style={{ width: major ? 2.5 : 1.5, height: major ? 40 : mid ? 26 : 16, borderRadius: 2, backgroundColor: major ? t.fg2 : t.fg3 }} />
                {major && <Txt size={12} num muted={1} style={{ position: 'absolute', top: 46, width: 40, textAlign: 'center' }}>{W_MIN + i / 2}</Txt>}
              </View>
            )
          })}
        </Animated.ScrollView>
        {/* Needle */}
        <View pointerEvents="none" style={{ position: 'absolute', top: -8, left: '50%', marginLeft: -2, width: 4, height: 60, borderRadius: 2, backgroundColor: t.acc }} />
      </View>
    </View>
  )
}

/* Level: a half-circle gauge whose arc and knob glide to the chosen level. */
const APath = Animated.createAnimatedComponent(Path)
const ACircle = Animated.createAnimatedComponent(Circle)

function LevelGauge({ value, onChange, labels }: { value: number; onChange: (n: number) => void; labels: string[] }) {
  const t = useTheme()
  const W = 300
  const R = 120
  const cx = W / 2
  const cy = R + 18
  const L = Math.PI * R
  const p = useSharedValue(value / 5)
  useEffect(() => { p.set(withTiming(value / 5, { duration: 520, easing: Easing.bezier(0.65, 0, 0.35, 1) })) }, [value, p])
  const arc = useAnimatedProps(() => ({ strokeDashoffset: L * (1 - p.get()) }))
  const knob = useAnimatedProps(() => ({ cx: cx - R * Math.cos(Math.PI * p.get()), cy: cy - R * Math.sin(Math.PI * p.get()) }))
  const d = `M ${cx - R} ${cy} A ${R} ${R} 0 0 1 ${cx + R} ${cy}`
  return (
    <View style={{ alignItems: 'center', gap: 18 }}>
      <View style={{ width: W, height: cy + 18, direction: 'ltr' }}>
        <Svg width={W} height={cy + 18}>
          <Defs>
            <SvgLinear id="lvl" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={t.acc2} />
              <Stop offset="1" stopColor={t.acc} />
            </SvgLinear>
          </Defs>
          <Path d={d} stroke={t.fill2} strokeWidth={18} fill="none" strokeLinecap="round" />
          <APath d={d} stroke="url(#lvl)" strokeWidth={18} fill="none" strokeLinecap="round" strokeDasharray={`${L} ${L}`} animatedProps={arc} />
          <ACircle r={15} fill={t.paper} stroke={t.acc} strokeWidth={5} animatedProps={knob} />
        </Svg>
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 6, alignItems: 'center' }}>
          <Animated.View key={value} entering={FadeInRight.duration(dur.base).easing(ease)}>
            <Txt weight="display" size={64} num center style={{ lineHeight: 70 }}>{value}</Txt>
          </Animated.View>
          <Txt weight="bold" size={16} color={t.accInk} center>{labels[value - 1]}</Txt>
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: 8, alignSelf: 'stretch' }}>
        {labels.map((l, i) => {
          const on = value === i + 1
          return (
            <Press key={l} onPress={() => onChange(i + 1)} label={l} style={{ flex: 1, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', backgroundColor: on ? undefined : t.look === 'flat' ? t.card : t.fill2 }}>
              {on && <LinearGradient colors={t.grad.action} start={{ x: 1, y: 0 }} end={{ x: 0, y: 1 }} style={StyleSheet.absoluteFill} />}
              <Txt weight="display" size={18} num color={on ? t.onAcc : t.fg}>{i + 1}</Txt>
            </Press>
          )
        })}
      </View>
    </View>
  )
}

function Result({ score, rows, title, sub }: { score: number; rows: [string, string, IconName][]; title: string; sub: string }) {
  const t = useTheme()
  return (
    <View style={{ flex: 1, gap: 20, justifyContent: 'center' }}>
      <View style={{ alignItems: 'center', gap: 6 }}>
        <View style={{ alignItems: 'center', justifyContent: 'center' }}>
          <Rings size={190} stroke={16} rings={[{ value: score, color: t.ring.move }]} />
          <View style={{ position: 'absolute', alignItems: 'center' }}>
            <CountUp value={score} weight="display" size={56} style={{ lineHeight: 62 }} />
            <Txt muted={2} size={12} num>/ 100</Txt>
          </View>
        </View>
        <Txt weight="display" size={22} center>{title}</Txt>
        <Txt muted={1} size={13} center>{sub}</Txt>
      </View>
      <Glass pad={6}>
        {rows.map(([k, v, ic], i) => (
          <Animated.View key={k} entering={FadeInRight.delay(300 + i * 80).duration(dur.slow).easing(ease)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderTopWidth: i ? StyleSheet.hairlineWidth : 0, borderColor: t.line }}>
            <View style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: t.fill2, alignItems: 'center', justifyContent: 'center' }}><Icon name={ic} size={18} color={t.fg} /></View>
            <Txt muted={1} style={{ flex: 1 }}>{k}</Txt>
            <Txt weight="bold" num>{v}</Txt>
          </Animated.View>
        ))}
      </Glass>
    </View>
  )
}
