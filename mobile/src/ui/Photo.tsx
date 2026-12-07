import { Image } from 'expo-image'
import { useState, type ReactNode } from 'react'
import { View, type StyleProp, type ViewStyle } from 'react-native'
import { photo } from '@/data/images'
import { useTheme } from './theme'

/** A photo that fills its box. Shows `fallback` (e.g. an icon) on a soft colour until it loads, or if it never does. */
export function Photo({ id, w = 600, h = 400, style, fallback, label }: { id?: string; w?: number; h?: number; style?: StyleProp<ViewStyle>; fallback?: ReactNode; label?: string }) {
  const t = useTheme()
  const [failed, setFailed] = useState(false)
  return (
    <View style={[{ overflow: 'hidden', backgroundColor: t.fill2, alignItems: 'center', justifyContent: 'center' }, style]}>
      {fallback}
      {id && !failed ? (
        <Image
          source={{ uri: photo(id, w, h) }}
          accessibilityLabel={label}
          contentFit="cover"
          cachePolicy="disk"
          onError={() => setFailed(true)}
          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
        />
      ) : null}
    </View>
  )
}
