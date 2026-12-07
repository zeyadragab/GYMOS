import { router } from 'expo-router'
import { useState } from 'react'
import { StyleSheet, TextInput, View } from 'react-native'
import Animated from 'react-native-reanimated'
import Svg, { Path, Rect } from 'react-native-svg'
import { strings, useLang, useStrings, type Loc } from '@/i18n'
import { Btn, Chip, Face, Glass, Header, HotCard, Reveal, Screen, Txt, useApp } from '@/ui/kit'
import { motion } from '@/ui/motion'
import { font, useTheme } from '@/ui/theme'

const S = strings({
  ar: {
    title: 'ادعي صاحبك',
    hero: 'اتمرنوا سوا يوم ببلاش',
    rewardPre: 'لو صاحبك اشترك، تاخد ',
    points: '500 نقطة',
    and: ' و',
    week: 'أسبوع زيادة',
    rewardPost: ' على اشتراكك.',
    friendName: 'اسم صاحبك',
    placeholder: 'مثلًا: محمد علي',
    tooShort: 'اكتب اسم صاحبك (3 حروف على الأقل)',
    noneLeft: 'خلصت دعوات الشهر ده',
    sent: 'الدعوة اتبعتت على واتساب',
    validity: (n: number) => `الدعوة صالحة 7 أيام · فاضل لك ${n} دعوة الشهر ده`,
    send: 'ابعت على واتساب',
    yours: 'دعواتك',
    stSent: 'اتبعتت',
    stCame: 'جه اليوم المجاني',
    stJoined: 'اشترك · +500 نقطة',
  },
  en: {
    title: 'Invite a friend',
    hero: 'Train together, free for a day',
    rewardPre: 'If your friend joins, you get ',
    points: '500 points',
    and: ' and ',
    week: 'an extra week',
    rewardPost: ' on your membership.',
    friendName: "Friend's name",
    placeholder: 'e.g. Mohamed Ali',
    tooShort: "Enter your friend's name (at least 3 letters)",
    noneLeft: "You've used all your invites this month",
    sent: 'Invite sent on WhatsApp',
    validity: (n: number) => `Invites last 7 days · ${n} ${n === 1 ? 'invite' : 'invites'} left this month`,
    send: 'Send on WhatsApp',
    yours: 'Your invites',
    stSent: 'Sent',
    stCame: 'Came for the free day',
    stJoined: 'Joined · +500 pts',
  },
})

type Status = 'sent' | 'came' | 'joined'
/** Seed names are bilingual; names the member types are kept as typed. */
type Inv = { id: number; name: string | Loc; status: Status }
const TONE = { sent: undefined, came: 'warn', joined: 'good' } as const
const LABEL = { sent: 'stSent', came: 'stCame', joined: 'stJoined' } as const
const MONTHLY = 2

export default function Invite() {
  const t = useTheme()
  const s = useStrings(S)
  const { tx, start } = useLang()
  const { toast } = useApp()
  const [list, setList] = useState<Inv[]>([
    { id: 2, name: { ar: 'مروان خالد', en: 'Marwan Khaled' }, status: 'came' },
    { id: 1, name: { ar: 'زياد حمدي', en: 'Ziad Hamdy' }, status: 'joined' },
  ])
  const [name, setName] = useState('')
  const [err, setErr] = useState<'' | 'tooShort' | 'noneLeft'>('')
  const left = MONTHLY - list.filter(i => i.status === 'sent').length
  const nameOf = (n: string | Loc) => (typeof n === 'string' ? n : tx(n))

  const submit = () => {
    const n = name.trim()
    if (n.length < 3) return setErr('tooShort')
    if (left <= 0) return setErr('noneLeft')
    setList(l => [{ id: l.length + 1, name: n, status: 'sent' }, ...l])
    setName('')
    setErr('')
    toast(s.sent)
  }

  return (
    <Screen>
      <Header title={s.title} onBack={() => router.back()} />

      <Reveal i={1}>
        <HotCard>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <View style={{ flex: 1, gap: 4 }}>
              <Txt weight="display" size={22} color={t.onAcc}>{s.hero}</Txt>
              <Txt size={13.5} color={t.onAcc2}>{s.rewardPre}<Txt weight="bold" size={13.5} color={t.onAcc}>{s.points}</Txt>{s.and}<Txt weight="bold" size={13.5} color={t.onAcc}>{s.week}</Txt>{s.rewardPost}</Txt>
            </View>
            <Svg width={88} height={88} viewBox="0 0 92 92">
              <Rect x={14} y={38} width={64} height={44} rx={10} fill={t.onAccFill} stroke={t.onAcc} strokeOpacity={0.6} />
              <Rect x={10} y={28} width={72} height={16} rx={7} fill={t.onAccFill} stroke={t.onAcc} strokeOpacity={0.7} />
              <Path d="M46 28v54" stroke={t.onAcc} strokeWidth={5} />
              <Path d="M46 28c-6-14-24-16-22-4 2 8 22 4 22 4zm0 0c6-14 24-16 22-4-2 8-22 4-22 4z" fill="none" stroke={t.onAcc} strokeWidth={4} strokeLinejoin="round" />
            </Svg>
          </View>
        </HotCard>
      </Reveal>

      <Reveal i={2}>
        <Glass>
          <View style={{ gap: 10 }}>
            <Txt weight="semibold">{s.friendName}</Txt>
            <TextInput
              value={name}
              onChangeText={v => { setName(v); if (err) setErr('') }}
              placeholder={s.placeholder}
              placeholderTextColor={t.fg3}
              onSubmitEditing={submit}
              returnKeyType="send"
              accessibilityLabel={s.friendName}
              style={{ height: 50, borderRadius: 16, paddingHorizontal: 16, backgroundColor: t.fill, borderWidth: StyleSheet.hairlineWidth * 2, borderColor: err ? t.bad : t.line, color: t.fg, fontFamily: font.regular, fontSize: 15, textAlign: start }}
            />
            {err ? <Txt size={13} color={t.bad}>{s[err]}</Txt> : null}
            <Txt muted={1} size={12} num>{s.validity(Math.max(0, left))}</Txt>
            <Btn solid icon="whatsapp" title={s.send} onPress={submit} />
          </View>
        </Glass>
      </Reveal>

      <Reveal i={3}>
        <Glass>
          <Txt weight="display" size={18} style={{ marginBottom: 4 }}>{s.yours}</Txt>
          {list.map((i, k) => (
            <Animated.View key={i.id} entering={motion.rowIn()} layout={motion.rowMove()} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderTopWidth: k ? StyleSheet.hairlineWidth : 0, borderColor: t.line }}>
              <Face name={nameOf(i.name)} size={38} />
              <Txt weight="semibold" style={{ flex: 1 }}>{nameOf(i.name)}</Txt>
              <Chip tone={TONE[i.status]}>{s[LABEL[i.status]]}</Chip>
            </Animated.View>
          ))}
        </Glass>
      </Reveal>
    </Screen>
  )
}
