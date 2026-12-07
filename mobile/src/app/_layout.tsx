import { IBMPlexSansArabic_400Regular, IBMPlexSansArabic_500Medium, IBMPlexSansArabic_600SemiBold, IBMPlexSansArabic_700Bold, useFonts } from '@expo-google-fonts/ibm-plex-sans-arabic'
import { ReadexPro_600SemiBold, ReadexPro_700Bold } from '@expo-google-fonts/readex-pro'
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import { useCallback, useEffect, useState } from 'react'
import { View } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context'
import { activity } from '@/data/activityStore'
import { AppCtx, Background } from '@/ui/kit'
import { Confetti, Toast } from '@/ui/overlay'
import { loadLang, useLang } from '@/i18n'
import { useTheme } from '@/ui/theme'

// Layout direction follows the chosen language (see src/i18n). It is applied with the root view's `direction`
// style, so switching Arabic <-> English is instant and needs no restart. Native RTL is left off (app.json).

SplashScreen.preventAutoHideAsync()

export default function RootLayout() {
  const [fonts] = useFonts({ IBMPlexSansArabic_400Regular, IBMPlexSansArabic_500Medium, IBMPlexSansArabic_600SemiBold, IBMPlexSansArabic_700Bold, ReadexPro_600SemiBold, ReadexPro_700Bold })
  const [langReady, setLangReady] = useState(false)
  useEffect(() => { loadLang().finally(() => setLangReady(true)) }, [])
  // Restores the last watch/health summary and quietly refreshes it if the member already connected.
  useEffect(() => { activity.load().catch(() => {}) }, [])
  const loaded = fonts && langReady
  useEffect(() => {
    if (loaded) SplashScreen.hideAsync()
  }, [loaded])
  if (!loaded) return null
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <Shell />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  )
}

function Shell() {
  const t = useTheme()
  const { dir, rtl } = useLang()
  // Pushed screens slide in from the reading direction's end.
  const push = rtl ? 'slide_from_left' : 'slide_from_right'
  const insets = useSafeAreaInsets()
  const [toast, setToast] = useState<{ m: string; k: number } | null>(null)
  const [burst, setBurst] = useState(0)
  const show = useCallback((m: string) => setToast({ m, k: Date.now() }), [])
  const celebrate = useCallback(() => setBurst(b => b + 1), [])
  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(null), 2800)
    return () => clearTimeout(id)
  }, [toast])
  useEffect(() => {
    if (!burst) return
    const id = setTimeout(() => setBurst(0), 2500)
    return () => clearTimeout(id)
  }, [burst])

  const nav = t.scheme === 'dark' ? DarkTheme : DefaultTheme
  return (
    <AppCtx.Provider value={{ toast: show, celebrate }}>
      <ThemeProvider value={{ ...nav, colors: { ...nav.colors, background: 'transparent' } }}>
        <StatusBar style={t.scheme === 'dark' ? 'light' : 'dark'} />
        <View style={{ flex: 1, backgroundColor: t.base, direction: dir }}>
          <Background />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: 'transparent' } }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="login" options={{ animation: 'fade', gestureEnabled: false }} />
            <Stack.Screen name="challenge/[id]" options={{ animation: push }} />
            <Stack.Screen name="classes" options={{ animation: push }} />
            <Stack.Screen name="renew" options={{ animation: push }} />
            <Stack.Screen name="invite" options={{ animation: push }} />
            <Stack.Screen name="assessment" options={{ animation: push }} />
            <Stack.Screen name="water" options={{ animation: push }} />
            <Stack.Screen name="stats" options={{ animation: push }} />
            <Stack.Screen name="notifications" options={{ animation: push }} />
            <Stack.Screen name="coach" options={{ animation: push }} />
            <Stack.Screen name="meals" options={{ animation: push }} />
            <Stack.Screen name="meal-plan" options={{ animation: push }} />
            <Stack.Screen name="meal-add" options={{ animation: 'slide_from_bottom' }} />
            <Stack.Screen name="qr" options={{ presentation: 'transparentModal', animation: 'fade' }} />
            <Stack.Screen name="workouts" options={{ animation: push }} />
            <Stack.Screen name="program/[id]" options={{ animation: push }} />
            <Stack.Screen name="workout-done" options={{ animation: 'fade', gestureEnabled: false }} />
            <Stack.Screen name="settings" options={{ animation: push }} />
            <Stack.Screen name="search" options={{ animation: push }} />
            <Stack.Screen name="nutrition" options={{ animation: push }} />
            <Stack.Screen name="food/[id]" options={{ animation: 'slide_from_bottom' }} />
            <Stack.Screen name="activity" options={{ animation: push }} />
            <Stack.Screen name="activity-live" options={{ animation: 'fade', gestureEnabled: false }} />
            <Stack.Screen name="heart" options={{ animation: push }} />
            <Stack.Screen name="coach-chats" options={{ animation: push }} />
          </Stack>
          {toast && <Toast key={toast.k} msg={toast.m} top={insets.top} />}
          {burst > 0 && <Confetti key={burst} />}
        </View>
      </ThemeProvider>
    </AppCtx.Provider>
  )
}
