import { LinearGradient } from 'expo-linear-gradient'
import { router } from 'expo-router'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { classes, classKinds, type ClassKind } from '@/data/data'
import { strings, useLang, useStrings, type Loc } from '@/i18n'
import { ClassCard } from '@/ui/ClassCard'
import { Icon } from '@/ui/Icon'
import { Glass, Header, HScroll, Press, Reveal, Screen, Txt } from '@/ui/kit'
import { useTheme } from '@/ui/theme'

const S = strings({
  ar: {
    title: 'الكلاسات',
    sub: 'احجز مكانك، والإلغاء متاح لحد ساعتين قبل الكلاس',
    all: 'الكل',
    none: (kind: string) => `مفيش كلاسات ${kind} اليوم ده`,
    tryOther: 'جرّب يوم تاني أو نوع تاني',
  },
  en: {
    title: 'Classes',
    sub: 'Book your spot. You can cancel up to 2 hours before class.',
    all: 'All',
    none: (kind: string) => (kind ? `No ${kind.toLowerCase()} classes this day` : 'No classes this day'),
    tryOther: 'Try another day or class type',
  },
})

/** Day chips: short label for the chip, full name for screen readers. Today is Friday, Dec 4. */
const DAYS: { short: Loc; full: Loc }[] = [
  { short: { ar: 'النهارده', en: 'Today' }, full: { ar: 'النهارده', en: 'Today' } },
  { short: { ar: 'بكرة', en: 'Tmrw' }, full: { ar: 'بكرة', en: 'Tomorrow' } },
  { short: { ar: 'الأحد', en: 'Sun' }, full: { ar: 'الأحد', en: 'Sunday' } },
  { short: { ar: 'الاتنين', en: 'Mon' }, full: { ar: 'الاتنين', en: 'Monday' } },
  { short: { ar: 'التلات', en: 'Tue' }, full: { ar: 'التلات', en: 'Tuesday' } },
  { short: { ar: 'الأربع', en: 'Wed' }, full: { ar: 'الأربع', en: 'Wednesday' } },
  { short: { ar: 'الخميس', en: 'Thu' }, full: { ar: 'الخميس', en: 'Thursday' } },
]
const DATES = [4, 5, 6, 7, 8, 9, 10]
const KINDS: ('all' | ClassKind)[] = ['all', 'cardio', 'strength', 'flex']

export default function Classes() {
  const t = useTheme()
  const s = useStrings(S)
  const { tx } = useLang()
  const [day, setDay] = useState(0)
  const [kind, setKind] = useState<'all' | ClassKind>('all')
  const list = classes.filter(c => c.day === day && (kind === 'all' || c.kind === kind))
  const kindLabel = (k: 'all' | ClassKind) => (k === 'all' ? s.all : tx(classKinds[k]))

  return (
    <Screen>
      <Header title={s.title} sub={s.sub} onBack={() => router.back()} />

      <Reveal i={1}>
        <HScroll gap={8}>
          {DAYS.map((d, i) => {
            const on = day === i
            return (
              <Press key={i} onPress={() => setDay(i)} label={tx(d.full)} style={{ width: 64, paddingVertical: 10, borderRadius: 22, overflow: 'hidden', alignItems: 'center', gap: 2, backgroundColor: on ? undefined : t.fill }}>
                {on && <LinearGradient colors={t.grad.ember} start={{ x: 1, y: 0 }} end={{ x: 0, y: 1 }} style={StyleSheet.absoluteFill} />}
                <Txt size={11} numberOfLines={1} color={on ? t.onAcc : t.fg2}>{tx(d.short)}</Txt>
                <Txt weight="display" size={21} num color={on ? t.onAcc : t.fg}>{DATES[i]}</Txt>
              </Press>
            )
          })}
        </HScroll>
      </Reveal>

      <Reveal i={2} style={{ flexDirection: 'row', gap: 8 }}>
        {KINDS.map(k => (
          <Press key={k} onPress={() => setKind(k)} label={kindLabel(k)} style={{ height: 36, paddingHorizontal: 16, borderRadius: 99, justifyContent: 'center', backgroundColor: kind === k ? t.acc : t.fill }}>
            <Txt weight="semibold" size={13.5} color={kind === k ? t.onAcc : t.fg2}>{kindLabel(k)}</Txt>
          </Press>
        ))}
      </Reveal>

      {list.length === 0 ? (
        <Reveal i={3}>
          <Glass>
            <View style={{ alignItems: 'center', gap: 6, paddingVertical: 22 }}>
              <Icon name="calendar" size={32} color={t.fg3} />
              <Txt weight="semibold">{s.none(kind === 'all' ? '' : kindLabel(kind))}</Txt>
              <Txt muted={1} size={13}>{s.tryOther}</Txt>
            </View>
          </Glass>
        </Reveal>
      ) : (
        list.map((c, i) => (
          <Reveal key={`${day}-${c.id}`} i={3 + i}>
            <ClassCard c={c} wide />
          </Reveal>
        ))
      )}
    </Screen>
  )
}
