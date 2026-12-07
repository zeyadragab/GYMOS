import { Image } from 'expo-image'
import { View } from 'react-native'
import { usePrefs } from '@/data/prefs'
import { Icon, type IconName } from './Icon'
import { Face } from './kit'
import { useTheme } from './theme'

/** Built-in avatars: an icon on a tint. Colours come from the theme, so they follow the gym's brand. */
export const PRESETS: { id: string; icon: IconName; tone: 'acc' | 'ink' | 'good' | 'warn' | 'fill' | 'bad' }[] = [
  { id: 'p1', icon: 'dumbbell', tone: 'acc' },
  { id: 'p2', icon: 'flame', tone: 'ink' },
  { id: 'p3', icon: 'bolt', tone: 'good' },
  { id: 'p4', icon: 'heart', tone: 'bad' },
  { id: 'p5', icon: 'star', tone: 'warn' },
  { id: 'p6', icon: 'crown', tone: 'fill' },
]

export function PresetFace({ id, size = 44 }: { id: string; size?: number }) {
  const t = useTheme()
  const p = PRESETS.find(x => x.id === id) ?? PRESETS[0]
  const bg = { acc: t.acc, ink: t.paperInk, good: t.good, warn: t.warn, fill: t.fill2, bad: t.bad }[p.tone]
  const fg = { acc: t.onAcc, ink: t.acc, good: t.paper, warn: t.paperInk, fill: t.fg, bad: t.paper }[p.tone]
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={p.icon} size={size * 0.46} color={fg} />
    </View>
  )
}

/** The member's avatar: their photo, a built-in avatar, or initials. */
export function Avatar({ name, size = 44, ring }: { name: string; size?: number; ring?: boolean }) {
  const t = useTheme()
  const { avatar } = usePrefs()
  if (!avatar) return <Face name={name} size={size} ring={ring} />
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, borderWidth: ring ? 2.5 : 0, borderColor: t.acc, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      {avatar.startsWith('preset:')
        ? <PresetFace id={avatar.slice(7)} size={size - (ring ? 5 : 0)} />
        : <Image source={{ uri: avatar }} style={{ width: size, height: size }} contentFit="cover" accessibilityIgnoresInvertColors />}
    </View>
  )
}
