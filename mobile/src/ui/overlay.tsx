import { useEffect, useMemo, type ReactNode } from 'react'
import { Modal, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native'
import Animated, { Easing, FadeIn, useAnimatedStyle, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated'
import { Icon } from './Icon'
import { Glass, Txt } from './kit'
import { motion } from './motion'
import { strings, useStrings } from '@/i18n'
import { useTheme } from './theme'

const S = strings({ ar: { close: 'اقفل' }, en: { close: 'Close' } })

/* ───────── Toast ───────── */
export function Toast({ msg, top }: { msg: string; top: number }) {
  const t = useTheme()
  return (
    <Animated.View entering={motion.toastIn()} exiting={motion.toastOut()} style={{ position: 'absolute', top: top + 8, left: 16, right: 16, zIndex: 60 }} pointerEvents="none" accessibilityLiveRegion="polite">
      <Glass thick pad={12} r={22}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: t.good, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="check" size={17} color={t.onGood} stroke={2.4} />
          </View>
          <Txt weight="semibold" style={{ flex: 1 }}>{msg}</Txt>
        </View>
      </Glass>
    </Animated.View>
  )
}

/* ───────── Confetti ───────── */
/** Small deterministic PRNG so confetti stays pure during render. */
function seeded(seed: number) {
  let a = seed * 9301 + 49297
  return () => {
    a = (a * 9301 + 49297) % 233280
    return a / 233280
  }
}

const DURATION = 2300

export function Confetti() {
  const t = useTheme()
  const colors = [t.grad.action[0], t.acc2, t.hue.gold, t.cyan, t.good, t.onAcc]
  const colorKey = colors.join()
  const { width, height } = useWindowDimensions()
  const p = useSharedValue(0)
  const parts = useMemo(
    () =>
      Array.from({ length: 80 }, (_, i) => {
        const rnd = seeded(i + 1)
        const side = i % 2 ? 1 : -1
        return {
          vx: (rnd() * 260 + 60) * side * (rnd() > 0.3 ? 1 : -0.4),
          vy: -(rnd() * 520 + 380),
          size: rnd() * 7 + 5,
          spin: (rnd() - 0.5) * 1440,
          color: colors[i % colors.length],
          round: rnd() > 0.6,
        }
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- colours only change with the theme
    [colorKey],
  )
  useEffect(() => {
    p.value = withTiming(DURATION / 1000, { duration: DURATION, easing: Easing.linear })
  }, [p])
  return (
    <View style={[StyleSheet.absoluteFill, { zIndex: 70 }]} pointerEvents="none">
      {parts.map((q, i) => (
        <Bit key={i} q={q} t={p} x0={width / 2} y0={height * 0.42} />
      ))}
    </View>
  )
}

function Bit({ q, t, x0, y0 }: { q: { vx: number; vy: number; size: number; spin: number; color: string; round: boolean }; t: SharedValue<number>; x0: number; y0: number }) {
  const a = useAnimatedStyle(() => {
    const s = t.value
    const drag = 1 - Math.min(0.55, s * 0.3)
    return {
      opacity: Math.max(0, 1 - s / 2.2),
      transform: [{ translateX: x0 + q.vx * s * drag }, { translateY: y0 + q.vy * s + 900 * s * s }, { rotate: `${q.spin * s}deg` }],
    }
  })
  return <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: q.size, height: q.round ? q.size : q.size / 2, borderRadius: q.round ? q.size : 2, backgroundColor: q.color }, a]} />
}

/* ───────── Bottom sheet (RN Modal) ───────── */
export function Sheet({ open, onClose, children }: { open: boolean; onClose: () => void; children: ReactNode }) {
  const t = useTheme()
  const s = useStrings(S)
  return (
    <Modal visible={open} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <View style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Animated.View entering={FadeIn.duration(220)} style={[StyleSheet.absoluteFill, { backgroundColor: t.scrim }]}>
          <Pressable style={{ flex: 1 }} onPress={onClose} accessibilityLabel={s.close} />
        </Animated.View>
        <Animated.View entering={motion.sheetIn()} style={{ maxHeight: '88%' }}>
          <Glass thick r={34} pad={20} style={{ borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }}>
            <View style={{ alignSelf: 'center', width: 44, height: 5, borderRadius: 3, backgroundColor: t.fill2, marginBottom: 14 }} />
            {children}
          </Glass>
        </Animated.View>
      </View>
    </Modal>
  )
}
