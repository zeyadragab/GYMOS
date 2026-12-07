import { router } from 'expo-router'
import { LinearGradient } from 'expo-linear-gradient'
import { useCallback, useEffect, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Svg, { Circle } from 'react-native-svg'
import { library, todayPlan, units, weekCompletion, weekLabels, type Exercise } from '@/data/data'
import { comp, type RuleKey } from '@/data/store'
import { setWs, useWorkout } from '@/data/workoutStore'
import { strings, useLang, useStrings, type Loc } from '@/i18n'
import { Icon } from '@/ui/Icon'
import { Btn, Chip, Glass, Press, Reveal, Rings, Screen, tap, Title, Txt, useApp } from '@/ui/kit'
import { Sheet } from '@/ui/overlay'
import { motion } from '@/ui/motion'
import { useTheme } from '@/ui/theme'

const S = strings({
  ar: {
    title: 'تمرينة النهارده',
    browse: 'كل التمارين',
    sub: 'علّم كل مجموعة تخلصها، والنقط بتتحسب في التحدي',
    rest: 'راحة',
    ofPlan: 'من الخطة',
    fromCoach: (focus: string) => `${focus} · من الكوتش`,
    minutesShort: (n: number) => `/ ${n} د`,
    done: 'خلّصت',
    start: 'ابدأ التمرين',
    exercise: 'تمرين',
    unmark: (name: string) => `إلغاء علامة ${name}`,
    markAll: (name: string) => `علّم ${name} كله`,
    remove: (name: string) => `شيل ${name}`,
    setN: (n: number) => `المجموعة ${n}`,
    emptyTitle: 'الخطة فاضية',
    emptySub: 'ضيف تمارين النهارده من المكتبة',
    addExercise: 'ضيف تمرين',
    pointsToday: 'النقط اللي هتاخدها النهارده',
    finishAll: 'تخلص كل التمارين',
    finishBefore: (n: number) => `تخلص قبل ${n} دقيقة`,
    stay90: 'تقعد 90 دقيقة في الجيم',
    restOver: 'خلصت الراحة، يلا المجموعة الجاية',
    planDone: 'خلصت الخطة كلها! إنت وحش النهارده',
    exerciseDone: (name: string) => `${name} خلص. اللي بعده!`,
    nextSet: (n: number, name: string) => `المجموعة ${n} من ${name}`,
    added: (name: string) => `اتضاف ${name}`,
    add: (name: string) => `ضيف ${name}`,
    allInPlan: 'كل تمارين المكتبة في خطتك',
    fullWorkout: 'تمرينة كاملة!',
    niceWork: 'شغل حلو النهارده',
    minutes: 'دقيقة',
    sets: 'مجموعة',
    points: 'نقطة',
    nextTime: 'كمّل كل التمارين المرة الجاية عشان تاخد +20 نقطة',
    ok: 'تمام',
    restA11y: (sec: number) => `راحة ${sec} ثانية`,
    restNext: (label: string) => `راحة · الجاي: ${label}`,
    go: 'يلا',
  },
  en: {
    title: "Today's workout",
    browse: 'All workouts',
    sub: 'Tick off each set you finish. Points count toward the challenge.',
    rest: 'Rest',
    ofPlan: 'of plan',
    fromCoach: (focus: string) => `${focus} · from your coach`,
    minutesShort: (n: number) => `/ ${n} min`,
    done: 'Finish',
    start: 'Start workout',
    exercise: 'Exercise',
    unmark: (name: string) => `Untick ${name}`,
    markAll: (name: string) => `Tick all of ${name}`,
    remove: (name: string) => `Remove ${name}`,
    setN: (n: number) => `Set ${n}`,
    emptyTitle: 'Your plan is empty',
    emptySub: "Add today's exercises from the library",
    addExercise: 'Add exercise',
    pointsToday: 'Points you can earn today',
    finishAll: 'Finish every exercise',
    finishBefore: (n: number) => `Finish within ${n} minutes`,
    stay90: 'Stay 90 minutes at the gym',
    restOver: 'Rest is over. On to the next set!',
    planDone: 'Whole plan done! You crushed it today',
    exerciseDone: (name: string) => `${name} done. Next one!`,
    nextSet: (n: number, name: string) => `Set ${n} of ${name}`,
    added: (name: string) => `${name} added`,
    add: (name: string) => `Add ${name}`,
    allInPlan: 'Every library exercise is already in your plan',
    fullWorkout: 'Full workout!',
    niceWork: 'Nice work today',
    minutes: 'minutes',
    sets: 'sets',
    points: 'points',
    nextTime: 'Finish every exercise next time to earn +20 points',
    ok: 'Done',
    restA11y: (sec: number) => `Rest, ${sec} ${sec === 1 ? 'second' : 'seconds'}`,
    restNext: (label: string) => `Rest · Next: ${label}`,
    go: "Let's go",
  },
})

const cheers: Loc[] = [
  { ar: 'شغل نضيف، كمّل!', en: 'Clean work, keep going!' },
  { ar: 'الفورم ممتاز، خد نفسك', en: 'Great form. Catch your breath' },
  { ar: 'إنت أقوى من امبارح', en: "You're stronger than yesterday" },
  { ar: 'كمان مجموعة وتقفل التمرين ده', en: 'One more set and this one is done' },
  { ar: 'محدش هيعملها غيرك', en: 'Nobody else can do this for you' },
]
const nowMs = () => Date.now()
const mmss = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000))
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}

/** "4 × 8 · 85 kg" / "3 × 60 s" in the current language. */
function useSetsLine() {
  const { tx } = useLang()
  return (e: Exercise) => `${e.sets} × ${e.reps}${e.unit ? ` ${tx(units[e.unit])}` : ''}${e.weight ? ` · ${e.weight} ${tx(units.kg)}` : ''}`
}

export default function Workout() {
  const t = useTheme()
  const s = useStrings(S)
  const { tx } = useLang()
  const setsLine = useSetsLine()
  const { toast, celebrate } = useApp()
  const w = useWorkout()
  const [now, setNow] = useState(nowMs)
  const [adding, setAdding] = useState(false)
  // Store ids/numbers, not text, so the pill follows a language switch.
  const [rest, setRest] = useState<null | { until: number; set: number; name: string; cheer: number }>(null)
  useEffect(() => {
    if (!w.startedAt && !rest) return
    const id = setInterval(() => setNow(nowMs()), 500)
    return () => clearInterval(id)
  }, [w.startedAt, rest])

  const total = w.list.reduce((a, e) => a + e.sets, 0)
  const pct = total ? Math.round((w.doneSets / total) * 100) : 0
  const elapsed = w.startedAt ? now - w.startedAt : 0
  const allDone = total > 0 && w.doneSets === total

  const restDone = useCallback(() => {
    setRest(null)
    tap('success')
    toast(s.restOver)
  }, [toast, s])
  useEffect(() => {
    if (!rest) return
    const id = setTimeout(restDone, Math.max(0, rest.until - nowMs()))
    return () => clearTimeout(id)
  }, [rest, restDone])

  const progress = (e: Exercise, cur: number, next: number) => {
    if (!w.startedAt) setWs({ startedAt: nowMs() })
    setWs({ done: { ...w.done, [e.id]: next } })
    if (next <= cur) return
    const after = w.doneSets - Math.min(e.sets, cur) + Math.min(e.sets, next)
    if (after === total) {
      setRest(null); tap('success'); celebrate(); toast(s.planDone)
    } else if (next >= e.sets) {
      setRest(null); tap('success'); celebrate(); toast(s.exerciseDone(e.name))
    } else {
      setRest({ until: nowMs() + 90_000, set: next + 1, name: e.name, cheer: (after + next) % cheers.length })
    }
  }
  const finish = () => {
    const mins = Math.max(1, Math.round(elapsed / 60000))
    const pts: { rule: RuleKey; pts: number }[] = []
    if (allDone) pts.push({ rule: 'checklist', pts: 20 })
    if (allDone && mins <= todayPlan.minutes) pts.push({ rule: 'fastFinish', pts: 10 })
    pts.forEach(p => comp.addPoints('dec-iron', p.rule, p.pts))
    if (allDone) celebrate()
    setRest(null)
    setWs({ finished: true, startedAt: null })
    router.push({ pathname: '/workout-done', params: { mins: String(mins), sets: String(w.doneSets), full: allDone ? '1' : '0', pts: pts.map(p => `${p.rule}:${p.pts}`).join(',') } })
  }

  return (
    <View style={{ flex: 1 }}>
      <Screen>
        <Title title={s.title} sub={s.sub} right={<Btn small title={s.browse} icon="list" onPress={() => router.push('/workouts')} />} />

        {/* Week */}
        <Reveal i={1}>
          <Glass pad={12}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              {weekCompletion.map((v, i) => {
                const today = i === 5
                const shown = today ? pct : v
                return (
                  <View key={i} style={{ alignItems: 'center', gap: 4 }}>
                    <Txt size={11} weight="semibold" color={today ? t.accInk : t.fg3}>{tx(weekLabels[i])}</Txt>
                    <MiniRing v={shown} today={today} />
                    <Txt size={10} muted={2} num>{shown == null ? s.rest : `${shown}%`}</Txt>
                  </View>
                )
              })}
            </View>
          </Glass>
        </Reveal>

        {/* Hero */}
        <Reveal i={2}>
          <Glass>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
              <View style={{ alignItems: 'center', justifyContent: 'center' }}>
                <Rings size={124} stroke={14} rings={[{ value: pct, color: [t.ring.move[0], t.acc2] }]} />
                <View style={{ position: 'absolute', alignItems: 'center' }}>
                  <Txt weight="display" size={28} num>{pct}%</Txt>
                  <Txt muted={1} size={11}>{s.ofPlan}</Txt>
                </View>
              </View>
              <View style={{ flex: 1, gap: 4 }}>
                <Txt weight="display" size={21}>{todayPlan.title}</Txt>
                <Txt muted={1} size={13}>{s.fromCoach(tx(todayPlan.focus))}</Txt>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Icon name="timer" size={18} color={t.acc} />
                  <Txt weight="display" size={24} num>{w.startedAt ? mmss(elapsed) : '00:00'}</Txt>
                  <Txt muted={2} size={12} num>{s.minutesShort(todayPlan.minutes)}</Txt>
                </View>
              </View>
            </View>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
              {w.startedAt ? (
                <Btn solid title={s.done} icon="check" onPress={finish} style={{ flex: 1 }} />
              ) : (
                <Btn solid title={s.start} icon="play" onPress={() => setWs({ startedAt: nowMs(), finished: false })} style={{ flex: 1 }} />
              )}
              <Btn title={s.exercise} icon="plus" onPress={() => setAdding(true)} />
            </View>
          </Glass>
        </Reveal>

        {/* Checklist */}
        {w.list.map((e, idx) => {
          const d = Math.min(e.sets, w.done[e.id] ?? 0)
          const complete = d >= e.sets
          return (
            <Reveal key={e.id} i={3 + idx}>
              <Glass style={complete ? { borderColor: t.good } : undefined}>
                <View style={{ flexDirection: 'row', gap: 12 }}>
                  <Press onPress={() => progress(e, d, complete ? 0 : e.sets)} label={complete ? s.unmark(e.name) : s.markAll(e.name)} haptic="medium">
                    <View style={{ width: 38, height: 38, borderRadius: 19, borderWidth: 2, borderColor: complete ? t.good : t.fg3, backgroundColor: complete ? t.good : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                      {complete ? <Animated.View entering={motion.appear()}><Icon name="check" size={19} color={t.onGood} stroke={2.4} /></Animated.View> : <Txt weight="bold" size={14} muted={1} num>{idx + 1}</Txt>}
                    </View>
                  </Press>
                  <View style={{ flex: 1, gap: 2 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Txt weight="bold" size={16} color={complete ? t.fg2 : t.fg} style={complete ? { textDecorationLine: 'line-through' } : undefined}>{e.name}</Txt>
                      <Pressable onPress={() => setWs({ list: w.list.filter(x => x.id !== e.id) })} accessibilityLabel={s.remove(e.name)} hitSlop={10}>
                        <Icon name="x" size={15} color={t.fg3} />
                      </Pressable>
                    </View>
                    <Txt muted={1} size={12} num>{setsLine(e)} · {tx(e.muscle)}</Txt>
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
                      {Array.from({ length: e.sets }, (_, i) => {
                        const on = i < d
                        return (
                          <Press key={i} onPress={() => progress(e, d, i < d ? i : i + 1)} label={s.setN(i + 1)} haptic="medium">
                            <View style={{ height: 38, minWidth: 50, paddingHorizontal: 12, borderRadius: 99, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: on ? undefined : t.fill }}>
                              {on && <LinearGradient colors={t.grad.action} start={{ x: 1, y: 0 }} end={{ x: 0, y: 1 }} style={StyleSheet.absoluteFill} />}
                              {on ? <Animated.View entering={motion.appear()}><Icon name="check" size={17} color={t.onAcc} stroke={2.4} /></Animated.View> : <Txt weight="bold" size={14} muted={1} num>{i + 1}</Txt>}
                            </View>
                          </Press>
                        )
                      })}
                    </View>
                  </View>
                </View>
              </Glass>
            </Reveal>
          )
        })}

        {w.list.length === 0 && (
          <Glass>
            <View style={{ alignItems: 'center', gap: 8, paddingVertical: 12 }}>
              <Txt weight="semibold">{s.emptyTitle}</Txt>
              <Txt muted={1} size={13}>{s.emptySub}</Txt>
              <Btn small solid title={s.addExercise} icon="plus" onPress={() => setAdding(true)} />
            </View>
          </Glass>
        )}

        <Reveal i={10}>
          <Glass>
            <Txt weight="bold" style={{ marginBottom: 8 }}>{s.pointsToday}</Txt>
            {[[s.finishAll, '+20'], [s.finishBefore(todayPlan.minutes), '+10'], [s.stay90, '+15']].map(([a, b]) => (
              <View key={a} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 5 }}>
                <Txt muted={1} size={14}>{a}</Txt>
                <Chip tone="acc">{b}</Chip>
              </View>
            ))}
          </Glass>
        </Reveal>
      </Screen>

      {rest && <RestPill left={Math.max(0, rest.until - now)} label={s.nextSet(rest.set, rest.name)} cheer={tx(cheers[rest.cheer])} onAdd={() => setRest(r => (r ? { ...r, until: r.until + 30_000 } : r))} onSkip={() => setRest(null)} />}

      <Sheet open={adding} onClose={() => setAdding(false)}>
        <Txt weight="display" size={22} style={{ marginBottom: 10 }}>{s.addExercise}</Txt>
        {library.filter(x => !w.list.some(e => e.id === x.id)).map(x => (
          <Press key={x.id} onPress={() => { setWs({ list: [...w.list, x] }); setAdding(false); toast(s.added(x.name)) }} label={s.add(x.name)}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 }}>
              <View style={{ width: 42, height: 42, borderRadius: 15, backgroundColor: t.fill, alignItems: 'center', justifyContent: 'center' }}><Icon name="dumbbell" size={19} color={t.fg} /></View>
              <View style={{ flex: 1 }}>
                <Txt weight="semibold">{x.name}</Txt>
                <Txt muted={1} size={12} num>{tx(x.muscle)} · {setsLine(x)}</Txt>
              </View>
              <Icon name="plus" size={19} color={t.acc} />
            </View>
          </Press>
        ))}
        {library.every(x => w.list.some(e => e.id === x.id)) && <Txt muted={1} center style={{ paddingVertical: 20 }}>{s.allInPlan}</Txt>}
      </Sheet>

    </View>
  )
}

function RestPill({ left, label, cheer, onAdd, onSkip }: { left: number; label: string; cheer: string; onAdd: () => void; onSkip: () => void }) {
  const t = useTheme()
  const s = useStrings(S)
  const insets = useSafeAreaInsets()
  const c = 2 * Math.PI * 20
  return (
    <Animated.View entering={motion.sheetIn()} exiting={motion.sheetOut()} style={{ position: 'absolute', left: 14, right: 14, bottom: Math.max(insets.bottom, 12) + 86 }} accessibilityRole="timer" accessibilityLabel={s.restA11y(Math.ceil(left / 1000))}>
      <Glass thick pad={10} r={26}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
            <Svg width={48} height={48} style={[StyleSheet.absoluteFill, { transform: [{ rotate: '-90deg' }] }]}>
              <Circle cx={24} cy={24} r={20} stroke={t.fill2} strokeWidth={4} fill="none" />
              <Circle cx={24} cy={24} r={20} stroke={t.acc} strokeWidth={4} fill="none" strokeLinecap="round" strokeDasharray={`${c} ${c}`} strokeDashoffset={c * (1 - left / 90000)} />
            </Svg>
            <Txt weight="bold" size={12} num>{mmss(left)}</Txt>
          </View>
          <View style={{ flex: 1 }}>
            <Txt weight="bold" size={14} numberOfLines={1}>{cheer}</Txt>
            <Txt muted={1} size={12} numberOfLines={1}>{s.restNext(label)}</Txt>
          </View>
          <Btn small title="+30" onPress={onAdd} />
          <Btn small solid title={s.go} onPress={onSkip} />
        </View>
      </Glass>
    </Animated.View>
  )
}

function MiniRing({ v, today }: { v: number | null; today: boolean }) {
  const t = useTheme()
  const r = 15
  const c = 2 * Math.PI * r
  return (
    <Svg width={38} height={38} style={{ transform: [{ rotate: '-90deg' }] }}>
      <Circle cx={19} cy={19} r={r} stroke={t.fill2} strokeWidth={5} fill="none" />
      {v != null && v > 0 && <Circle cx={19} cy={19} r={r} stroke={v >= 100 ? t.good : today ? t.acc : t.acc2} strokeWidth={5} fill="none" strokeLinecap="round" strokeDasharray={`${c} ${c}`} strokeDashoffset={c * (1 - v / 100)} />}
    </Svg>
  )
}
