import { router } from 'expo-router'
import { useState } from 'react'
import { KeyboardAvoidingView, Platform, ScrollView, TextInput, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { signIn } from '@/data/session'
import { strings, useLang, useStrings } from '@/i18n'
import { Logo } from '@/ui/Logo'
import { Btn, Glass, Reveal, Txt } from '@/ui/kit'
import { font, useTheme } from '@/ui/theme'

const S = strings({
  ar: {
    title: 'أهلاً بيك',
    sub: 'سجّل دخولك برقم موبايلك',
    phone: 'رقم الموبايل',
    phoneHint: '01xxxxxxxxx',
    send: 'ابعتلي الكود',
    code: 'كود التأكيد',
    codeSent: (p: string) => `بعتنا كود من 4 أرقام على ${p}`,
    codeDemo: 'نموذج تجريبي: الكود 1234',
    enter: 'دخول',
    change: 'غيّر الرقم',
    badPhone: 'اكتب رقم موبايل صحيح',
    badCode: 'الكود غلط، جرّب تاني',
  },
  en: {
    title: 'Welcome',
    sub: 'Sign in with your mobile number',
    phone: 'Mobile number',
    phoneHint: '01xxxxxxxxx',
    send: 'Send me the code',
    code: 'Verification code',
    codeSent: (p: string) => `We sent a 4-digit code to ${p}`,
    codeDemo: 'Demo: the code is 1234',
    enter: 'Sign in',
    change: 'Change number',
    badPhone: 'Enter a valid mobile number',
    badCode: 'Wrong code, try again',
  },
})

export default function Login() {
  const st = useStrings(S)
  const t = useTheme()
  const { start } = useLang()
  const insets = useSafeAreaInsets()
  const [phone, setPhone] = useState('')
  const [code, setCode] = useState('')
  const [step, setStep] = useState<'phone' | 'code'>('phone')
  const [err, setErr] = useState('')

  const input = { height: 54, borderRadius: 16, paddingHorizontal: 16, backgroundColor: t.fill, color: t.fg, fontFamily: font.regular, fontSize: 17, textAlign: start } as const
  const digits = (v: string) => v.replace(/\D/g, '')

  const send = () => {
    if (phone.length < 10) return setErr(st.badPhone)
    setErr(''); setStep('code')
  }
  const enter = () => {
    if (!signIn(phone, code)) return setErr(st.badCode)
    router.replace('/')
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24, paddingHorizontal: 20, gap: 24 }}>
        <Reveal i={0} style={{ alignItems: 'center', gap: 14 }}>
          <Logo size={112} />
          <Txt weight="display" size={30} center>{st.title}</Txt>
          <Txt muted={1} size={15} center>{st.sub}</Txt>
        </Reveal>

        <Reveal i={1}>
          <Glass pad={18} style={{ gap: 12 }}>
            {step === 'phone' ? (
              <>
                <Txt weight="bold" size={13} muted={1}>{st.phone}</Txt>
                <TextInput value={phone} onChangeText={v => { setPhone(digits(v)); setErr('') }} placeholder={st.phoneHint} placeholderTextColor={t.fg3} keyboardType="phone-pad" maxLength={15} autoComplete="tel" style={input} accessibilityLabel={st.phone} onSubmitEditing={send} />
              </>
            ) : (
              <>
                <Txt muted={1} size={13.5}>{st.codeSent(phone)}</Txt>
                <TextInput value={code} onChangeText={v => { setCode(digits(v).slice(0, 4)); setErr('') }} placeholder="••••" placeholderTextColor={t.fg3} keyboardType="number-pad" maxLength={4} autoFocus style={{ ...input, letterSpacing: 8 }} accessibilityLabel={st.code} onSubmitEditing={enter} />
                <Txt muted={2} size={12}>{st.codeDemo}</Txt>
              </>
            )}
            {err ? <Txt size={13} color={t.bad}>{err}</Txt> : null}
            <View style={{ gap: 8, marginTop: 4 }}>
              {step === 'phone'
                ? <Btn solid title={st.send} onPress={send} disabled={!phone} />
                : <>
                    <Btn solid title={st.enter} onPress={enter} disabled={code.length < 4} />
                    <Btn title={st.change} onPress={() => { setStep('phone'); setCode(''); setErr('') }} />
                  </>}
            </View>
          </Glass>
        </Reveal>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}
