import { BlurView } from 'expo-blur'
import * as Haptics from 'expo-haptics'
import { LinearGradient } from 'expo-linear-gradient'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { createContext, useContext, useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react'
import { Platform, Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type TextProps, type TextStyle, type ViewStyle } from 'react-native'
import Animated, { Easing, useAnimatedProps, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated'
import Svg, { Circle, Defs, G, LinearGradient as SvgLinear, Path, RadialGradient, Rect, Stop } from 'react-native-svg'
import { Icon, type IconName } from './Icon'
import { strings, useLang, useStrings } from '@/i18n'
import { motion, timing } from './motion'
import { font, radius, useTheme, type Grad } from './theme'

/* ───────── App context: toast + celebration ───────── */
type Ctx = { toast: (m: string) => void; celebrate: () => void }
export const AppCtx = createContext<Ctx>({ toast: () => {}, celebrate: () => {} })
export const useApp = () => useContext(AppCtx)

export const tap = (kind: 'light' | 'medium' | 'success' = 'light') => {
  if (Platform.OS === 'web') return
  if (kind === 'success') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {})
  else Haptics.impactAsync(kind === 'medium' ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light).catch(() => {})
}

/* ───────── Text ───────── */
type TxtProps = TextProps & { size?: number; weight?: 'regular' | 'medium' | 'semibold' | 'bold' | 'display'; color?: string; muted?: 1 | 2; center?: boolean; num?: boolean }
export function Txt({ size = 15, weight = 'regular', color, muted, center, num, style, ...p }: TxtProps) {
  const t = useTheme()
  const { dir, start } = useLang()
  const c = color ?? (muted === 1 ? t.fg2 : muted === 2 ? t.fg3 : t.fg)
  const s: TextStyle = {
    fontFamily: weight === 'display' ? font.display : font[weight],
    fontSize: size,
    lineHeight: Math.round(size * (weight === 'display' ? 1.3 : 1.6)),
    color: c,
    textAlign: center ? 'center' : start,
    writingDirection: dir,
    fontVariant: num ? ['tabular-nums'] : undefined,
  }
  return <Text {...p} style={[s, style]} />
}

/* ───────── Background: dark room + warm spotlight ───────── */
export function Background() {
  const t = useTheme()
  if (t.look === 'flat') return <View style={[StyleSheet.absoluteFill, { backgroundColor: t.base }]} pointerEvents="none" />
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <View style={[StyleSheet.absoluteFill, { backgroundColor: t.base }]} />
      <Svg width="100%" height="100%" viewBox="0 0 400 860" preserveAspectRatio="xMidYMid slice" style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id="spot" cx="72%" cy="2%" r="75%">
            <Stop offset="0" stopColor={t.spot} stopOpacity={0.85} />
            <Stop offset="0.45" stopColor={t.spot2} stopOpacity={0.32} />
            <Stop offset="1" stopColor={t.spot2} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id="rim" cx="10%" cy="100%" r="70%">
            <Stop offset="0" stopColor={t.rim} stopOpacity={0.5} />
            <Stop offset="1" stopColor={t.rim} stopOpacity={0} />
          </RadialGradient>
          <SvgLinear id="beam" x1="0.75" y1="0" x2="0.35" y2="1">
            <Stop offset="0" stopColor={t.beam} stopOpacity={0.14} />
            <Stop offset="1" stopColor={t.beam} stopOpacity={0} />
          </SvgLinear>
        </Defs>
        <Rect width="400" height="860" fill="url(#spot)" />
        <Path d="M250 -20 L420 -20 L300 620 L90 620 Z" fill="url(#beam)" />
        <Rect width="400" height="860" fill="url(#rim)" />
      </Svg>
    </View>
  )
}

/* ───────── Glass card ───────── */
export function Glass({ children, style, thick, pad = 18, r = radius.lg }: { children: ReactNode; style?: StyleProp<ViewStyle>; thick?: boolean; pad?: number; r?: number }) {
  const t = useTheme()
  if (t.look === 'flat') return <View style={[{ borderRadius: Math.min(r, 22), backgroundColor: t.card, padding: pad }, flatShadow(t), style]}>{children}</View>
  return (
    <View style={[{ borderRadius: r, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth * 2, borderColor: t.rimHi }, shadow(t.shadow), style]}>
      <BlurView intensity={thick ? 80 : 40} tint={t.blurTint} style={StyleSheet.absoluteFill} />
      <View style={[StyleSheet.absoluteFill, { backgroundColor: thick ? t.glassThick : t.glass }]} />
      <LinearGradient colors={[t.sheen, 'transparent']} start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 0.45 }} style={StyleSheet.absoluteFill} />
      <View style={{ padding: pad }}>{children}</View>
    </View>
  )
}

/** Warm gradient card (challenge, subscription). */
export function HotCard({ children, colors, style, pad = 20 }: { children: ReactNode; colors?: Grad; style?: StyleProp<ViewStyle>; pad?: number }) {
  const t = useTheme()
  const g = colors ?? t.grad.action
  if (t.look === 'flat') return <View style={[{ borderRadius: 22, backgroundColor: g[0], padding: pad }, style]}>{children}</View>
  return (
    <View style={[{ borderRadius: radius.lg, overflow: 'hidden' }, shadow(g[g.length - 1], 0.35), style]}>
      <LinearGradient colors={g} start={{ x: 1, y: 0 }} end={{ x: 0, y: 1 }} style={StyleSheet.absoluteFill} />
      <LinearGradient colors={[t.onAccSheen, 'transparent']} start={{ x: 0, y: 0 }} end={{ x: 0.6, y: 0.6 }} style={StyleSheet.absoluteFill} />
      <View style={{ padding: pad }}>{children}</View>
    </View>
  )
}

const shadow = (color: string, opacity = 0.5): ViewStyle => ({
  shadowColor: color, shadowOpacity: opacity, shadowRadius: 24, shadowOffset: { width: 0, height: 14 }, elevation: 6,
})
/** Soft shadow for flat cards: barely there on light, none on dark. */
const flatShadow = (t: { scheme: string; shadow: string }): ViewStyle =>
  t.scheme === 'light' ? { shadowColor: t.shadow, shadowOpacity: 0.05, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 1 } : {}

/* ───────── Pressable with spring ───────── */
export function Press({ children, onPress, style, label, haptic = 'light', disabled }: { children: ReactNode; onPress?: () => void; style?: StyleProp<ViewStyle>; label?: string; haptic?: 'light' | 'medium' | 'success' | false; disabled?: boolean }) {
  const s = useSharedValue(1)
  const a = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }))
  return (
    <Pressable
      style={{ flex: StyleSheet.flatten(style)?.flex, alignSelf: StyleSheet.flatten(style)?.alignSelf }}
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPressIn={() => s.set(withTiming(0.97, timing(100)))}
      onPressOut={() => s.set(withTiming(1, timing(180)))}
      onPress={() => { if (haptic) tap(haptic); onPress?.() }}
    >
      <Animated.View style={[a, style, disabled && { opacity: 0.45 }]}>{children}</Animated.View>
    </Pressable>
  )
}

export function Btn({ title, icon, solid, small, onPress, style, disabled }: { title: string; icon?: IconName; solid?: boolean; small?: boolean; onPress?: () => void; style?: StyleProp<ViewStyle>; disabled?: boolean }) {
  const t = useTheme()
  const h = small ? 38 : 50
  if (t.look === 'flat') {
    const c = solid ? t.onCta : t.fg
    return (
      <Press onPress={onPress} label={title} disabled={disabled} haptic={solid ? 'medium' : 'light'} style={[{ height: small ? 38 : 52, borderRadius: small ? 12 : 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: small ? 14 : 22, backgroundColor: solid ? t.cta : t.card, borderWidth: solid ? 0 : 1, borderColor: t.line }, style]}>
        <Txt weight="bold" size={small ? 13.5 : 15} color={c}>{title}</Txt>
        {icon && <Icon name={icon} size={small ? 16 : 18} color={c} />}
      </Press>
    )
  }
  const color = solid ? t.onAcc : t.fg
  return (
    <Press onPress={onPress} label={title} disabled={disabled} haptic={solid ? 'medium' : 'light'} style={[{ height: h, borderRadius: radius.pill, overflow: 'hidden', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: small ? 14 : 22, backgroundColor: solid ? undefined : t.fill2 }, solid && shadow(t.acc, 0.45), style]}>
      {solid && <LinearGradient colors={t.grad.action} start={{ x: 1, y: 0 }} end={{ x: 0, y: 1 }} style={StyleSheet.absoluteFill} />}
      {solid && <LinearGradient colors={[t.onAccSheen, 'transparent']} start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 0.55 }} style={StyleSheet.absoluteFill} />}
      {icon && <Icon name={icon} size={small ? 16 : 19} color={color} />}
      <Txt weight="bold" size={small ? 13.5 : 15.5} color={color}>{title}</Txt>
    </Press>
  )
}

export function Chip({ children, tone, dot }: { children: ReactNode; tone?: 'good' | 'warn' | 'bad' | 'acc'; dot?: boolean }) {
  const t = useTheme()
  const c = tone === 'good' ? t.good : tone === 'warn' ? t.warn : tone === 'bad' ? t.bad : tone === 'acc' ? t.accInk : t.fg
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', height: 28, paddingHorizontal: 11, borderRadius: radius.pill, backgroundColor: tone ? c + '26' : t.fill }}>
      {dot && <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: c }} />}
      {typeof children === 'string' ? <Txt size={12} weight="semibold" color={c}>{children}</Txt> : children}
    </View>
  )
}

/* ───────── Staggered entrance ───────── */
export function Reveal({ i = 0, children, style }: { i?: number; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <Animated.View entering={motion.reveal(i)} style={style}>
      {children}
    </Animated.View>
  )
}

/* ───────── Count-up number ───────── */
export function useCountUp(target: number, ms = 1100, delay = 250) {
  const [v, setV] = useState(0)
  useEffect(() => {
    let raf = 0
    const start = Date.now() + delay
    const tick = () => {
      const p = Math.min(1, Math.max(0, (Date.now() - start) / ms))
      const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2
      setV(target * e)
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, ms, delay])
  return v
}
export function CountUp({ value, digits = 0, ...p }: Omit<TxtProps, 'children'> & { value: number; digits?: number }) {
  const v = useCountUp(value)
  return <Txt num {...p}>{v.toFixed(digits)}</Txt>
}

/* ───────── Activity rings ───────── */
const ACircle = Animated.createAnimatedComponent(Circle)
function Arc({ r, c, size, stroke, value, color, delay }: { r: number; c: number; size: number; stroke: number; value: number; color: string; delay: number }) {
  const p = useSharedValue(0)
  useEffect(() => {
    p.value = withDelay(delay, withTiming(Math.min(value, 100) / 100, { duration: 1300, easing: Easing.bezier(0.65, 0, 0.35, 1) }))
  }, [value, delay, p])
  const props = useAnimatedProps(() => ({ strokeDashoffset: c * (1 - p.value) }))
  return <ACircle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={`${c} ${c}`} animatedProps={props} />
}
export function Rings({ rings, size = 120, stroke = 12 }: { rings: { value: number; color: readonly [string, string] }[]; size?: number; stroke?: number }) {
  return (
    <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
      <Defs>
        {rings.map((r, i) => (
          <SvgLinear key={i} id={`ring${i}`} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={r.color[0]} />
            <Stop offset="1" stopColor={r.color[1]} />
          </SvgLinear>
        ))}
      </Defs>
      {rings.map((r, i) => {
        const rad = size / 2 - stroke / 2 - i * (stroke + 3)
        const c = 2 * Math.PI * rad
        return (
          <G key={i}>
            <Circle cx={size / 2} cy={size / 2} r={rad} fill="none" stroke={r.color[1]} strokeOpacity={0.18} strokeWidth={stroke} />
            <Arc r={rad} c={c} size={size} stroke={stroke} value={r.value} color={`url(#ring${i})`} delay={300 + i * 140} />
          </G>
        )
      })}
    </Svg>
  )
}

/* ───────── Avatar ───────── */
export function Face({ name, size = 44, ring, uri }: { name: string; size?: number; ring?: boolean; uri?: string | null }) {
  const t = useTheme()
  const initials = name.split(' ').slice(0, 2).map(w => w[0]).join(' ')
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', borderWidth: ring ? 2.5 : 0, borderColor: t.acc }}>
      <LinearGradient colors={t.grad.avatar} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      {uri ? <Animated.Image source={{ uri }} style={StyleSheet.absoluteFill} /> : <Txt weight="bold" size={size * 0.34} color={t.onAcc}>{initials}</Txt>}
    </View>
  )
}

/* ───────── Screen title ───────── */
export function Title({ title, sub, right }: { title: string; sub?: string; right?: ReactNode }) {
  return (
    <Reveal style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingTop: 4 }}>
      <View style={{ flex: 1 }}>
        <Txt weight="display" size={30}>{title}</Txt>
        {sub && <Txt muted={1} size={14}>{sub}</Txt>}
      </View>
      {right}
    </Reveal>
  )
}

/* ───────── Progress track ───────── */
export function Track({ value, height = 8 }: { value: number; height?: number }) {
  const t = useTheme()
  const w = useSharedValue(0)
  useEffect(() => { w.value = withDelay(350, withTiming(value, { duration: 1100, easing: Easing.bezier(0.65, 0, 0.35, 1) })) }, [value, w])
  const a = useAnimatedStyle(() => ({ width: `${w.value}%` }))
  return (
    <View style={{ height, borderRadius: height, backgroundColor: t.fill2, overflow: 'hidden' }}>
      <Animated.View style={[{ height: '100%', borderRadius: height, overflow: 'hidden' }, a]}>
        {t.look === 'flat' ? <View style={[StyleSheet.absoluteFill, { backgroundColor: t.acc }]} /> : <LinearGradient colors={[t.acc2, t.acc]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />}
      </Animated.View>
    </View>
  )
}

/* ───────── Horizontal scroller that starts at the reading edge ───────── */
/** Native RTL is off (direction is set in-app), so in Arabic a horizontal list must be scrolled to its end to start at the right. */
export function HScroll({ children, gap = 10, padV = 0 }: { children: ReactNode; gap?: number; padV?: number }) {
  const { rtl } = useLang()
  const ref = useRef<ComponentRef<typeof ScrollView>>(null)
  return (
    <ScrollView
      ref={ref}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap, paddingHorizontal: 16, paddingVertical: padV }}
      style={{ marginHorizontal: -16 }}
      onContentSizeChange={() => { if (rtl && Platform.OS !== 'web') ref.current?.scrollToEnd({ animated: false }) }}
    >
      {children}
    </ScrollView>
  )
}

/* ───────── Scrollable screen ───────── */
export function Screen({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets()
  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 16, paddingBottom: insets.bottom + 130, gap: 14 }} showsVerticalScrollIndicator={false}>
      {children}
    </ScrollView>
  )
}

/* ───────── Pushed-screen header with back button ───────── */
const S = strings({ ar: { back: 'رجوع' }, en: { back: 'Back' } })

export function Header({ title, sub, onBack }: { title: string; sub?: string; onBack: () => void }) {
  const t = useTheme()
  const s = useStrings(S)
  if (t.look === 'flat')
    // Figma style: outlined round back button, title centred, subtitle under it.
    return (
      <Reveal style={{ gap: 4 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 44 }}>
          <Press onPress={onBack} label={s.back} style={{ width: 40, height: 40, borderRadius: 20, borderWidth: 1.5, borderColor: t.fg, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="back" size={18} color={t.fg} />
          </Press>
          <Txt weight="display" size={22} center numberOfLines={1} style={{ flex: 1, paddingHorizontal: 8 }}>{title}</Txt>
          <View style={{ width: 40 }} />
        </View>
        {sub && <Txt muted={1} size={13} center>{sub}</Txt>}
      </Reveal>
    )
  return (
    <Reveal style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <Press onPress={onBack} label={s.back} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: t.fill2, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="back" size={20} color={t.fg} />
      </Press>
      <View style={{ flex: 1 }}>
        <Txt weight="display" size={26}>{title}</Txt>
        {sub && <Txt muted={1} size={13}>{sub}</Txt>}
      </View>
    </Reveal>
  )
}
