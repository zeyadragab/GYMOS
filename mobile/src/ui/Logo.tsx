import { Image } from 'expo-image'

/** The app logo (rounded square). */
export function Logo({ size = 36 }: { size?: number }) {
  return (
    <Image
      source={require('../../assets/images/logo.png')}
      accessibilityLabel="Logo"
      style={{ width: size, height: size, borderRadius: size * 0.24 }}
      contentFit="cover"
    />
  )
}
