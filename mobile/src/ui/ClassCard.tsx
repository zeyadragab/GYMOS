import { useState } from 'react'
import { View } from 'react-native'
import { CLASS_PHOTO } from '@/data/images'
import { classKinds, type ClassItem } from '@/data/data'
import { strings, useLang, useStrings } from '@/i18n'
import { Btn, Chip, Glass, Txt, useApp } from './kit'
import { Photo } from './Photo'
import { useTheme } from './theme'

const S = strings({
  ar: {
    coachAt: (coach: string, studio: string) => `كابتن ${coach} · ${studio}`,
    full: 'كامل',
    spotsLeft: (n: number) => `${n} مكان فاضي`,
    bookedCancel: 'محجوز · إلغاء',
    onWaitlist: 'في قائمة الانتظار',
    joinWaitlist: 'قائمة انتظار',
    addedToWaitlist: 'اتضفت لقائمة الانتظار',
    book: 'احجز',
    booked: (name: string, time: string) => `اتحجزلك ${name} الساعة ${time}`,
  },
  en: {
    coachAt: (coach: string, studio: string) => `Coach ${coach} · ${studio}`,
    full: 'Full',
    spotsLeft: (n: number) => `${n} ${n === 1 ? 'spot' : 'spots'} left`,
    bookedCancel: 'Booked · Cancel',
    onWaitlist: 'On the waitlist',
    joinWaitlist: 'Join waitlist',
    addedToWaitlist: 'You are on the waitlist',
    book: 'Book',
    booked: (name: string, time: string) => `${name} at ${time} is booked`,
  },
})

export function ClassCard({ c, wide }: { c: ClassItem; wide?: boolean }) {
  const t = useTheme()
  const s = useStrings(S)
  const { tx } = useLang()
  const { toast, celebrate } = useApp()
  const [state, setState] = useState<'none' | 'booked' | 'wait'>('none')
  const full = c.booked >= c.capacity
  const taken = c.booked + (state === 'booked' ? 1 : 0)
  return (
    <Glass r={26} style={{ width: wide ? '100%' : 232 }}>
      {t.look !== 'flat' && <View style={{ position: 'absolute', top: -50, left: -40, width: 140, height: 140, borderRadius: 70, backgroundColor: t.hue[c.hue], opacity: 0.22 }} />}
      <View style={{ gap: 10 }}>
        <Photo id={CLASS_PHOTO[c.id]} w={500} h={260} label={c.name} style={{ height: 96, borderRadius: 18 }} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Txt weight="display" size={24} num>{c.time}</Txt>
            <Txt weight="bold" size={17}>{c.name}</Txt>
            <Txt muted={1} size={12}>{s.coachAt(tx(c.coach), tx(c.studio))}</Txt>
          </View>
          <View style={{ flexShrink: 0 }}><Chip>{tx(classKinds[c.kind])}</Chip></View>
        </View>
        <View style={{ flexDirection: 'row', gap: 3, alignItems: 'center' }}>
          {Array.from({ length: Math.min(c.capacity, 20) }, (_, i) => (
            <View key={i} style={{ flex: 1, height: 8, borderRadius: 4, backgroundColor: i < taken ? t.hue[c.hue] : t.fill2 }} />
          ))}
        </View>
        <Txt muted={1} size={12} num>{full && state !== 'booked' ? s.full : s.spotsLeft(c.capacity - taken)}</Txt>
        {state === 'booked' ? (
          <Btn small title={s.bookedCancel} icon="check" onPress={() => setState('none')} />
        ) : state === 'wait' ? (
          <Btn small title={s.onWaitlist} disabled />
        ) : full ? (
          <Btn small title={s.joinWaitlist} onPress={() => { setState('wait'); toast(s.addedToWaitlist) }} />
        ) : (
          <Btn small solid title={s.book} onPress={() => { setState('booked'); celebrate(); toast(s.booked(c.name, c.time)) }} />
        )}
      </View>
    </Glass>
  )
}
