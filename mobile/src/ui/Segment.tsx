import { useEffect, useState } from 'react'
import { View } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { useLang } from '@/i18n'
import { Press, tap, Txt } from './kit'
import { timing } from './motion'
import { useTheme } from './theme'

/** Two-option switch with a pill that slides under the chosen option. `fill` stretches it to the row width. */
export function Segment({ items, value, onChange, fill }: { items: [string, string]; value: 0 | 1; onChange: (v: 0 | 1) => void; fill?: boolean }) {
  const t = useTheme()
  const { rtl } = useLang()
  const [w, setW] = useState(0)
  const x = useSharedValue(0)
  const visual = rtl ? 1 - value : value
  useEffect(() => { x.set(withTiming(visual * w, timing())) }, [visual, w, x])
  const pill = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }))
  return (
    <View onLayout={e => setW((e.nativeEvent.layout.width - 8) / 2)} style={{ flexDirection: 'row', padding: 4, borderRadius: 999, backgroundColor: t.fill, alignSelf: fill ? 'stretch' : 'auto' }} accessibilityRole="tablist">
      {w > 0 && <Animated.View style={[{ position: 'absolute', top: 4, bottom: 4, left: 4, width: w, borderRadius: 999, backgroundColor: t.fill2 }, pill]} />}
      {items.map((l, i) => (
        <Press key={l} onPress={() => { if (i !== value) { tap(); onChange(i as 0 | 1) } }} haptic={false} label={l} style={{ flex: fill ? 1 : undefined, paddingHorizontal: 14, height: fill ? 40 : 32, minWidth: 74, alignItems: 'center', justifyContent: 'center' }}>
          <Txt size={13.5} weight="semibold" color={i === value ? t.fg : t.fg3}>{l}</Txt>
        </Press>
      ))}
    </View>
  )
}
