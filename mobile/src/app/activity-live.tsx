import { router, useLocalSearchParams } from 'expo-router'
import { useEffect, useState } from 'react'
import { View } from 'react-native'
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated'
import Svg, { Circle } from 'react-native-svg'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ACT_KINDS, kindOf, manualActs, type ActKind } from '@/data/manualActivity'
import { strings, useLang, useStrings } from '@/i18n'
import { Icon } from '@/ui/Icon'
import { CountUp, Press, Reveal, tap, Txt } from '@/ui/kit'
import { motion } from '@/ui/motion'
import { useTheme } from '@/ui/theme'

const S = strings({
  ar: {
    back: 'رجوع',
    ready: 'جاهز؟ دوس ابدأ لما تتحرك',
    running: 'شغال',
    paused: 'واقف مؤقتاً',
    start: 'ابدأ',
    pause: 'وقّف',
    resume: 'كمّل',
    finish: 'خلّص',
    kcal: 'سعرة تقريباً',
    complete: 'النشاط خلص!',
    great: (n: string) => `${n} حلو جداً النهارده`,
    time: 'دقيقة',
    kcalShort: 'سعرة',
    perMin: 'سعرة/دقيقة',
    short: 'أقل من دقيقة، مش هنسجله',
    saved: 'اتسجل في أنشطتك',
    done: 'تمام',
    again: 'ابدأ تاني',
  },
  en: {
    back: 'Back',
    ready: 'Ready? Tap start when you move',
    running: 'Running',
    paused: 'Paused',
    start: 'Start',
    pause: 'Pause',
    resume: 'Resume',
    finish: 'Finish',
    kcal: 'kcal (about)',
    complete: 'Activity complete!',
    great: (n: string) => `Great ${n} today`,
    time: 'Min',
    kcalShort: 'Kcal',
    perMin: 'Kcal/min',
    short: 'Under a minute, so it was not saved',
    saved: 'Saved to your activities',
    done: 'Done',
    again: 'Start again',
  },
})

const nowMs = () => Date.now()
const clock = (ms: number) => {
  const sec = Math.floor(ms / 1000)
  const h = Math.floor(sec / 3600)
  const mm = String(Math.floor((sec % 3600) / 60)).padStart(2, '0')
  const ss = String(sec % 60).padStart(2, '0')
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`
}

type Phase = 'ready' | 'running' | 'paused' | 'done'

/** Live activity timer (no map) and the "Activity complete" summary from the Figma. */
export default function ActivityLive() {
  const t = useTheme()
  const s = useStrings(S)
  const { tx, num } = useLang()
  const insets = useSafeAreaInsets()
  const q = useLocalSearchParams<{ kind?: string }>()
  const kind: ActKind = ACT_KINDS.some(k => k.id === q.kind) ? (q.kind as ActKind) : 'run'
  const k = kindOf(kind)
  const [phase, setPhase] = useState<Phase>('ready')
  const [acc, setAcc] = useState(0) // finished running time
  const [since, setSince] = useState(0) // when the current run started
  const [now, setNow] = useState(0)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (phase !== 'running') return
    const id = setInterval(() => setNow(nowMs()), 500)
    return () => clearInterval(id)
  }, [phase])

  const elapsed = acc + (phase === 'running' ? Math.max(0, now - since) : 0)
  const minutes = elapsed / 60000
  const kcal = Math.round(minutes * k.kcalPerMin)

  const startRun = () => { tap('medium'); const n = nowMs(); setSince(n); setNow(n); setPhase('running') }
  const pause = () => { tap(); setAcc(acc + (nowMs() - since)); setPhase('paused') }
  const finish = () => {
    const total = acc + (phase === 'running' ? nowMs() - since : 0)
    setAcc(total)
    setPhase('done')
    tap('success')
    if (total >= 60000) {
      manualActs.add({ kind, startedAt: nowMs() - total, minutes: Math.round(total / 60000), kcal: Math.round((total / 60000) * k.kcalPerMin) })
      setSaved(true)
    }
  }
  const reset = () => { setAcc(0); setNow(0); setSaved(false); setPhase('ready') }
  const leave = () => (router.canGoBack() ? router.back() : router.replace('/activity'))
  const ink = t.paper

  if (phase === 'done') {
    const mins = Math.max(0, Math.round(acc / 60000))
    const kc = Math.round((acc / 60000) * k.kcalPerMin)
    return (
      <View style={{ flex: 1, backgroundColor: t.paperInk, paddingTop: insets.top + 24, paddingBottom: insets.bottom + 20, paddingHorizontal: 20 }}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 }}>
          <View style={{ width: 160, height: 160 }}>
            <Animated.View entering={motion.pop()} style={{ width: 160, height: 160, borderRadius: 80, borderWidth: 2, borderColor: t.acc + '55', alignItems: 'center', justifyContent: 'center' }}>
              <View style={{ width: 104, height: 104, borderRadius: 52, backgroundColor: t.acc, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={k.icon} size={46} color={t.onAcc} />
              </View>
            </Animated.View>
          </View>
          <Reveal i={1} style={{ alignItems: 'center', gap: 4 }}>
            <Txt weight="display" size={28} color={ink} center>{s.complete}</Txt>
            <Txt size={15} color={ink} center style={{ opacity: 0.7 }}>{s.great(tx(k.name))}</Txt>
          </Reveal>
          <Reveal i={2} style={{ flexDirection: 'row', alignSelf: 'stretch', marginTop: 18 }}>
            {([[mins, s.time], [kc, s.kcalShort], [k.kcalPerMin, s.perMin]] as const).map(([v, l], i) => (
              <View key={l} style={{ flex: 1, alignItems: 'center', borderStartWidth: i ? 1 : 0, borderColor: ink + '33' }}>
                <CountUp value={v} weight="display" size={26} color={ink} />
                <Txt size={12.5} color={ink} style={{ opacity: 0.65 }}>{l}</Txt>
              </View>
            ))}
          </Reveal>
          <Reveal i={3} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 14, paddingHorizontal: 14, height: 36, borderRadius: 18, backgroundColor: ink + '14' }}>
            <Icon name={saved ? 'check' : 'clock'} size={15} color={saved ? t.acc : ink} />
            <Txt size={13} color={ink}>{saved ? s.saved : s.short}</Txt>
          </Reveal>
        </View>
        <Reveal i={4} style={{ flexDirection: 'row', gap: 12 }}>
          <Press onPress={reset} label={s.again} style={{ flex: 1, height: 54, borderRadius: 16, borderWidth: 1.5, borderColor: ink, alignItems: 'center', justifyContent: 'center' }}>
            <Txt weight="bold" size={16} color={ink}>{s.again}</Txt>
          </Press>
          <Press onPress={() => router.replace('/activity')} label={s.done} haptic="medium" style={{ flex: 1, height: 54, borderRadius: 16, backgroundColor: t.acc, alignItems: 'center', justifyContent: 'center' }}>
            <Txt weight="bold" size={16} color={t.onAcc}>{s.done}</Txt>
          </Press>
        </Reveal>
      </View>
    )
  }

  return (
    <View style={{ flex: 1, backgroundColor: t.paperInk, paddingTop: insets.top + 12, paddingBottom: insets.bottom + 20, paddingHorizontal: 20 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Press onPress={leave} label={s.back} style={{ width: 40, height: 40, borderRadius: 20, borderWidth: 1.5, borderColor: ink, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="back" size={18} color={ink} />
        </Press>
        <Txt weight="display" size={20} color={ink} center style={{ flex: 1 }}>{tx(k.name)}</Txt>
        <View style={{ width: 40 }} />
      </View>

      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 18 }}>
        <View style={{ width: 250, height: 250, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ position: 'absolute', top: 0, left: 0 }}><Dial running={phase === 'running'} /></View>
          <Txt weight="display" size={50} color={ink} num accessibilityRole="timer">{clock(elapsed)}</Txt>
          <Txt size={13} color={ink} center style={{ opacity: 0.7, maxWidth: 170 }}>{phase === 'ready' ? s.ready : phase === 'running' ? s.running : s.paused}</Txt>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Icon name="flame" size={18} color={t.acc} />
          <Txt weight="display" size={24} color={ink} num>{num(kcal)}</Txt>
          <Txt size={13} color={ink} style={{ opacity: 0.7 }}>{s.kcal}</Txt>
        </View>
      </View>

      {phase === 'ready' ? (
        <Press onPress={startRun} label={s.start} haptic={false} style={{ height: 58, borderRadius: 18, backgroundColor: t.acc, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          <Icon name="play" size={18} color={t.onAcc} />
          <Txt weight="bold" size={17} color={t.onAcc}>{s.start}</Txt>
        </Press>
      ) : (
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <Press onPress={phase === 'running' ? pause : startRun} label={phase === 'running' ? s.pause : s.resume} haptic={false} style={{ flex: 1, height: 58, borderRadius: 18, borderWidth: 1.5, borderColor: ink, alignItems: 'center', justifyContent: 'center' }}>
            <Txt weight="bold" size={16} color={ink}>{phase === 'running' ? s.pause : s.resume}</Txt>
          </Press>
          <Press onPress={finish} label={s.finish} haptic={false} style={{ flex: 1, height: 58, borderRadius: 18, backgroundColor: t.acc, alignItems: 'center', justifyContent: 'center' }}>
            <Txt weight="bold" size={16} color={t.onAcc}>{s.finish}</Txt>
          </Press>
        </View>
      )}
    </View>
  )
}

/** Rings that breathe while the timer runs. */
function Dial({ running }: { running: boolean }) {
  const t = useTheme()
  const reduce = useReducedMotion()
  const p = useSharedValue(1)
  useEffect(() => {
    p.set(running && !reduce ? withRepeat(withTiming(1.06, { duration: 900 }), -1, true) : withTiming(1))
  }, [running, reduce, p])
  const a = useAnimatedStyle(() => ({ transform: [{ scale: p.get() }] }))
  return (
    <Animated.View style={[{ width: 250, height: 250 }, a]}>
      <Svg width={250} height={250}>
        <Circle cx={125} cy={125} r={120} stroke={t.paper} strokeOpacity={0.08} strokeWidth={2} fill="none" />
        <Circle cx={125} cy={125} r={96} stroke={t.acc} strokeOpacity={running ? 0.7 : 0.3} strokeWidth={3} fill="none" />
      </Svg>
    </Animated.View>
  )
}
