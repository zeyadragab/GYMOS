import { LinearGradient } from 'expo-linear-gradient'
import { router, useLocalSearchParams, type Href } from 'expo-router'
import { useEffect, useRef, useState, type ComponentRef } from 'react'
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, View } from 'react-native'
import Animated, { Easing, FadeIn, FadeInDown, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ME } from '@/data/data'
import { coachChats, newChatId, type SavedMsg } from '@/data/coachChats'
import { askCoach, coachLive, type CoachAction, type CoachError, type CoachTurn } from '@/data/coachApi'
import { dayKey, kcalOf, useHealth } from '@/data/healthStore'
import { strings, useLang, useStrings, type Lang } from '@/i18n'
import { Icon, type IconName } from '@/ui/Icon'
import { HScroll, Press, tap, Txt } from '@/ui/kit'
import { dur, ease } from '@/ui/motion'
import { font, radius, useTheme } from '@/ui/theme'

const S = strings({
  ar: {
    back: 'رجوع',
    name: 'كوتش AI',
    online: 'متاح · بيرد في ثواني',
    hello: (n: string) => `أهلاً يا ${n}`,
    intro: 'أنا مساعد التمرين بتاعك. اسألني عن الأكل، التمرين، المية أو الكلاسات.',
    placeholder: 'اكتب سؤالك…',
    send: 'ابعت',
    note: 'ردود تجريبية · مش نصيحة طبية. لو في ألم كلم الكوتش بتاعك.',
    noteLive: 'ردود بالذكاء الاصطناعي · مش نصيحة طبية. لو في ألم كلم الكوتش بتاعك.',
    retry: 'جرب تاني',
    typing: 'بيكتب…',
    history: 'المحادثات',
  },
  en: {
    back: 'Back',
    name: 'Coach AI',
    online: 'Online · replies in seconds',
    hello: (n: string) => `Hi ${n}`,
    intro: "I'm your training assistant. Ask me about food, workouts, water or classes.",
    placeholder: 'Ask anything…',
    send: 'Send',
    note: 'Demo answers · not medical advice. If something hurts, talk to your coach.',
    noteLive: 'AI answers · not medical advice. If something hurts, talk to your coach.',
    retry: 'Try again',
    typing: 'typing…',
    history: 'Chats',
  },
})

const ERR: Record<Lang, Record<CoachError, string>> = {
  ar: { offline: 'مفيش نت. اتأكد من الاتصال وجرب تاني.', rate: 'سألت كتير في وقت قصير. استنى شوية وجرب تاني.', busy: 'الكوتش مشغول دلوقتي. جرب تاني بعد شوية.', refused: 'مقدرش أجاوب على ده. اسأل الكوتش في الجيم.', failed: 'حصلت مشكلة ومجاليش رد. جرب تاني.' },
  en: { offline: 'No internet. Check your connection and try again.', rate: 'Too many questions in a short time. Wait a little and try again.', busy: 'The coach is busy right now. Try again in a moment.', refused: "I can't answer that. Please ask a coach at the gym.", failed: 'Something went wrong and no answer came back. Try again.' },
}

type Action = { label: string; href: Href; icon: IconName }
/** `retry` holds the question to ask again when this bubble is an error. */
type Msg = { id: string; me: boolean; text: string; action?: Action; retry?: string }

/** Screens the AI may point to. Labels stay in the app, so the AI can't send members anywhere else. */
const ACTIONS: Record<Exclude<CoachAction, 'none'>, { label: Record<Lang, string>; href: Href; icon: IconName }> = {
  meals: { label: { ar: 'سجل وجبة', en: 'Log a meal' }, href: '/meals', icon: 'plus' },
  water: { label: { ar: 'سجل مية', en: 'Log water' }, href: '/water', icon: 'drop' },
  workout: { label: { ar: 'تمرينة النهارده', en: "Today's workout" }, href: '/workout', icon: 'dumbbell' },
  classes: { label: { ar: 'شوف الكلاسات', en: 'See classes' }, href: '/classes', icon: 'calendar' },
}

/** Rebuild saved messages. A saved button is kept only if it still points to one of the screens above. */
function restore(saved?: SavedMsg[]): Msg[] {
  if (!saved) return []
  const allowed = Object.values(ACTIONS)
  return saved.map(m => {
    const a = m.action as Action | undefined
    const ok = a && allowed.some(x => x.href === a.href && x.icon === a.icon)
    return { id: m.id, me: m.me, text: m.text, action: ok ? a : undefined }
  })
}

const STARTERS: Record<Lang, string[]> = {
  ar: ['أكل كام بروتين في اليوم؟', 'إزاي أبني عضل أسرع؟', 'احجزلي كلاس', 'المفروض أشرب مية قد إيه؟', 'عندي ألم في ركبتي'],
  en: ['How much protein do I need?', 'How do I build muscle faster?', 'Book me a class', 'How much water should I drink?', 'My knee hurts'],
}

/**
 * Canned, keyword-matched replies so the screen works offline in the prototype.
 * In production this calls a server function (never the AI key in the app) with the member's plan as context.
 */
function reply(q: string, lang: Lang, weight: number, waterLeft: number): Omit<Msg, 'id' | 'me'> {
  const s = q.toLowerCase()
  const has = (...k: string[]) => k.some(x => s.includes(x))
  const ar = lang === 'ar'
  const protein = Math.round(weight * 1.8)
  if (has('protein', 'بروتين'))
    return ar
      ? { text: `على وزنك (${weight} كجم) وهدفك، كُل حوالي ${protein} جرام بروتين في اليوم. قسّمهم على 4 وجبات، كل وجبة 35–45 جرام: بيض، فراخ، تونة، زبادي يوناني.`, action: { label: 'سجل وجبة', href: '/meals', icon: 'plus' } }
      : { text: `For your weight (${weight} kg) and goal, aim for about ${protein} g of protein a day. Split it over 4 meals of 35–45 g: eggs, chicken, tuna, Greek yogurt.`, action: { label: 'Log a meal', href: '/meals', icon: 'plus' } }
  if (has('muscle', 'bulk', 'عضل', 'تضخيم'))
    return ar
      ? { text: 'تلات حاجات: زوّد الوزن شوية كل أسبوع (2.5 كجم أو عدة زيادة)، نام 7–8 ساعات، وكل 300 سعرة زيادة عن احتياجك. التزامك 4 أيام في الأسبوع أهم من أي برنامج.', action: { label: 'تمرينة النهارده', href: '/workout', icon: 'dumbbell' } }
      : { text: 'Three things: add a little load every week (2.5 kg or one more rep), sleep 7–8 hours, and eat about 300 kcal above maintenance. Showing up 4 days a week beats any fancy program.', action: { label: "Today's workout", href: '/workout', icon: 'dumbbell' } }
  if (has('fat', 'lose', 'weight', 'دهون', 'تخس', 'وزن'))
    return ar
      ? { text: 'عشان تنزل دهون من غير ما تخسر عضل: عجز 300–500 سعرة، بروتين عالي، وحديد 3 مرات في الأسبوع + 8 آلاف خطوة يومياً. نزول نص كيلو في الأسبوع رقم ممتاز.' }
      : { text: 'To lose fat without losing muscle: a 300–500 kcal deficit, high protein, lifting 3 times a week plus 8,000 steps a day. Half a kilo a week is a great pace.' }
  if (has('water', 'مية', 'ماء'))
    return ar
      ? { text: `حوالي 35 مل لكل كيلو، يعني تقريباً ${(weight * 0.035).toFixed(1)} لتر، وزوّد نص لتر يوم التمرين. فاضلك ${waterLeft} مل النهارده.`, action: { label: 'سجل مية', href: '/water', icon: 'drop' } }
      : { text: `About 35 ml per kilo, so roughly ${(weight * 0.035).toFixed(1)} L, plus half a litre on training days. You have ${waterLeft} ml to go today.`, action: { label: 'Log water', href: '/water', icon: 'drop' } }
  if (has('class', 'book', 'كلاس', 'احجز'))
    return ar
      ? { text: 'النهارده في HIIT الساعة 7 مساءً (فاضل 3 أماكن) ويوجا الساعة 8:30. HIIT مناسب لهدفك.', action: { label: 'شوف الكلاسات', href: '/classes', icon: 'calendar' } }
      : { text: 'Today there is HIIT at 7 pm (3 spots left) and Yoga at 8:30 pm. HIIT fits your goal well.', action: { label: 'See classes', href: '/classes', icon: 'calendar' } }
  if (has('pain', 'hurt', 'injur', 'ألم', 'بيوجع', 'إصابة', 'وجع'))
    return ar
      ? { text: 'متمرنش على حاجة بتوجعك. وقّف التمرين ده النهارده وكلّم الكوتش في الجيم يشوف الحركة. لو الألم شديد أو فيه ورم، روح لدكتور.' }
      : { text: "Don't train through pain. Skip that exercise today and ask a coach on the floor to check your form. If the pain is sharp or there is swelling, see a doctor." }
  return ar
    ? { text: 'سؤال حلو. أقدر أساعدك في الأكل، البروتين، المية، بناء العضل، نزول الدهون أو حجز الكلاسات. جرب تسألني عن واحدة منهم.' }
    : { text: 'Good question. I can help with food, protein, water, building muscle, losing fat or booking classes. Try asking about one of those.' }
}

export default function CoachScreen() {
  const t = useTheme()
  const flat = t.look === 'flat'
  const s = useStrings(S)
  const { lang, tx, start } = useLang()
  const insets = useSafeAreaInsets()
  const h = useHealth()
  const weight = h.assessment?.weight ?? 82
  const q = useLocalSearchParams<{ chat?: string }>()
  // Open a saved chat (from the chat list) or start a new one.
  const [chatId] = useState(() => (q.chat && coachChats.get(q.chat) ? q.chat : newChatId()))
  const [msgs, setMsgs] = useState<Msg[]>(() => restore(coachChats.get(chatId)?.msgs))
  const [typing, setTyping] = useState(false)
  const [text, setText] = useState('')
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null)
  const seq = useRef(msgs.length)

  // Save the chat on the phone a moment after it changes (not on every word of a reply).
  useEffect(() => {
    if (typing) return
    const id = setTimeout(() => coachChats.save(chatId, msgs.filter(m => m.retry === undefined && m.text).map(({ id: mid, me, text: tx2, action }) => ({ id: mid, me, text: tx2, action }))), 700)
    return () => clearTimeout(id)
  }, [msgs, typing, chatId])
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const alive = useRef(true)
  useEffect(() => () => { alive.current = false }, [])

  /** Write an answer out word by word, then show its action button. */
  const reveal = (id: string, r: Omit<Msg, 'id' | 'me'>) => {
    setTyping(false)
    const words = r.text.split(' ')
    setMsgs(m => [...m, { id, me: false, text: '' }])
    words.forEach((_, i) => {
      timers.current.push(setTimeout(() => {
        setMsgs(m => m.map(x => (x.id === id ? { ...x, text: words.slice(0, i + 1).join(' '), action: i === words.length - 1 ? r.action : undefined } : x)))
      }, i * 38))
    })
  }

  const ask = async (q: string, again = false) => {
    const body = q.trim()
    if (!body || typing) return
    tap()
    seq.current += 2
    const id = `c${seq.current}`
    // A retry drops the error bubble and asks the same question again.
    const base = again ? msgs.filter(m => m.retry === undefined) : [...msgs, { id: `u${seq.current}`, me: true, text: body }]
    if (!again) setText('')
    setMsgs(base)
    setTyping(true)

    if (!coachLive) {
      // Offline demo: think for a moment, then answer from the canned replies.
      const r = reply(body, lang, weight, Math.max(0, h.goalMl - h.waterMl))
      timers.current.push(setTimeout(() => reveal(id, r), 900))
      return
    }

    const today = h.meals.filter(m => m.date === dayKey(0))
    const history: CoachTurn[] = base.filter(m => m.retry === undefined && m.text).map(m => ({ role: m.me ? 'user' : 'assistant', content: m.text }))
    const res = await askCoach(history, lang, {
      name: tx(ME.first),
      weight,
      goal: h.assessment?.goal,
      waterLeftMl: Math.max(0, h.goalMl - h.waterMl),
      kcalToday: today.reduce((a, m) => a + kcalOf(m), 0),
      kcalGoal: h.kcalGoal,
      proteinToday: today.reduce((a, m) => a + m.protein, 0),
    })
    if (!alive.current) return
    if ('error' in res) {
      setTyping(false)
      setMsgs(m => [...m, { id, me: false, text: ERR[lang][res.error], retry: res.error === 'refused' ? undefined : body }])
      return
    }
    const a = res.action === 'none' ? undefined : ACTIONS[res.action]
    reveal(id, { text: res.text, action: a && { label: a.label[lang], href: a.href, icon: a.icon } })
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={{ flex: 1, paddingTop: insets.top + 8 }}>
        {/* Top bar */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingBottom: 10 }}>
          <Press onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} label={s.back} style={{ width: 44, height: 44, borderRadius: 22, ...(flat ? { borderWidth: 1.5, borderColor: t.fg, width: 40, height: 40, borderRadius: 20 } : { backgroundColor: t.fill2 }), alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="back" size={20} color={t.fg} />
          </Press>
          <Orb size={44} />
          <View style={{ flex: 1 }}>
            <Txt weight="display" size={18}>{s.name}</Txt>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: t.good }} />
              <Txt size={12} muted={1}>{typing ? s.typing : s.online}</Txt>
            </View>
          </View>
          <Press onPress={() => router.push('/coach-chats')} label={s.history} style={{ width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', ...(flat ? { borderWidth: 1.5, borderColor: t.fg } : { backgroundColor: t.fill2 }) }}>
            <Icon name="list" size={18} color={t.fg} />
          </Press>
        </View>

        <ScrollView
          ref={scroll}
          style={{ flex: 1 }}
          contentContainerStyle={{ padding: 16, gap: 10, flexGrow: 1 }}
          onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: true })}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {msgs.length === 0 && (
            <Animated.View entering={FadeIn.duration(dur.slow).easing(ease)} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14, paddingVertical: 30 }}>
              <Orb size={110} glow />
              <Txt weight="display" size={26} center>{s.hello(tx(ME.first))}</Txt>
              <Txt muted={1} size={15} center style={{ maxWidth: 300 }}>{s.intro}</Txt>
            </Animated.View>
          )}
          {msgs.map(m => <Bubble key={m.id} m={m} retryLabel={s.retry} onRetry={() => m.retry && ask(m.retry, true)} />)}
          {typing && <Typing />}
        </ScrollView>

        {/* Suggestions + input */}
        <View style={{ paddingHorizontal: 16, paddingBottom: insets.bottom + 10, gap: 10 }}>
          {msgs.length < 6 && (
            <HScroll gap={8}>
              {STARTERS[lang].map(q => (
                <Press key={q} onPress={() => ask(q)} label={q} haptic={false} style={{ height: 36, paddingHorizontal: 14, borderRadius: 18, borderWidth: 1, borderColor: t.acc + '66', backgroundColor: t.acc + '14', justifyContent: 'center' }}>
                  <Txt size={13} weight="semibold" color={t.accInk}>{q}</Txt>
                </Press>
              ))}
            </HScroll>
          )}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <TextInput
              value={text}
              onChangeText={setText}
              onSubmitEditing={() => ask(text)}
              placeholder={s.placeholder}
              placeholderTextColor={t.fg3}
              returnKeyType="send"
              accessibilityLabel={s.placeholder}
              maxLength={300}
              style={{ flex: 1, height: 50, borderRadius: radius.pill, paddingHorizontal: 18, backgroundColor: t.fill2, color: t.fg, fontFamily: font.regular, fontSize: 15, textAlign: start , ...(flat ? { backgroundColor: t.card, borderWidth: 1, borderColor: t.line } : null) }}
            />
            <Press onPress={() => ask(text)} label={s.send} disabled={!text.trim() || typing} haptic={false} style={{ width: 50, height: 50, borderRadius: 25, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
              {flat ? <View style={[StyleSheet.absoluteFill, { backgroundColor: t.cta }]} /> : <LinearGradient colors={t.grad.action} start={{ x: 1, y: 0 }} end={{ x: 0, y: 1 }} style={StyleSheet.absoluteFill} />}
              <Icon name="play" size={18} color={flat ? t.onCta : t.onAcc} stroke={2.2} />
            </Press>
          </View>
          <Txt muted={2} size={11} center>{coachLive ? s.noteLive : s.note}</Txt>
        </View>
      </View>
    </KeyboardAvoidingView>
  )
}

function Bubble({ m, retryLabel, onRetry }: { m: Msg; retryLabel: string; onRetry: () => void }) {
  const t = useTheme()
  const err = m.retry !== undefined
  return (
    <Animated.View entering={FadeInDown.duration(dur.base).easing(ease)} style={{ alignSelf: m.me ? 'flex-end' : 'flex-start', maxWidth: '84%', gap: 8 }}>
      <View style={{ borderRadius: 22, borderTopEndRadius: m.me ? 6 : 22, borderTopStartRadius: m.me ? 22 : 6, overflow: 'hidden', paddingHorizontal: 14, paddingVertical: 10, backgroundColor: m.me ? undefined : t.look === 'flat' ? t.card : t.fill2, borderWidth: err ? 1 : 0, borderColor: t.warn }}>
        {m.me && <LinearGradient colors={t.grad.action} start={{ x: 1, y: 0 }} end={{ x: 0, y: 1 }} style={StyleSheet.absoluteFill} />}
        <Txt size={14.5} color={m.me ? t.onAcc : t.fg}>{m.text || ' '}</Txt>
      </View>
      {err && (
        <Press onPress={onRetry} label={retryLabel} style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 8, height: 38, paddingHorizontal: 14, borderRadius: 19, backgroundColor: t.fill2, borderWidth: 1, borderColor: t.line }}>
          <Icon name="undo" size={16} color={t.warn} />
          <Txt size={13} weight="bold">{retryLabel}</Txt>
        </Press>
      )}
      {m.action && (
        <Animated.View entering={FadeIn.duration(dur.base).easing(ease)}>
          <Press onPress={() => router.push(m.action!.href)} label={m.action.label} style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 8, height: 38, paddingHorizontal: 14, borderRadius: 19, backgroundColor: t.fill2, borderWidth: 1, borderColor: t.line }}>
            <Icon name={m.action.icon} size={16} color={t.accInk} />
            <Txt size={13} weight="bold">{m.action.label}</Txt>
            <Icon name="chevron" size={14} color={t.fg3} />
          </Press>
        </Animated.View>
      )}
    </Animated.View>
  )
}

/** Three dots that light up one after another. */
function Typing() {
  const t = useTheme()
  return (
    <Animated.View entering={FadeIn.duration(dur.fast)} style={{ alignSelf: 'flex-start', flexDirection: 'row', gap: 5, paddingHorizontal: 16, paddingVertical: 14, borderRadius: 22, borderTopStartRadius: 6, backgroundColor: t.fill2 }}>
      {[0, 1, 2].map(i => <Dot key={i} i={i} />)}
    </Animated.View>
  )
}
function Dot({ i }: { i: number }) {
  const t = useTheme()
  const o = useSharedValue(0.3)
  useEffect(() => {
    o.set(withDelay(i * 160, withRepeat(withSequence(withTiming(1, { duration: 320 }), withTiming(0.3, { duration: 320 }), withTiming(0.3, { duration: 160 })), -1, false)))
  }, [i, o])
  const a = useAnimatedStyle(() => ({ opacity: o.get(), transform: [{ translateY: -2 * (o.get() - 0.3) }] }))
  return <Animated.View style={[{ width: 8, height: 8, borderRadius: 4, backgroundColor: t.fg }, a]} />
}

/** The coach's avatar: a warm gradient orb with a sparkle. With `glow`, it breathes slowly. */
function Orb({ size, glow }: { size: number; glow?: boolean }) {
  const t = useTheme()
  const reduce = useReducedMotion()
  const v = useSharedValue(0)
  useEffect(() => {
    if (!glow || reduce) return
    v.set(withRepeat(withTiming(1, { duration: 2200, easing: Easing.inOut(Easing.sin) }), -1, true))
  }, [glow, reduce, v])
  const halo = useAnimatedStyle(() => ({ opacity: 0.25 + 0.3 * v.get(), transform: [{ scale: 1.1 + 0.12 * v.get() }] }))
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      {glow && <Animated.View style={[{ position: 'absolute', width: size, height: size, borderRadius: size / 2, backgroundColor: t.acc }, halo]} />}
      <View style={{ width: size, height: size, borderRadius: size / 2, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
        <LinearGradient colors={t.grad.spectrum} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
        <Icon name="sparkle" size={size * 0.46} color={t.onAcc} stroke={2} />
      </View>
    </View>
  )
}
