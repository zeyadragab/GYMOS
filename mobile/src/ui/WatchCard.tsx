import { Linking, Platform, View } from 'react-native'
import { activity, useActivity } from '@/data/activityStore'
import { strings, useStrings } from '@/i18n'
import { Icon } from '@/ui/Icon'
import { Btn, Chip, Glass, Txt } from '@/ui/kit'
import { useTheme } from '@/ui/theme'

const S = strings({
  ar: {
    title: 'نشاط ساعتك',
    hintIos: 'اربط تطبيق الصحة وهنقرا خطواتك وسعراتك ونبضك وتمارينك، سواء من أبل ووتش أو أي ساعة.',
    hintAndroid: 'اربط Health Connect وهنقرا خطواتك وسعراتك ونبضك وتمارينك من أي ساعة.',
    connect: 'اربط دلوقتي',
    denied: 'الإذن مقفول. فعّله من إعدادات الصحة وارجع.',
    openSettings: 'افتح الإعدادات',
    needsUpdate: 'محتاج تثبّت أو تحدّث Health Connect.',
    unsupported: 'الموبايل ده مفيهوش تطبيق صحة نقدر نقرا منه.',
    steps: 'خطوة',
    kcal: 'سعرة نشطة',
    bpm: 'نبض متوسط',
    points: 'نقاط الأسبوع',
    refresh: 'حدّث',
    never: 'لسه متحدّثش',
    private: 'البيانات دي بتفضل على موبايلك. بنحسب منها نقاطك بس.',
  },
  en: {
    title: 'Watch activity',
    hintIos: 'Connect Apple Health and we will read your steps, calories, heart rate and workouts, from Apple Watch or any watch.',
    hintAndroid: 'Connect Health Connect and we will read your steps, calories, heart rate and workouts from any watch.',
    connect: 'Connect now',
    denied: 'Permission is off. Turn it on in the health settings, then come back.',
    openSettings: 'Open settings',
    needsUpdate: 'Install or update Health Connect first.',
    unsupported: 'This phone has no health app we can read from.',
    steps: 'steps',
    kcal: 'active kcal',
    bpm: 'avg bpm',
    points: 'Points this week',
    refresh: 'Refresh',
    never: 'Not synced yet',
    private: 'This data stays on your phone. We only use it to work out your points.',
  },
})

/** Connect Apple Health / Health Connect and show today's numbers. Renders nothing on web. */
export function WatchCard() {
  const t = useTheme()
  const tr = useStrings(S)
  const a = useActivity()
  if (!a.available) return null

  const openSettings = () => (Platform.OS === 'ios' ? Linking.openURL('x-apple-health://') : Linking.openSettings()).catch(() => {})

  return (
    <Glass>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Icon name="heart" size={20} color={t.hue.orange} />
          <Txt weight="display" size={18}>{tr.title}</Txt>
        </View>
        {a.status === 'connected' && <Chip tone="good" dot>{`${a.weekPoints}`}</Chip>}
      </View>

      {a.status === 'connected' ? (
        <>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {[
              { k: 'steps', v: a.today?.steps ?? 0, l: tr.steps },
              { k: 'kcal', v: a.today?.activeKcal ?? 0, l: tr.kcal },
              { k: 'bpm', v: a.today?.avgHr ?? 0, l: tr.bpm },
            ].map(x => (
              <View key={x.k} style={{ flex: 1, padding: 12, borderRadius: 18, backgroundColor: t.fill, gap: 2 }}>
                <Txt weight="display" size={20} num>{x.v ? x.v.toLocaleString('en') : '—'}</Txt>
                <Txt muted={1} size={11}>{x.l}</Txt>
              </View>
            ))}
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
            <Txt muted={2} size={12}>{`${tr.points}: ${a.weekPoints}`}</Txt>
            <Btn small title={tr.refresh} icon="bolt" onPress={() => activity.sync()} disabled={a.syncing} />
          </View>
        </>
      ) : a.status === 'denied' ? (
        <>
          <Txt muted={1} size={13}>{tr.denied}</Txt>
          <Btn small title={tr.openSettings} onPress={openSettings} style={{ marginTop: 10, alignSelf: 'flex-start' }} />
        </>
      ) : a.status === 'needs-update' ? (
        <Txt muted={1} size={13}>{tr.needsUpdate}</Txt>
      ) : a.status === 'unsupported' ? (
        <Txt muted={1} size={13}>{tr.unsupported}</Txt>
      ) : (
        <>
          <Txt muted={1} size={13}>{Platform.OS === 'ios' ? tr.hintIos : tr.hintAndroid}</Txt>
          <Btn solid title={tr.connect} icon="heart" onPress={() => activity.connect()} style={{ marginTop: 12 }} />
        </>
      )}
      <Txt muted={2} size={11} style={{ marginTop: 10 }}>{tr.private}</Txt>
    </Glass>
  )
}
