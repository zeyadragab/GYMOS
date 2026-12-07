import { router, type Href } from 'expo-router'
import { View } from 'react-native'
import Animated from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { strings, useStrings } from '@/i18n'
import { Icon, type IconName } from './Icon'
import { Btn, Press, Reveal, Txt } from './kit'
import { motion } from './motion'
import { useTheme } from './theme'

/**
 * Full-screen error states from the Figma "Not Found" set.
 * notFound = page does not exist (404) · offline = no internet · noAccess = not allowed · locked = needs another membership.
 */
export type ErrorKind = 'notFound' | 'offline' | 'noAccess' | 'locked'

const S = strings({
  ar: {
    back: 'رجوع',
    notFound: 'الصفحة مش موجودة',
    notFoundSub: 'مش لاقيين الصفحة دي. يمكن اتنقلت أو اتشالت.',
    notFoundTag: 'كود الخطأ: 404',
    offline: 'مفيش إنترنت',
    offlineSub: 'شكلك مش متصل. اتأكد من الواي فاي أو الداتا.',
    offlineTag: 'اعمل تحديث أو جرب تاني',
    noAccess: 'مش مسموح',
    noAccessSub: 'معندكش صلاحية تفتح الصفحة دي.',
    noAccessTag: 'كلم الاستقبال في الجيم',
    locked: 'الميزة دي مقفولة',
    lockedSub: 'الميزة دي متاحة في باقات تانية بس. شوف الباقات.',
    lockedTag: 'محتاجة باقة أعلى',
    home: 'رجعني للرئيسية',
    retry: 'جرب تاني',
    plans: 'شوف الباقات',
  },
  en: {
    back: 'Back',
    notFound: 'Page not found',
    notFoundSub: "We can't find this page. It may have moved or been removed.",
    notFoundTag: 'Error code: 404',
    offline: 'No internet',
    offlineSub: "You seem to be offline. Check your Wi-Fi or mobile data.",
    offlineTag: 'Refresh or try again',
    noAccess: 'No access',
    noAccessSub: "You don't have permission to open this page.",
    noAccessTag: 'Ask the gym reception',
    locked: 'This feature is locked',
    lockedSub: 'This feature is only in other memberships. See the plans.',
    lockedTag: 'Needs a higher plan',
    home: 'Take me home',
    retry: 'Try again',
    plans: 'See plans',
  },
})

const ART: Record<ErrorKind, IconName> = { notFound: 'search', offline: 'wifi', noAccess: 'x', locked: 'lock' }

export function ErrorState({ kind, onRetry, embedded, title, sub, tag }: { kind: ErrorKind; onRetry?: () => void; embedded?: boolean; title?: string; sub?: string; tag?: string | null }) {
  const t = useTheme()
  const s = useStrings(S)
  const insets = useSafeAreaInsets()
  const base = { notFound: [s.notFound, s.notFoundSub, s.notFoundTag], offline: [s.offline, s.offlineSub, s.offlineTag], noAccess: [s.noAccess, s.noAccessSub, s.noAccessTag], locked: [s.locked, s.lockedSub, s.lockedTag] }[kind]
  const text = [title ?? base[0], sub ?? base[1], tag === undefined ? base[2] : tag]
  const action: { title: string; go: () => void } =
    kind === 'offline' && onRetry ? { title: s.retry, go: onRetry }
    : kind === 'locked' ? { title: s.plans, go: () => router.push('/renew' as Href) }
    : { title: s.home, go: () => router.replace('/') }

  const body = (
    <View style={{ alignItems: 'center', gap: 10, paddingHorizontal: 12 }}>
      <View style={{ width: 170, height: 170, marginBottom: 10 }}>
      <Animated.View entering={motion.pop()} style={{ width: 170, height: 170, borderRadius: 85, backgroundColor: t.card, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ position: 'absolute', width: 130, height: 130, borderRadius: 65, borderWidth: 1.5, borderColor: t.line }} />
        <Icon name={ART[kind]} size={72} color={t.fg} stroke={1.6} />
        <View style={{ position: 'absolute', bottom: 18, right: 22, width: 36, height: 36, borderRadius: 18, backgroundColor: t.acc, alignItems: 'center', justifyContent: 'center' }}>
          <Txt weight="display" size={18} color={t.onAcc}>!</Txt>
        </View>
      </Animated.View>
      </View>
      <Txt weight="display" size={26} center>{text[0]}</Txt>
      <Txt muted={1} size={14.5} center style={{ maxWidth: 300 }}>{text[1]}</Txt>
      {text[2] && <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, height: 30, paddingHorizontal: 12, borderRadius: 15, backgroundColor: t.bad + '18', marginTop: 4 }}>
        <Icon name="bolt" size={13} color={t.bad} />
        <Txt size={12.5} weight="semibold" color={t.bad}>{text[2]}</Txt>
      </View>}
    </View>
  )

  if (embedded) return body
  return (
    <View style={{ flex: 1, paddingTop: insets.top + 12, paddingBottom: insets.bottom + 20, paddingHorizontal: 20 }}>
      <Press onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} label={s.back} style={{ width: 40, height: 40, borderRadius: 20, borderWidth: 1.5, borderColor: t.fg, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="back" size={18} color={t.fg} />
      </Press>
      <View style={{ flex: 1, justifyContent: 'center' }}>{body}</View>
      <Reveal i={2}>
        <Btn solid title={action.title} onPress={action.go} />
      </Reveal>
    </View>
  )
}
