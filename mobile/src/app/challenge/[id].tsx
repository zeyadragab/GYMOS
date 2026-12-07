import * as ImagePicker from 'expo-image-picker'
import { LinearGradient } from 'expo-linear-gradient'
import { router, useLocalSearchParams } from 'expo-router'
import { useEffect, useState } from 'react'
import { StyleSheet, TextInput, View } from 'react-native'
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated'
import { comp, compStatus, leaderboard, ruleMeta, useComp, type RuleKey } from '@/data/store'
import { strings, useLang, useStrings } from '@/i18n'
import { Icon, type IconName } from '@/ui/Icon'
import { Btn, Chip, CountUp, Face, Glass, HotCard, Press, Reveal, Screen, Txt, useApp } from '@/ui/kit'
import { Sheet } from '@/ui/overlay'
import { font, useTheme, type Grad } from '@/ui/theme'

const ruleIcon: Record<RuleKey, IconName> = { visit: 'scan', longStay: 'clock', fastFinish: 'bolt', checklist: 'list', video: 'video' }

const S = strings({
  ar: {
    notFound: 'التحدي مش موجود',
    back: 'رجوع',
    you: 'إنت',
    rankOf: (n: number) => `ترتيبك من ${n}`,
    points: 'نقطة',
    toPass: (pts: number, name: string) => `فاضلك ${pts} نقطة وتعدّي ${name}`,
    joinPitch: 'اشترك وابدأ تجمع نقط من النهارده',
    join: 'اشترك في التحدي',
    joined: (title: string) => `اشتركت في ${title}`,
    howToScore: 'إزاي تجمع نقط',
    videoTask: (pts: number) => `مهمة الفيديو · +${pts} نقطة`,
    videoHint: 'صوّر نفسك والكوتش هيراجع الفيديو خلال 24 ساعة',
    approved: (pts: number) => `اتقبل · +${pts}`,
    rejected: 'اترفض',
    pending: 'قيد المراجعة',
    uploadVideo: 'ارفع فيديو',
    ranking: 'الترتيب',
    uploaded: 'الفيديو اترفع، والكوتش هيراجعه',
    needVideoPerm: 'محتاجين إذن الوصول للفيديوهات',
    pickVideo: 'اختار فيديو',
    videoReady: 'الفيديو جاهز · دوس عشان تغيّره',
    pickChallengeVideo: 'اختار فيديو التحدي',
    videoRules: 'لحد دقيقتين · خلي جسمك كله باين',
    yourResult: 'نتيجتك',
    resultPlaceholder: 'مثلًا: 45 Push-up',
    send: 'ابعت للمراجعة',
    pickFirst: 'اختار فيديو الأول',
    writeResult: 'اكتب نتيجتك (مثلًا: 45 Push-up)',
  },
  en: {
    notFound: 'Challenge not found',
    back: 'Back',
    you: 'You',
    rankOf: (n: number) => `Your rank of ${n}`,
    points: 'points',
    toPass: (pts: number, name: string) => `${pts} ${pts === 1 ? 'point' : 'points'} to pass ${name}`,
    joinPitch: 'Join and start earning points today',
    join: 'Join the challenge',
    joined: (title: string) => `You joined ${title}`,
    howToScore: 'How to earn points',
    videoTask: (pts: number) => `Video task · +${pts} points`,
    videoHint: 'Film yourself and a coach reviews it within 24 hours',
    approved: (pts: number) => `Approved · +${pts}`,
    rejected: 'Rejected',
    pending: 'In review',
    uploadVideo: 'Upload video',
    ranking: 'Leaderboard',
    uploaded: 'Video uploaded. A coach will review it.',
    needVideoPerm: 'We need access to your videos',
    pickVideo: 'Choose a video',
    videoReady: 'Video ready · tap to change it',
    pickChallengeVideo: 'Choose your challenge video',
    videoRules: 'Up to 2 minutes · keep your whole body in frame',
    yourResult: 'Your result',
    resultPlaceholder: 'e.g. 45 push-ups',
    send: 'Send for review',
    pickFirst: 'Choose a video first',
    writeResult: 'Add your result (e.g. 45 push-ups)',
  },
})

export default function ChallengeDetail() {
  const t = useTheme()
  const tr = useStrings(S)
  const { tx } = useLang()
  const { toast, celebrate } = useApp()
  const { id } = useLocalSearchParams<{ id: string }>()
  const s = useComp(x => x)
  const c = s.comps.find(x => x.id === id)
  const [uploading, setUploading] = useState(false)
  if (!c) return <Screen><Txt>{tr.notFound}</Txt></Screen>
  const joined = s.joined.includes(c.id)
  const st = compStatus(c)
  const board = leaderboard(s, c)
  const me = board.find(r => r.id === 'me')
  const above = me && me.rank > 1 ? board[me.rank - 2] : null
  const mySubs = s.subs.filter(x => x.compId === c.id && x.memberId === 'me')
  const g = t.grad[c.hue] ?? t.grad.action

  return (
    <View style={{ flex: 1 }}>
      <Screen>
        <Reveal i={0} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Press onPress={() => router.back()} label={tr.back} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: t.fill2, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="back" size={20} color={t.fg} />
          </Press>
          <View style={{ flex: 1 }}>
            <Txt weight="display" size={24}>{tx(c.title)}</Txt>
            <Txt muted={1} size={13}>{tx(c.prize)}</Txt>
          </View>
        </Reveal>

        {/* Podium */}
        <Reveal i={1}>
          <Glass pad={16}>
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8 }}>
              {[1, 0, 2].map(i => {
                const p = board[i]
                if (!p) return <View key={i} style={{ flex: 1 }} />
                const medal = t.medal[i]
                return (
                  <View key={p.id} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
                    {i === 0 && <Icon name="crown" size={22} color={medal} />}
                    <Face name={tx(p.name)} size={i === 0 ? 58 : 48} ring={p.id === 'me'} />
                    <Txt size={12} weight="semibold" numberOfLines={1}>{p.id === 'me' ? tr.you : tx(p.name)}</Txt>
                    <Txt size={12} muted={1} num>{p.points}</Txt>
                    <Pillar h={[118, 88, 70][i]} color={medal} label={String(i + 1)} delay={300 + i * 150} />
                  </View>
                )
              })}
            </View>
          </Glass>
        </Reveal>

        {/* Me */}
        {joined ? (
          <Reveal i={2}>
            <HotCard colors={g}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
                <Txt weight="display" size={56} color={t.onAcc} num style={{ lineHeight: 62 }}>#{me?.rank}</Txt>
                <View style={{ flex: 1 }}>
                  <Txt size={12} color={t.onAcc2} num>{tr.rankOf(board.length)}</Txt>
                  <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
                    <CountUp value={me?.points ?? 0} weight="display" size={26} color={t.onAcc} />
                    <Txt weight="bold" color={t.onAcc}>{tr.points}</Txt>
                  </View>
                  {above && <Txt size={12} color={t.onAcc2} num>{tr.toPass(above.points - (me?.points ?? 0) + 1, tx(above.name))}</Txt>}
                </View>
              </View>
            </HotCard>
          </Reveal>
        ) : st !== 'ended' ? (
          <Reveal i={2}>
            <Glass>
              <View style={{ gap: 12, alignItems: 'center' }}>
                <Txt weight="semibold" center>{tr.joinPitch}</Txt>
                <Btn solid title={tr.join} icon="trophy" style={{ alignSelf: 'stretch' }} onPress={() => { comp.join(c.id); celebrate(); toast(tr.joined(tx(c.title))) }} />
              </View>
            </Glass>
          </Reveal>
        ) : null}

        {/* Rules */}
        <Reveal i={3}>
          <Glass>
            <Txt weight="display" size={18} style={{ marginBottom: 6 }}>{tr.howToScore}</Txt>
            {(Object.keys(c.rules) as RuleKey[]).map((k, i) => (
              <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderTopWidth: i ? StyleSheet.hairlineWidth : 0, borderColor: t.line }}>
                <View style={{ width: 40, height: 40, borderRadius: 14, backgroundColor: t.fill, alignItems: 'center', justifyContent: 'center' }}><Icon name={ruleIcon[k]} size={18} color={t.fg} /></View>
                <View style={{ flex: 1 }}>
                  <Txt weight="semibold">{tx(ruleMeta[k].label)}</Txt>
                  <Txt muted={1} size={12}>{tx(ruleMeta[k].hint)}</Txt>
                </View>
                <Chip tone="acc">{`+${c.rules[k]}`}</Chip>
              </View>
            ))}
          </Glass>
        </Reveal>

        {/* Video task */}
        {c.videoTask && (
          <Reveal i={4}>
            <Glass>
              <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
                <View style={{ width: 48, height: 48, borderRadius: 16, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
                  <LinearGradient colors={g} style={StyleSheet.absoluteFill} />
                  <Icon name="video" size={22} color={t.onAcc} />
                </View>
                <View style={{ flex: 1 }}>
                  <Txt muted={2} size={12} num>{tr.videoTask(c.rules.video ?? 0)}</Txt>
                  <Txt weight="bold" size={17}>{tx(c.videoTask)}</Txt>
                  <Txt muted={1} size={12}>{tr.videoHint}</Txt>
                </View>
              </View>
              {mySubs.map(x => (
                <View key={x.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10, padding: 12, borderRadius: 16, backgroundColor: t.fill }}>
                  <Icon name="play" size={15} color={t.fg2} />
                  <Txt weight="semibold" size={14} style={{ flex: 1 }}>{x.note}</Txt>
                  <Chip tone={x.status === 'approved' ? 'good' : x.status === 'rejected' ? 'bad' : 'warn'}>{x.status === 'approved' ? tr.approved(x.points) : x.status === 'rejected' ? tr.rejected : tr.pending}</Chip>
                </View>
              ))}
              {joined && st === 'live' && <Btn solid title={tr.uploadVideo} icon="upload" style={{ marginTop: 12 }} onPress={() => setUploading(true)} />}
            </Glass>
          </Reveal>
        )}

        {/* Leaderboard */}
        <Reveal i={5}>
          <Glass>
            <Txt weight="display" size={18} style={{ marginBottom: 4 }}>{tr.ranking}</Txt>
            {board.slice(3, 12).map(r => (
              <View key={r.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, paddingHorizontal: 8, borderRadius: 16, backgroundColor: r.id === 'me' ? t.fill2 : 'transparent' }}>
                <Txt weight="display" size={15} muted={1} num style={{ width: 26, textAlign: 'center' }}>{r.rank}</Txt>
                <Face name={tx(r.name)} size={36} ring={r.id === 'me'} />
                <Txt weight="semibold" style={{ flex: 1 }} numberOfLines={1}>{r.id === 'me' ? tr.you : tx(r.name)}</Txt>
                <Txt weight="bold" num>{r.points}</Txt>
              </View>
            ))}
          </Glass>
        </Reveal>
      </Screen>

      <Sheet open={uploading} onClose={() => setUploading(false)}>
        <VideoUpload task={c.videoTask ? tx(c.videoTask) : ''} colors={g} onSubmit={(note, uri) => { comp.submitVideo(c.id, note, uri); setUploading(false); toast(tr.uploaded) }} />
      </Sheet>
    </View>
  )
}

function Pillar({ h, color, label, delay }: { h: number; color: string; label: string; delay: number }) {
  const t = useTheme()
  const v = useSharedValue(0)
  useEffect(() => { v.value = withDelay(delay, withTiming(1, { duration: 900, easing: Easing.bezier(0.65, 0, 0.35, 1) })) }, [delay, v])
  const a = useAnimatedStyle(() => ({ height: h * v.value }))
  return (
    <Animated.View style={[{ alignSelf: 'stretch', borderTopLeftRadius: 20, borderTopRightRadius: 20, overflow: 'hidden', alignItems: 'center' }, a]}>
      <LinearGradient colors={[color, color + '33']} style={StyleSheet.absoluteFill} />
      <Txt weight="display" size={24} color={t.paperInk} style={{ marginTop: 6 }}>{label}</Txt>
    </Animated.View>
  )
}

function VideoUpload({ task, colors, onSubmit }: { task: string; colors: Grad; onSubmit: (note: string, uri?: string) => void }) {
  const t = useTheme()
  const tr = useStrings(S)
  const { start } = useLang()
  const [uri, setUri] = useState<string | null>(null)
  const [note, setNote] = useState('')
  const [err, setErr] = useState('')
  const pick = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (!perm.granted) return setErr(tr.needVideoPerm)
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['videos'], quality: 1 })
    if (!r.canceled) { setUri(r.assets[0].uri); setErr('') }
  }
  return (
    <View style={{ gap: 12 }}>
      <Txt weight="display" size={20}>{task}</Txt>
      <Press onPress={pick} label={tr.pickVideo}>
        <View style={{ height: 180, borderRadius: 24, borderWidth: 2, borderStyle: 'dashed', borderColor: t.line, backgroundColor: t.fill, alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          <View style={{ width: 60, height: 60, borderRadius: 30, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
            <LinearGradient colors={colors} style={StyleSheet.absoluteFill} />
            <Icon name={uri ? 'check' : 'camera'} size={28} color={t.onAcc} />
          </View>
          <Txt weight="semibold">{uri ? tr.videoReady : tr.pickChallengeVideo}</Txt>
          <Txt muted={1} size={12}>{tr.videoRules}</Txt>
        </View>
      </Press>
      <Txt weight="semibold">{tr.yourResult}</Txt>
      <TextInput value={note} onChangeText={setNote} placeholder={tr.resultPlaceholder} placeholderTextColor={t.fg3} style={{ height: 50, borderRadius: 16, paddingHorizontal: 16, backgroundColor: t.fill, color: t.fg, fontFamily: font.regular, fontSize: 15, textAlign: start }} accessibilityLabel={tr.yourResult} />
      {!!err && <Txt color={t.bad} size={13}>{err}</Txt>}
      <Btn solid title={tr.send} icon="upload" onPress={() => {
        if (!uri) return setErr(tr.pickFirst)
        if (!note.trim()) return setErr(tr.writeResult)
        onSubmit(note.trim(), uri)
      }} />
    </View>
  )
}
