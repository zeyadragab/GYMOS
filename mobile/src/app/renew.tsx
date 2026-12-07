import { LinearGradient } from 'expo-linear-gradient'
import { router } from 'expo-router'
import { useEffect, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { ME, plans } from '@/data/data'
import { strings, useLang, useStrings, type Loc } from '@/i18n'
import { Icon } from '@/ui/Icon'
import { Btn, Chip, Glass, Header, HotCard, HScroll, Press, Reveal, Screen, Txt, useApp } from '@/ui/kit'
import { motion } from '@/ui/motion'
import { useTheme, type HueName } from '@/ui/theme'

const S = strings({
  ar: {
    renewed: 'اتجدد اشتراكك',
    planPrice: (plan: string, price: string) => `باقة ${plan} · ${price} ج.م`,
    receipt: 'الإيصال اتبعت على واتساب',
    backHome: 'رجوع للرئيسية',
    title: 'اشتراكك',
    currentPlan: 'الباقة الحالية',
    endsOn: (branch: string) => `${branch} · بيخلص 1 يناير`,
    days: ' يوم',
    freeze: 'تجميد',
    freezeSent: 'طلب التجميد اتبعت للريسبشن',
    payments: 'المدفوعات',
    lastPayment: (price: string) => `آخر دفعة: ${price} ج.م · 1 أكتوبر`,
    renewOrUpgrade: 'جدّد أو رقّي',
    perMonth: (price: string) => `${price} ج.م / شهر`,
    howToPay: 'هتدفع إزاي؟',
    paying: 'جاري الدفع…',
    pay: (price: string) => `ادفع ${price} ج.م`,
    demo: 'نموذج تجريبي · مفيش دفع حقيقي',
  },
  en: {
    renewed: 'Membership renewed',
    planPrice: (plan: string, price: string) => `${plan} plan · EGP ${price}`,
    receipt: 'Your receipt was sent on WhatsApp',
    backHome: 'Back to home',
    title: 'Your membership',
    currentPlan: 'Current plan',
    endsOn: (branch: string) => `${branch} · Ends Jan 1`,
    days: ' days',
    freeze: 'Freeze',
    freezeSent: 'Freeze request sent to reception',
    payments: 'Payments',
    lastPayment: (price: string) => `Last payment: EGP ${price} · Oct 1`,
    renewOrUpgrade: 'Renew or upgrade',
    perMonth: (price: string) => `EGP ${price} / month`,
    howToPay: 'How do you want to pay?',
    paying: 'Paying…',
    pay: (price: string) => `Pay EGP ${price}`,
    demo: 'Demo only · No real payment is made',
  },
})

type Pay = 'wallet' | 'instapay' | 'card' | 'fawry' | 'installments'
const PAYS: { id: Pay; title: Loc; sub: Loc; hue: HueName }[] = [
  { id: 'wallet', title: { ar: 'محفظة موبايل', en: 'Mobile wallet' }, sub: { ar: 'فودافون كاش، اتصالات، أورانج', en: 'Vodafone Cash, Etisalat, Orange' }, hue: 'rose' },
  { id: 'instapay', title: { ar: 'InstaPay', en: 'InstaPay' }, sub: { ar: 'تحويل، وبنأكد خلال دقايق', en: 'Bank transfer, confirmed within minutes' }, hue: 'violet' },
  { id: 'card', title: { ar: 'كارت بنكي', en: 'Bank card' }, sub: { ar: 'Visa · Mastercard · Meeza', en: 'Visa · Mastercard · Meeza' }, hue: 'blue' },
  { id: 'fawry', title: { ar: 'فوري', en: 'Fawry' }, sub: { ar: 'كود تدفع بيه من أي فرع', en: 'Get a code and pay at any Fawry outlet' }, hue: 'amber' },
  { id: 'installments', title: { ar: 'تقسيط', en: 'Installments' }, sub: { ar: 'على 3 أو 6 شهور', en: 'Over 3 or 6 months' }, hue: 'emerald' },
]

export default function Renew() {
  const t = useTheme()
  const s = useStrings(S)
  const { tx, num } = useLang()
  const { toast, celebrate } = useApp()
  const [plan, setPlan] = useState('m3')
  const [pay, setPay] = useState<Pay>('wallet')
  const [step, setStep] = useState<'pick' | 'paying' | 'done'>('pick')
  const p = plans.find(x => x.id === plan)!

  useEffect(() => {
    if (step !== 'paying') return
    const id = setTimeout(() => { setStep('done'); celebrate() }, 1100)
    return () => clearTimeout(id)
  }, [step, celebrate])

  if (step === 'done')
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14, padding: 24 }}>
        <Animated.View entering={motion.pop()} style={{ width: 104, height: 104, borderRadius: 52, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
          <LinearGradient colors={t.grad.good} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
          <Icon name="check" size={52} color={t.onAcc} />
        </Animated.View>
        <Reveal i={1}><Txt weight="display" size={30} center>{s.renewed}</Txt></Reveal>
        <Reveal i={2}>
          <Txt muted={1} center num>{s.planPrice(tx(p.name), num(p.price))}</Txt>
          <Txt muted={1} center>{s.receipt}</Txt>
        </Reveal>
        <Reveal i={3}><Btn solid title={s.backHome} onPress={() => router.back()} /></Reveal>
      </View>
    )

  return (
    <Screen>
      <Header title={s.title} onBack={() => router.back()} />

      <Reveal i={1}>
        <HotCard colors={t.grad.royal}>
          <Txt size={12} color={t.onAcc2}>{s.currentPlan}</Txt>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <View>
              <Txt weight="display" size={24} color={t.onAcc}>{tx(ME.plan)}</Txt>
              <Txt size={13} color={t.onAcc2}>{s.endsOn(tx(ME.branch))}</Txt>
            </View>
            <Txt weight="display" size={48} color={t.onAcc} num style={{ lineHeight: 52 }}>28<Txt size={15} weight="semibold" color={t.onAcc}>{s.days}</Txt></Txt>
          </View>
          <View style={{ height: 8, borderRadius: 4, backgroundColor: t.onAccFill, marginTop: 14, overflow: 'hidden' }}>
            <View style={{ width: '69%', height: '100%', borderRadius: 4, backgroundColor: t.onAcc }} />
          </View>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
            {([['snow', s.freeze, () => toast(s.freezeSent)], ['list', s.payments, () => toast(s.lastPayment(num(4800)))]] as const).map(([ic, l, fn]) => (
              <Press key={l} onPress={fn} label={l} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: t.onAccFill, borderRadius: 99, paddingHorizontal: 12, paddingVertical: 6 }}>
                <Icon name={ic} size={14} color={t.onAcc} />
                <Txt size={12} weight="semibold" color={t.onAcc}>{l}</Txt>
              </Press>
            ))}
          </View>
        </HotCard>
      </Reveal>

      <Reveal i={2}><Txt weight="display" size={19}>{s.renewOrUpgrade}</Txt></Reveal>
      <Reveal i={3}>
        <HScroll gap={10} padV={6}>
          {plans.map(x => {
            const on = plan === x.id
            return (
              <Press key={x.id} onPress={() => setPlan(x.id)} label={tx(x.name)} style={{ width: 152, transform: [{ translateY: on ? -3 : 0 }] }}>
                <Glass pad={16} r={24} style={on ? { borderColor: t.acc, borderWidth: 2 } : undefined}>
                  <View style={{ minHeight: 26, marginBottom: 6 }}>{x.tag ? <Chip tone="acc">{tx(x.tag)}</Chip> : null}</View>
                  <Txt weight="semibold">{tx(x.name)}</Txt>
                  <Txt weight="display" size={24} num>{num(x.price)}</Txt>
                  <Txt muted={1} size={12} num>{s.perMonth(num(Math.round(x.price / x.months)))}</Txt>
                  {on && (
                    <Animated.View entering={motion.appear()} style={{ position: 'absolute', top: 0, start: 0, width: 24, height: 24, borderRadius: 12, backgroundColor: t.acc, alignItems: 'center', justifyContent: 'center' }}>
                      <Icon name="check" size={14} color={t.onAcc} />
                    </Animated.View>
                  )}
                </Glass>
              </Press>
            )
          })}
        </HScroll>
      </Reveal>

      <Reveal i={4}><Txt weight="display" size={19}>{s.howToPay}</Txt></Reveal>
      <Reveal i={5}>
        <Glass pad={8}>
          {PAYS.map(x => {
            const on = pay === x.id
            const title = tx(x.title)
            return (
              <Press key={x.id} onPress={() => setPay(x.id)} label={title} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 20, backgroundColor: on ? t.fill : 'transparent' }}>
                <View style={{ width: 40, height: 40, borderRadius: 14, backgroundColor: t.hue[x.hue], alignItems: 'center', justifyContent: 'center' }}>
                  <Txt weight="bold" size={14} color={t.onAcc}>{title[0]}</Txt>
                </View>
                <View style={{ flex: 1 }}>
                  <Txt weight="semibold">{title}</Txt>
                  <Txt muted={1} size={12}>{tx(x.sub)}</Txt>
                </View>
                <View style={{ width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: on ? t.acc : t.fg3, alignItems: 'center', justifyContent: 'center' }}>
                  {on && <Animated.View entering={motion.appear()} style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: t.acc }} />}
                </View>
              </Press>
            )
          })}
        </Glass>
      </Reveal>

      <Reveal i={6}>
        <Btn solid title={step === 'paying' ? s.paying : s.pay(num(p.price))} disabled={step === 'paying'} onPress={() => setStep('paying')} style={{ height: 56 }} />
        <Txt muted={2} size={12} center style={{ marginTop: 8 }}>{s.demo}</Txt>
      </Reveal>
    </Screen>
  )
}
