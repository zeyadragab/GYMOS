import { LinearGradient } from 'expo-linear-gradient'
import { router, type Href } from 'expo-router'
import { useEffect, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { FadeOut, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { health, useHealth, type Note } from '@/data/healthStore'
import { strings, useLang, useStrings } from '@/i18n'
import { Icon } from '@/ui/Icon'
import { Glass, Header, Press, Reveal, Screen, tap, Txt } from '@/ui/kit'
import { dur, ease, motion, timing } from '@/ui/motion'
import { useTheme } from '@/ui/theme'

const S = strings({
  ar: {
    title: 'الإشعارات',
    sub: (n: number) => (n ? `${n} جديد` : 'كله مقروء'),
    today: 'النهارده',
    earlier: 'قبل كده',
    readAll: 'علّم الكل كمقروء',
    empty: 'مفيش إشعارات هنا',
    emptySub: 'هنبلغك أول ما يحصل جديد',
  },
  en: {
    title: 'Notifications',
    sub: (n: number) => (n ? `${n} new` : 'All caught up'),
    today: 'Today',
    earlier: 'Earlier',
    readAll: 'Mark all as read',
    empty: 'Nothing here',
    emptySub: "We'll let you know when something happens",
  },
})

export default function NotificationsScreen() {
  const t = useTheme()
  const s = useStrings(S)
  const h = useHealth()
  const [tab, setTab] = useState<0 | 1>(0)
  const list = h.notes.filter(n => n.today === (tab === 0))
  const unreadIn = (today: boolean) => h.notes.filter(n => n.today === today && !n.read).length

  const open = (n: Note) => {
    health.readNote(n.id)
    if (n.href) router.push(n.href as Href)
  }

  return (
    <Screen>
      <Header title={s.title} sub={s.sub(h.unread)} onBack={() => router.back()} />

      <Reveal i={1} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Tabs items={[[s.today, unreadIn(true)], [s.earlier, unreadIn(false)]]} value={tab} onChange={setTab} />
        {h.unread > 0 && (
          <Animated.View exiting={FadeOut.duration(dur.fast)}>
            <Press onPress={() => { tap('success'); health.readAll() }} label={s.readAll} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: t.fill2, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="check" size={20} color={t.fg} />
            </Press>
          </Animated.View>
        )}
      </Reveal>

      <Animated.View key={tab} entering={motion.crossIn()} style={{ gap: 10 }}>
        {list.length === 0 && (
          <Glass>
            <View style={{ alignItems: 'center', gap: 6, paddingVertical: 24 }}>
              <Icon name="bell" size={34} color={t.fg3} />
              <Txt weight="bold" center>{s.empty}</Txt>
              <Txt muted={1} size={13} center>{s.emptySub}</Txt>
            </View>
          </Glass>
        )}
        {list.map((n, i) => <Row key={n.id} n={n} i={i} onPress={() => open(n)} />)}
      </Animated.View>
    </Screen>
  )
}

function Row({ n, i, onPress }: { n: Note; i: number; onPress: () => void }) {
  const t = useTheme()
  const { tx } = useLang()
  const unread = useSharedValue(n.read ? 0 : 1)
  useEffect(() => { unread.set(withTiming(n.read ? 0 : 1, timing(dur.slow))) }, [n.read, unread])
  const dot = useAnimatedStyle(() => ({ opacity: unread.get(), transform: [{ scale: 0.4 + 0.6 * unread.get() }] }))
  const wash = useAnimatedStyle(() => ({ opacity: unread.get() }))
  return (
    <Animated.View entering={motion.reveal(i)}>
      <Press onPress={onPress} label={tx(n.title)}>
        <Glass pad={14} r={22}>
          <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: t.acc + '14', margin: -14 }, wash]} pointerEvents="none" />
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <View style={{ width: 44, height: 44, borderRadius: 15, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
              <LinearGradient colors={t.grad[n.g]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
              <Icon name={n.icon} size={21} color={t.onAcc} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Txt weight="bold" size={15} style={{ flex: 1 }} numberOfLines={1}>{tx(n.title)}</Txt>
                <Animated.View style={[{ width: 9, height: 9, borderRadius: 5, backgroundColor: t.acc }, dot]} />
              </View>
              <Txt muted={1} size={13}>{tx(n.body)}</Txt>
              <Txt muted={2} size={11.5} style={{ marginTop: 2 }}>{tx(n.when)}</Txt>
            </View>
          </View>
        </Glass>
      </Press>
    </Animated.View>
  )
}

/* Tabs with a sliding pill and an unread count on each. */
function Tabs({ items, value, onChange }: { items: [string, number][]; value: 0 | 1; onChange: (v: 0 | 1) => void }) {
  const t = useTheme()
  const { rtl } = useLang()
  const [w, setW] = useState(0)
  const x = useSharedValue(0)
  const visual = rtl ? 1 - value : value
  useEffect(() => { x.set(withTiming(visual * w, { duration: dur.base, easing: ease })) }, [visual, w, x])
  const pill = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }))
  return (
    <View onLayout={e => setW((e.nativeEvent.layout.width - 8) / 2)} style={{ flex: 1, flexDirection: 'row', padding: 4, height: 48, borderRadius: 999, backgroundColor: t.fill }} accessibilityRole="tablist">
      {w > 0 && (
        <Animated.View style={[{ position: 'absolute', top: 4, bottom: 4, left: 4, width: w, borderRadius: 999, overflow: 'hidden' }, pill]}>
          <LinearGradient colors={t.grad.action} start={{ x: 1, y: 0 }} end={{ x: 0, y: 1 }} style={StyleSheet.absoluteFill} />
        </Animated.View>
      )}
      {items.map(([l, c], i) => {
        const on = i === value
        return (
          <Press key={l} onPress={() => onChange(i as 0 | 1)} label={l} style={{ flex: 1, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center' }}>
            <Txt size={14} weight="bold" color={on ? t.onAcc : t.fg2}>{l}</Txt>
            {c > 0 && (
              <View style={{ minWidth: 20, height: 20, paddingHorizontal: 5, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? t.onAccFill : t.acc }}>
                <Txt size={11} weight="bold" num color={t.onAcc} style={{ lineHeight: 14 }}>{c}</Txt>
              </View>
            )}
          </Press>
        )
      })}
    </View>
  )
}
