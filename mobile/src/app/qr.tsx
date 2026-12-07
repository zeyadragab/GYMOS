import { router } from 'expo-router'
import { useEffect, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import Animated, { Easing, FadeIn, useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Svg, { Circle } from 'react-native-svg'
import { ME } from '@/data/data'
import { useLang } from '@/i18n'
import { QrCode } from '@/ui/QrCode'
import { Btn, Glass, Txt } from '@/ui/kit'
import { motion } from '@/ui/motion'
import { useTheme } from '@/ui/theme'

const ACircle = Animated.createAnimatedComponent(Circle)
const PERIOD = 30

export default function QrSheet() {
  const t = useTheme()
  const { tx } = useLang()
  const insets = useSafeAreaInsets()
  const [now, setNow] = useState(() => Math.floor(Date.now() / 1000))
  useEffect(() => {
    const id = setInterval(() => setNow(Math.floor(Date.now() / 1000)), 1000)
    return () => clearInterval(id)
  }, [])
  const win = Math.floor(now / 30)
  const left = 30 - (now % 30)
  const r = 128
  const c = 2 * Math.PI * r

  // Countdown ring: glides continuously to the next second instead of stepping once a second.
  const p = useSharedValue(left / PERIOD)
  useEffect(() => {
    const target = (left - 1) / PERIOD
    if (left === PERIOD) p.value = 1 // new code: refill instantly, then keep gliding
    p.value = withTiming(Math.max(target, 0), { duration: 1000, easing: Easing.linear })
  }, [left, p])
  const ring = useAnimatedProps(() => ({ strokeDashoffset: c * (1 - p.value) }))

  return (
    <View style={{ flex: 1, justifyContent: 'flex-end' }}>
      <Animated.View entering={FadeIn.duration(250)} style={[StyleSheet.absoluteFill, { backgroundColor: t.scrim }]}>
        <Pressable style={{ flex: 1 }} onPress={() => router.back()} accessibilityLabel="اقفل" />
      </Animated.View>
      <Animated.View entering={motion.sheetIn()}>
        <Glass thick r={34} pad={20} style={{ borderBottomLeftRadius: 0, borderBottomRightRadius: 0, paddingBottom: insets.bottom }}>
          <View style={{ alignSelf: 'center', width: 44, height: 5, borderRadius: 3, backgroundColor: t.fill2, marginBottom: 14 }} />
          <View style={{ alignItems: 'center', gap: 14 }}>
            <View style={{ alignItems: 'center' }}>
              <Txt weight="display" size={22}>وري الكود على البوابة</Txt>
              <Txt muted={1} size={14}>{tx(ME.name)} · {tx(ME.branch)}</Txt>
            </View>
            <View style={{ width: 276, height: 276, alignItems: 'center', justifyContent: 'center' }}>
              <Svg width={276} height={276} style={[StyleSheet.absoluteFill, { transform: [{ rotate: '-90deg' }] }]}>
                <Circle cx={138} cy={138} r={r} stroke={t.fill2} strokeWidth={6} fill="none" />
                <ACircle cx={138} cy={138} r={r} stroke={t.acc} strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray={`${c} ${c}`} animatedProps={ring} />
              </Svg>
              {/* The white card stays put; only the code inside crossfades when it refreshes. */}
              <View style={{ padding: 12, borderRadius: 28, backgroundColor: t.paper, width: 214, height: 214 }}>
                <Animated.View key={win} entering={motion.crossIn()} exiting={motion.crossOut()} style={{ position: 'absolute', top: 12, left: 12 }}>
                  <QrCode seed={`${ME.code}:${win}`} size={190} />
                </Animated.View>
              </View>
            </View>
            <Txt muted={1} size={14} num>الكود بيتغير كل 30 ثانية · فاضل {left} ث</Txt>
            <View style={{ flexDirection: 'row', gap: 10, alignSelf: 'stretch', paddingBottom: 8 }}>
              <Btn title="Wallet" icon="card" style={{ flex: 1 }} />
              <Btn title="تمام" solid style={{ flex: 1 }} onPress={() => router.back()} />
            </View>
          </View>
        </Glass>
      </Animated.View>
    </View>
  )
}
