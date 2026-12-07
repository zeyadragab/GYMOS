import { router } from 'expo-router'
import { useState } from 'react'
import { View } from 'react-native'
import Animated from 'react-native-reanimated'
import Svg, { Circle } from 'react-native-svg'
import { coachChats, useCoachChats } from '@/data/coachChats'
import { strings, useLang, useStrings } from '@/i18n'
import { Icon } from '@/ui/Icon'
import { Header, Press, Reveal, Screen, Txt, useApp } from '@/ui/kit'
import { motion } from '@/ui/motion'
import { Segment } from '@/ui/Segment'
import { useTheme } from '@/ui/theme'

const S = strings({
  ar: {
    title: 'كوتش AI',
    heroTitle: 'اتكلم مع الكوتش الذكي',
    heroSub: 'اسأل عن الأكل، التمرين، المية أو الكلاسات. بيرد في ثواني، ليل نهار.',
    newChat: 'محادثة جديدة',
    chats: 'المحادثات',
    archived: 'الأرشيف',
    msgs: (n: number) => `${n} رسالة`,
    archive: 'أرشف',
    unarchive: 'رجّع من الأرشيف',
    del: 'امسح',
    archivedToast: 'اتنقلت للأرشيف',
    restoredToast: 'رجعت للمحادثات',
    deletedToast: 'المحادثة اتمسحت',
    empty: 'مفيش محادثات لسه',
    emptySub: 'ابدأ محادثة جديدة واسأل أي سؤال.',
    emptyArchived: 'الأرشيف فاضي',
    emptyArchivedSub: 'المحادثات اللي بتأرشفها بتظهر هنا.',
    private: 'المحادثات بتتحفظ على موبايلك بس.',
  },
  en: {
    title: 'Coach AI',
    heroTitle: 'Talk to your AI coach',
    heroSub: 'Ask about food, training, water or classes. Answers in seconds, day or night.',
    newChat: 'New chat',
    chats: 'Chats',
    archived: 'Archived',
    msgs: (n: number) => `${n} messages`,
    archive: 'Archive',
    unarchive: 'Move back to chats',
    del: 'Delete',
    archivedToast: 'Moved to archive',
    restoredToast: 'Moved back to chats',
    deletedToast: 'Chat deleted',
    empty: 'No chats yet',
    emptySub: 'Start a new chat and ask anything.',
    emptyArchived: 'Archive is empty',
    emptyArchivedSub: 'Chats you archive show up here.',
    private: 'Chats are saved on your phone only.',
  },
})

/** Figma "AI coach intro" + "Chat history" (chats / archived). */
export default function CoachChats() {
  const t = useTheme()
  const s = useStrings(S)
  const { lang } = useLang()
  const { toast } = useApp()
  const all = useCoachChats()
  const [tab, setTab] = useState<0 | 1>(0)
  const list = all.filter(c => c.archived === (tab === 1))
  const when = (ms: number) => new Date(ms).toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
  const ink = t.paper

  return (
    <Screen>
      <Header title={s.title} onBack={() => (router.canGoBack() ? router.back() : router.replace('/'))} />

      {/* Intro */}
      <Reveal i={1}>
        <View style={{ backgroundColor: t.paperInk, borderRadius: 28, padding: 22, alignItems: 'center', gap: 10, overflow: 'hidden' }}>
          <Svg width={260} height={260} style={{ position: 'absolute', top: -90, right: -80 }} pointerEvents="none">
            <Circle cx={130} cy={130} r={120} stroke={ink} strokeOpacity={0.08} strokeWidth={2} fill="none" />
            <Circle cx={130} cy={130} r={80} stroke={t.acc} strokeOpacity={0.3} strokeWidth={2} fill="none" />
          </Svg>
          <View style={{ width: 84, height: 84 }}>
            <Animated.View entering={motion.pop()} style={{ width: 84, height: 84, borderRadius: 42, backgroundColor: t.acc, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="sparkle" size={38} color={t.onAcc} />
            </Animated.View>
          </View>
          <Txt weight="display" size={22} color={ink} center>{s.heroTitle}</Txt>
          <Txt size={13.5} color={ink} center style={{ opacity: 0.7, maxWidth: 290 }}>{s.heroSub}</Txt>
          <Press onPress={() => router.push('/coach')} label={s.newChat} haptic="medium" style={{ alignSelf: 'stretch', marginTop: 6, height: 52, borderRadius: 16, backgroundColor: t.acc, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <Icon name="plus" size={18} color={t.onAcc} />
            <Txt weight="bold" size={16} color={t.onAcc}>{s.newChat}</Txt>
          </Press>
        </View>
      </Reveal>

      <Reveal i={2}><Segment fill items={[s.chats, s.archived]} value={tab} onChange={setTab} /></Reveal>

      {list.length === 0 ? (
        <Animated.View key={`e${tab}`} entering={motion.crossIn()} style={{ alignItems: 'center', gap: 6, paddingVertical: 30 }}>
          <Icon name={tab ? 'download' : 'sparkle'} size={34} color={t.fg3} />
          <Txt weight="bold">{tab ? s.emptyArchived : s.empty}</Txt>
          <Txt muted={1} size={13} center>{tab ? s.emptyArchivedSub : s.emptySub}</Txt>
        </Animated.View>
      ) : (
        <View key={`l${tab}`} style={{ gap: 10 }}>
          {list.map((c, i) => (
            <Animated.View key={c.id} entering={motion.reveal(Math.min(i, 8))}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, padding: 6, borderRadius: 20, backgroundColor: t.card, borderWidth: t.look === 'flat' ? 0 : 1, borderColor: t.line }}>
                <Press onPress={() => router.push({ pathname: '/coach', params: { chat: c.id } })} label={c.title} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 6 }}>
                  <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: t.paperInk, alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name="sparkle" size={19} color={t.acc} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Txt weight="bold" numberOfLines={1}>{c.title}</Txt>
                    <Txt muted={1} size={12} num>{when(c.at)} · {s.msgs(c.msgs.length)}</Txt>
                  </View>
                </Press>
                <Press onPress={() => { coachChats.setArchived(c.id, !c.archived); toast(c.archived ? s.restoredToast : s.archivedToast) }} label={c.archived ? s.unarchive : s.archive}
                  style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: t.fill, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name={c.archived ? 'undo' : 'download'} size={16} color={t.fg2} />
                </Press>
                {c.archived && (
                  <Press onPress={() => { coachChats.remove(c.id); toast(s.deletedToast) }} label={s.del}
                    style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: t.bad + '18', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name="x" size={16} color={t.bad} />
                  </Press>
                )}
              </View>
            </Animated.View>
          ))}
        </View>
      )}
      <Txt muted={2} size={11.5} center>{s.private}</Txt>
    </Screen>
  )
}
