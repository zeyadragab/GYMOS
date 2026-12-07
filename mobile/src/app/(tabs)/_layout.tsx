import { BlurView } from 'expo-blur'
import { LinearGradient } from 'expo-linear-gradient'
import { Redirect, router, Tabs, usePathname } from 'expo-router'
import { useEffect, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Icon, type IconName } from '@/ui/Icon'
import { Press, tap, Txt } from '@/ui/kit'
import { timing } from '@/ui/motion'
import { strings, useStrings } from '@/i18n'
import { useTheme } from '@/ui/theme'
import { useSession } from '@/data/session'

const S = strings({
  ar: { index: 'الرئيسية', workout: 'تمريني', challenges: 'التحديات', profile: 'بروفايلي', openQr: 'افتح كود الدخول' },
  en: { index: 'Home', workout: 'Workout', challenges: 'Challenges', profile: 'Profile', openQr: 'Open entry code' },
})

const TABS: { name: 'index' | 'workout' | 'challenges' | 'profile'; icon: IconName }[] = [
  { name: 'index', icon: 'home' },
  { name: 'workout', icon: 'list' },
  { name: 'challenges', icon: 'trophy' },
  { name: 'profile', icon: 'user' },
]

export default function TabsLayout() {
  const session = useSession()
  const path = usePathname().split('/')[1] || 'index'
  const [active, setActive] = useState('index')
  // Pushed screens (e.g. /search) keep the tab that was open underneath.
  if (active !== path && TABS.some(x => x.name === path)) setActive(path)
  if (!session.ready) return null
  if (!session.phone) return <Redirect href="/login" />
  return (
    <Tabs
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: 'transparent' } }}
      tabBar={({ state, navigateToTab }) => (
        <TabBar active={state.routes[state.index]?.name ?? 'index'} onPick={name => {
          const r = state.routes.find(x => x.name === name)
          if (r) navigateToTab(r.key)
        }} />
      )}
    >
      {/* Inactive tab scenes must not stay painted behind the focused one (they bleed through the transparent scene on web). */}
      {TABS.map(t => (
        <Tabs.Screen
          key={t.name}
          name={t.name}
          options={{ sceneStyle: { backgroundColor: 'transparent', display: active === t.name ? 'flex' : 'none' } }}
        />
      ))}
    </Tabs>
  )
}

function TabBar({ active, onPick }: { active: string; onPick: (name: string) => void }) {
  const t = useTheme()
  const s = useStrings(S)
  const insets = useSafeAreaInsets()
  // Visual order follows the reading direction (root `direction`): home, workout, [QR], challenges, profile
  const items = [TABS[0], TABS[1], null, TABS[2], TABS[3]]
  return (
    <View style={{ position: 'absolute', left: 14, right: 14, bottom: Math.max(insets.bottom, 12) + 2 }} pointerEvents="box-none">
      <View style={[styles.bar, { borderColor: t.rimHi, shadowColor: t.shadow }, t.look === 'flat' && { borderWidth: 0, shadowOpacity: t.scheme === 'light' ? 0.08 : 0 }]}>
        <View style={[StyleSheet.absoluteFill, { borderRadius: 999, overflow: 'hidden' }]}>
          <BlurView intensity={60} tint={t.blurTint} style={StyleSheet.absoluteFill} />
          <View style={[StyleSheet.absoluteFill, { backgroundColor: t.bar }]} />
        </View>
        {items.map((it, i) =>
          it ? (
            <TabItem key={it.name} label={s[it.name]} icon={it.icon} on={active === it.name} onPress={() => onPick(it.name)} />
          ) : (
            <View key={`qr${i}`} style={styles.tab}>
              <Press onPress={() => router.push('/qr')} label={s.openQr} haptic="medium" style={[styles.fab, { shadowColor: t.acc }, t.look === 'flat' && { shadowOpacity: 0.3 }]}>
                <LinearGradient colors={t.grad.action} start={{ x: 1, y: 0 }} end={{ x: 0, y: 1 }} style={[StyleSheet.absoluteFill, { borderRadius: 32 }]} />
                <Icon name="qr" size={28} color={t.onAcc} />
              </Press>
            </View>
          ),
        )}
      </View>
    </View>
  )
}

function TabItem({ label, icon, on, onPress }: { label: string; icon: IconName; on: boolean; onPress: () => void }) {
  const t = useTheme()
  const v = useSharedValue(on ? 1 : 0)
  useEffect(() => {
    v.value = withTiming(on ? 1 : 0, timing())
  }, [on, v])
  const pill = useAnimatedStyle(() => ({ opacity: v.value, transform: [{ scaleX: 0.85 + 0.15 * v.value }] }))
  const ico = useAnimatedStyle(() => ({ transform: [{ translateY: -1 * v.value }] }))
  return (
    <Pressable onPress={() => { tap(); onPress() }} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={label} style={styles.tab}>
      <Animated.View style={[StyleSheet.absoluteFill, { borderRadius: 999, backgroundColor: t.look === 'flat' ? t.acc + '22' : t.fill2 }, pill]} />
      <Animated.View style={ico}><Icon name={icon} size={23} color={on ? (t.look === 'flat' ? t.accInk : t.fg) : t.fg3} /></Animated.View>
      <Txt size={10.5} weight="semibold" color={on ? t.fg : t.fg3}>{label}</Txt>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  bar: { height: 70, borderRadius: 999, overflow: 'visible', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6, borderWidth: 1, shadowOpacity: 0.5, shadowRadius: 24, shadowOffset: { width: 0, height: 12 }, elevation: 10 },
  tab: { flex: 1, height: 58, alignItems: 'center', justifyContent: 'center', gap: 2 },
  fab: { width: 64, height: 64, borderRadius: 32, marginTop: -30, alignItems: 'center', justifyContent: 'center', shadowOpacity: 0.6, shadowRadius: 16, shadowOffset: { width: 0, height: 10 }, elevation: 12 },
})
