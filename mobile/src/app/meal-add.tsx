import * as ImagePicker from 'expo-image-picker'
import { LinearGradient } from 'expo-linear-gradient'
import { router, useLocalSearchParams } from 'expo-router'
import { useEffect, useRef, useState } from 'react'
import { Image, StyleSheet, TextInput, View } from 'react-native'
import Animated, { Easing, FadeIn, FadeInDown, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated'
import { dayKey, health, kcalOf, MEAL_TYPES, typeForNow, type MealType } from '@/data/healthStore'
import { strings, useLang, useStrings } from '@/i18n'
import { Icon } from '@/ui/Icon'
import { Btn, Chip, Glass, Header, Press, Reveal, Screen, tap, Txt, useApp } from '@/ui/kit'
import { dur, ease, motion, timing } from '@/ui/motion'
import { Segment } from '@/ui/Segment'
import { font, radius, useTheme } from '@/ui/theme'

const S = strings({
  ar: {
    title: 'سجل وجبة',
    sub: 'اكتبها بنفسك أو صوّر طبقك',
    manual: 'يدوي',
    scan: 'صوّر الطبق',
    name: 'اسم الوجبة',
    namePh: 'مثلاً: فراخ مشوية ورز',
    type: 'نوع الوجبة',
    amount: 'الكمية',
    protein: 'بروتين',
    carbs: 'كارب',
    fat: 'دهون',
    kcal: 'سعرة',
    g: 'جم',
    save: 'احفظ الوجبة',
    needName: 'اكتب اسم الوجبة',
    needMacros: 'زوّد البروتين أو الكارب أو الدهون',
    added: 'الوجبة اتسجلت',
    addedSub: (k: number) => `${k} سعرة اتضافت ليومك`,
    pick: 'اختار صورة الطبق',
    pickSub: 'من الاستوديو · JPG أو PNG',
    scanning: 'بنحلل الطبق…',
    estimated: 'تقدير من الصورة · راجع الأرقام',
    needPerm: 'محتاجين إذن الصور',
    less: (k: string) => `قلل ${k}`,
    more: (k: string) => `زوّد ${k}`,
  },
  en: {
    title: 'Log a meal',
    sub: 'Type it in or snap your plate',
    manual: 'Manual',
    scan: 'Scan photo',
    name: 'Meal name',
    namePh: 'e.g. Grilled chicken and rice',
    type: 'Meal type',
    amount: 'Amount',
    protein: 'Protein',
    carbs: 'Carbs',
    fat: 'Fat',
    kcal: 'kcal',
    g: 'g',
    save: 'Save meal',
    needName: 'Add a meal name',
    needMacros: 'Add some protein, carbs or fat',
    added: 'Meal logged',
    addedSub: (k: number) => `${k} kcal added to your day`,
    pick: 'Choose a photo of your plate',
    pickSub: 'From your gallery · JPG or PNG',
    scanning: 'Reading your plate…',
    estimated: 'Estimated from photo · check the numbers',
    needPerm: 'We need photo access',
    less: (k: string) => `Less ${k}`,
    more: (k: string) => `More ${k}`,
  },
})

/** Demo "scan" results. In production a server function reads the photo; the member always confirms the numbers. */
const ESTIMATES = [
  { ar: 'فراخ مشوية وسلطة', en: 'Grilled chicken salad', grams: 380, protein: 42, carbs: 18, fat: 14 },
  { ar: 'رز وكفتة وخضار', en: 'Rice, kofta and vegetables', grams: 450, protein: 36, carbs: 70, fat: 20 },
  { ar: 'شوفان بالفواكه', en: 'Oats with fruit', grams: 300, protein: 14, carbs: 58, fat: 8 },
]

export default function MealAdd() {
  const t = useTheme()
  const s = useStrings(S)
  const { lang, start } = useLang()
  const { toast } = useApp()
  const params = useLocalSearchParams<{ date?: string }>()
  const date = params.date ?? dayKey(0)
  const [tab, setTab] = useState<0 | 1>(0)
  const [name, setName] = useState('')
  const [type, setType] = useState<MealType>(typeForNow())
  const [grams, setGrams] = useState(300)
  const [p, setP] = useState(30)
  const [c, setC] = useState(40)
  const [f, setF] = useState(12)
  const [photo, setPhoto] = useState<string | null>(null)
  const [scanning, setScanning] = useState(false)
  const [estimated, setEstimated] = useState(false)
  const [done, setDone] = useState(false)
  const [err, setErr] = useState('')
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const kcal = kcalOf({ protein: p, carbs: c, fat: f })

  const pick = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (!perm.granted) return toast(s.needPerm)
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 })
    if (r.canceled) return
    const uri = r.assets[0].uri
    setPhoto(uri)
    setScanning(true)
    timers.current.push(setTimeout(() => {
      const e = ESTIMATES[uri.length % ESTIMATES.length]
      setName(lang === 'ar' ? e.ar : e.en)
      setGrams(e.grams); setP(e.protein); setC(e.carbs); setF(e.fat)
      setScanning(false)
      setEstimated(true)
      tap('success')
      setTab(0)
    }, 2400))
  }

  const save = () => {
    if (!name.trim()) return setErr(s.needName)
    if (kcal <= 0) return setErr(s.needMacros)
    setErr('')
    health.addMeal({ date, type, name: name.trim(), grams, protein: p, carbs: c, fat: f })
    tap('success')
    setDone(true)
    timers.current.push(setTimeout(() => (router.canGoBack() ? router.back() : router.replace('/meals')), 1300))
  }

  return (
    <View style={{ flex: 1 }}>
      <Screen>
        <Header title={s.title} sub={s.sub} onBack={() => (router.canGoBack() ? router.back() : router.replace('/meals'))} />
        <Reveal i={1}><Segment fill items={[s.manual, s.scan]} value={tab} onChange={setTab} /></Reveal>

        {tab === 1 ? (
          <Animated.View key="scan" entering={motion.crossIn()}>
            <Press onPress={scanning ? undefined : pick} label={s.pick}>
              <Glass pad={0} r={radius.xl}>
                <View style={{ height: 360, alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                  {photo ? (
                    <>
                      <Image source={{ uri: photo }} style={StyleSheet.absoluteFill} resizeMode="cover" accessibilityIgnoresInvertColors />
                      {scanning && <ScanOverlay label={s.scanning} />}
                    </>
                  ) : (
                    <>
                      <View style={{ width: 72, height: 72, borderRadius: 24, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
                        <LinearGradient colors={t.grad.action} start={{ x: 1, y: 0 }} end={{ x: 0, y: 1 }} style={StyleSheet.absoluteFill} />
                        <Icon name="camera" size={32} color={t.onAcc} />
                      </View>
                      <Txt weight="bold" size={16} center>{s.pick}</Txt>
                      <Txt muted={1} size={13} center>{s.pickSub}</Txt>
                      <Corners />
                    </>
                  )}
                </View>
              </Glass>
            </Press>
          </Animated.View>
        ) : (
          <Animated.View key="manual" entering={motion.crossIn()} style={{ gap: 14 }}>
            {estimated && <Animated.View entering={FadeInDown.duration(dur.base).easing(ease)}><Chip tone="acc"><Icon name="sparkle" size={14} color={t.accInk} /><Txt size={12} weight="semibold" color={t.accInk}>{s.estimated}</Txt></Chip></Animated.View>}

            {/* Live calories + macro split */}
            <Glass>
              <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 6, direction: 'ltr' }}>
                <Tween value={kcal} />
                <Txt muted={1} size={16} style={{ marginBottom: 10 }}>{s.kcal}</Txt>
              </View>
              <Split p={p * 4} c={c * 4} f={f * 9} />
              <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginTop: 8 }}>
                {([[s.protein, t.acc], [s.carbs, t.hue.amber], [s.fat, t.hue.violet]] as const).map(([l, col]) => (
                  <View key={l} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: col }} />
                    <Txt size={12} muted={1}>{l}</Txt>
                  </View>
                ))}
              </View>
            </Glass>

            <View style={{ gap: 6 }}>
              <Txt weight="semibold" size={14}>{s.name}</Txt>
              <TextInput
                value={name}
                onChangeText={v => { setName(v); if (err) setErr('') }}
                placeholder={s.namePh}
                placeholderTextColor={t.fg3}
                maxLength={60}
                accessibilityLabel={s.name}
                style={{ height: 52, borderRadius: 16, paddingHorizontal: 16, backgroundColor: t.fill, color: t.fg, fontFamily: font.regular, fontSize: 15, textAlign: start, borderWidth: 1.5, borderColor: err === s.needName ? t.bad : 'transparent' }}
              />
            </View>

            <View style={{ gap: 6 }}>
              <Txt weight="semibold" size={14}>{s.type}</Txt>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {MEAL_TYPES.map(m => {
                  const on = type === m.id
                  return (
                    <Press key={m.id} onPress={() => setType(m.id)} label={m.name[lang]} style={{ flex: 1, height: 64, borderRadius: 18, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', gap: 3, backgroundColor: on ? undefined : t.fill }}>
                      {on && <LinearGradient colors={t.grad.action} start={{ x: 1, y: 0 }} end={{ x: 0, y: 1 }} style={StyleSheet.absoluteFill} />}
                      <Icon name={m.icon} size={18} color={on ? t.onAcc : t.fg2} />
                      <Txt size={12} weight="semibold" color={on ? t.onAcc : t.fg}>{m.name[lang]}</Txt>
                    </Press>
                  )
                })}
              </View>
            </View>

            <Glass pad={6}>
              <Stepper label={s.amount} unit={s.g} value={grams} step={25} max={2000} onChange={setGrams} less={s.less} more={s.more} />
              <Stepper label={s.protein} unit={s.g} value={p} step={5} max={300} onChange={setP} color={t.acc} less={s.less} more={s.more} line />
              <Stepper label={s.carbs} unit={s.g} value={c} step={5} max={400} onChange={setC} color={t.hue.amber} less={s.less} more={s.more} line />
              <Stepper label={s.fat} unit={s.g} value={f} step={2} max={200} onChange={setF} color={t.hue.violet} less={s.less} more={s.more} line />
            </Glass>

            {err ? <Animated.View entering={FadeIn.duration(dur.fast)}><Txt size={13} weight="semibold" color={t.bad} center accessibilityLiveRegion="polite">{err}</Txt></Animated.View> : null}
            <Btn solid icon="check" title={s.save} onPress={save} disabled={done} />
          </Animated.View>
        )}
      </Screen>

      {done && <Success title={s.added} sub={s.addedSub(kcal)} />}
    </View>
  )
}

function Stepper({ label, unit, value, step, max, onChange, color, less, more, line }: { label: string; unit: string; value: number; step: number; max: number; onChange: (n: number) => void; color?: string; less: (k: string) => string; more: (k: string) => string; line?: boolean }) {
  const t = useTheme()
  const btn = { width: 40, height: 40, borderRadius: 20, backgroundColor: t.fill2, alignItems: 'center' as const, justifyContent: 'center' as const }
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderTopWidth: line ? StyleSheet.hairlineWidth : 0, borderColor: t.line }}
      accessible={false}>
      {color && <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: color }} />}
      <Txt weight="semibold" style={{ flex: 1 }}>{label}</Txt>
      <Press onPress={() => onChange(Math.max(0, value - step))} label={less(label)} disabled={value <= 0} style={btn}><Txt weight="bold" size={20}>−</Txt></Press>
      <Animated.View key={value} entering={FadeIn.duration(dur.fast)} style={{ minWidth: 64, alignItems: 'center' }}>
        <Txt weight="display" size={18} num>{value}<Txt muted={2} size={12}> {unit}</Txt></Txt>
      </Animated.View>
      <Press onPress={() => onChange(Math.min(max, value + step))} label={more(label)} disabled={value >= max} style={btn}><Icon name="plus" size={18} color={t.fg} /></Press>
    </View>
  )
}

/** Calories number that glides between values. */
function Tween({ value }: { value: number }) {
  const [v, setV] = useState(value)
  const from = useRef(value)
  useEffect(() => {
    const a = from.current
    const st = Date.now()
    let raf = 0
    const tick = () => {
      const k = Math.min(1, (Date.now() - st) / 420)
      const n = a + (value - a) * (1 - Math.pow(1 - k, 3))
      setV(n); from.current = n
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [value])
  return <Txt weight="display" size={56} num style={{ lineHeight: 62 }}>{Math.round(v)}</Txt>
}

/** Stacked bar showing where the calories come from; segments glide as the numbers change. */
function Split({ p, c, f }: { p: number; c: number; f: number }) {
  const t = useTheme()
  const total = Math.max(1, p + c + f)
  const a = useSharedValue(p / total)
  const b = useSharedValue(c / total)
  useEffect(() => {
    a.set(withTiming(p / total, timing(dur.slow)))
    b.set(withTiming(c / total, timing(dur.slow)))
  }, [p, c, total, a, b])
  const sp = useAnimatedStyle(() => ({ width: `${a.get() * 100}%` }))
  const sc = useAnimatedStyle(() => ({ width: `${b.get() * 100}%` }))
  return (
    <View style={{ flexDirection: 'row', height: 12, borderRadius: 6, overflow: 'hidden', backgroundColor: t.hue.violet, marginTop: 10, direction: 'ltr' }}>
      <Animated.View style={[{ height: '100%', backgroundColor: t.acc }, sp]} />
      <Animated.View style={[{ height: '100%', backgroundColor: t.hue.amber }, sc]} />
    </View>
  )
}

/** Scanner frame corners. */
function Corners() {
  const t = useTheme()
  const c = { position: 'absolute' as const, width: 30, height: 30, borderColor: t.acc }
  return (
    <>
      <View style={[c, { top: 20, left: 20, borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: 12 }]} />
      <View style={[c, { top: 20, right: 20, borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: 12 }]} />
      <View style={[c, { bottom: 20, left: 20, borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: 12 }]} />
      <View style={[c, { bottom: 20, right: 20, borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: 12 }]} />
    </>
  )
}

/** A glowing line sweeps over the photo while it is "read". */
function ScanOverlay({ label }: { label: string }) {
  const t = useTheme()
  const reduce = useReducedMotion()
  const y = useSharedValue(0)
  useEffect(() => {
    if (reduce) return
    y.set(withRepeat(withTiming(1, { duration: 1100, easing: Easing.inOut(Easing.quad) }), -1, true))
  }, [reduce, y])
  const line = useAnimatedStyle(() => ({ top: `${8 + y.get() * 84}%` }))
  return (
    <Animated.View entering={FadeIn.duration(dur.base)} style={[StyleSheet.absoluteFill, { backgroundColor: t.scrim }]}>
      <Corners />
      <Animated.View style={[{ position: 'absolute', left: 24, right: 24, height: 3, borderRadius: 2, backgroundColor: t.acc, shadowColor: t.acc, shadowOpacity: 1, shadowRadius: 12, elevation: 8 }, line]} />
      <View style={{ position: 'absolute', bottom: 22, left: 0, right: 0, alignItems: 'center' }}>
        <View style={{ height: 36, paddingHorizontal: 16, borderRadius: 18, backgroundColor: t.photoPill, justifyContent: 'center' }}>
          <Txt weight="semibold" size={13} color={t.onAcc}>{label}</Txt>
        </View>
      </View>
    </Animated.View>
  )
}

/** Centered success card: the check grows in, then the screen closes. */
function Success({ title, sub }: { title: string; sub: string }) {
  const t = useTheme()
  return (
    <Animated.View entering={FadeIn.duration(dur.base)} style={[StyleSheet.absoluteFill, { backgroundColor: t.scrim, alignItems: 'center', justifyContent: 'center', padding: 40 }]} accessibilityLiveRegion="polite">
      <Animated.View entering={motion.pop()}>
        <Glass thick r={radius.xl} pad={26}>
          <View style={{ alignItems: 'center', gap: 10, minWidth: 220 }}>
            <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: t.good, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="check" size={32} color={t.onGood} stroke={2.6} />
            </View>
            <Txt weight="display" size={22} center>{title}</Txt>
            <Txt muted={1} size={14} center num>{sub}</Txt>
          </View>
        </Glass>
      </Animated.View>
    </Animated.View>
  )
}
