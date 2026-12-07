import Constants from 'expo-constants'
import { router, type Href } from 'expo-router'
import { Pressable, Switch, View } from 'react-native'
import { setPrefs, usePrefs, type Appearance } from '@/data/prefs'
import { available, LANGS, setLang, strings, useLang, useStrings } from '@/i18n'
import { Icon, type IconName } from '@/ui/Icon'
import { Glass, Header, Press, Reveal, Screen, Txt, useApp } from '@/ui/kit'
import { gym, useTheme } from '@/ui/theme'

const S = strings({
  ar: {
    title: 'الإعدادات',
    sub: 'تحكم في التطبيق على مزاجك',
    general: 'عام',
    notify: 'إشعارات التطبيق',
    notifySub: 'عروض، حصص جديدة، وأخبار الجيم',
    reminders: 'تذكير التمرين',
    remindersSub: 'نفكرك لو فوّت يوم تمرين',
    sounds: 'أصوات واهتزاز',
    soundsSub: 'في مؤقت الراحة والإنجازات',
    look: 'المظهر',
    system: 'تلقائي',
    light: 'فاتح',
    dark: 'غامق',
    language: 'اللغة',
    help: 'المساعدة',
    coach: 'كلم الكوتش',
    coachSub: 'اسأل عن تمرينك أو أكلك',
    notifications: 'كل الإشعارات',
    notificationsSub: 'شوف اللي فاتك',
    plans: 'الاشتراك والباقات',
    plansSub: 'جدد أو غيّر باقتك',
    about: 'عن التطبيق',
    version: (v: string) => `الإصدار ${v}`,
    privacy: 'بياناتك بتتحفظ على موبايلك وعلى سيرفر الجيم بس، ومش بنبيعها لحد.',
    saved: 'اتحفظ',
  },
  en: {
    title: 'Settings',
    sub: 'Make the app work your way',
    general: 'General',
    notify: 'App notifications',
    notifySub: 'Offers, new classes and gym news',
    reminders: 'Workout reminders',
    remindersSub: 'We nudge you if you miss a training day',
    sounds: 'Sounds and haptics',
    soundsSub: 'Rest timer and achievements',
    look: 'Appearance',
    system: 'System',
    light: 'Light',
    dark: 'Dark',
    language: 'Language',
    help: 'Help',
    coach: 'Talk to the coach',
    coachSub: 'Ask about training or food',
    notifications: 'All notifications',
    notificationsSub: 'See what you missed',
    plans: 'Membership and plans',
    plansSub: 'Renew or change your plan',
    about: 'About',
    version: (v: string) => `Version ${v}`,
    privacy: 'Your data stays on your phone and the gym server only. We never sell it.',
    saved: 'Saved',
  },
})

/** Figma "Account Settings": grouped white cards with switches and links. Only settings that really work. */
export default function SettingsScreen() {
  const t = useTheme()
  const s = useStrings(S)
  const { lang } = useLang()
  const { toast } = useApp()
  const p = usePrefs()
  const langs = LANGS.filter(l => available.includes(l.id))

  const flip = (k: 'notify' | 'reminders' | 'sounds') => (v: boolean) => {
    setPrefs({ [k]: v })
    toast(s.saved)
  }

  const looks: [Appearance, string, IconName][] = [['system', s.system, 'phone'], ['light', s.light, 'sun'], ['dark', s.dark, 'moon']]

  return (
    <Screen>
      <Header title={s.title} sub={s.sub} onBack={() => (router.canGoBack() ? router.back() : router.replace('/profile'))} />

      <Section i={1} title={s.general}>
        <SwitchRow icon="bell" title={s.notify} sub={s.notifySub} on={p.notify} onChange={flip('notify')} />
        <SwitchRow icon="timer" title={s.reminders} sub={s.remindersSub} on={p.reminders} onChange={flip('reminders')} top />
        <SwitchRow icon="bolt" title={s.sounds} sub={s.soundsSub} on={p.sounds} onChange={flip('sounds')} top />
      </Section>

      <Section i={2} title={s.look}>
        <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: 8, padding: 6 }}>
          {looks.map(([id, label, ic]) => {
            const on = p.appearance === id
            return (
              <Pressable key={id} onPress={() => setPrefs({ appearance: id })} accessibilityRole="radio" accessibilityState={{ selected: on, checked: on }} accessibilityLabel={label}
                style={{ flex: 1, height: 74, borderRadius: 16, alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: on ? t.acc : t.fill }}>
                <Icon name={ic} size={20} color={on ? t.onAcc : t.fg2} />
                <Txt weight="semibold" size={13.5} color={on ? t.onAcc : t.fg2}>{label}</Txt>
              </Pressable>
            )
          })}
        </View>
      </Section>

      {langs.length > 1 && (
        <Section i={3} title={s.language}>
          <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: 8, padding: 6 }}>
            {langs.map(l => {
              const on = lang === l.id
              return (
                <Pressable key={l.id} onPress={() => setLang(l.id)} accessibilityRole="radio" accessibilityState={{ selected: on, checked: on }} accessibilityLabel={l.name}
                  style={{ flex: 1, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? t.acc : t.fill }}>
                  <Txt weight="semibold" size={14} color={on ? t.onAcc : t.fg2} style={{ writingDirection: l.dir, textAlign: 'center' }}>{l.name}</Txt>
                </Pressable>
              )
            })}
          </View>
        </Section>
      )}

      <Section i={4} title={s.help}>
        <LinkRow icon="sparkle" title={s.coach} sub={s.coachSub} href="/coach" />
        <LinkRow icon="bell" title={s.notifications} sub={s.notificationsSub} href="/notifications" top />
        <LinkRow icon="card" title={s.plans} sub={s.plansSub} href="/renew" top />
      </Section>

      <Section i={5} title={s.about}>
        <View style={{ padding: 12, gap: 6 }}>
          <Txt weight="bold">{gym.name}</Txt>
          <Txt muted={1} size={13} num>{s.version(Constants.expoConfig?.version ?? '1.0.0')}</Txt>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
            <Icon name="lock" size={16} color={t.fg2} />
            <Txt muted={1} size={13} style={{ flex: 1 }}>{s.privacy}</Txt>
          </View>
        </View>
      </Section>
    </Screen>
  )
}

function Section({ i, title, children }: { i: number; title: string; children: React.ReactNode }) {
  return (
    <Reveal i={i} style={{ gap: 8 }}>
      <Txt weight="bold" size={14} muted={1} style={{ paddingHorizontal: 4 }}>{title}</Txt>
      <Glass pad={4}>{children}</Glass>
    </Reveal>
  )
}

function RowIcon({ name }: { name: IconName }) {
  const t = useTheme()
  return (
    <View style={{ width: 40, height: 40, borderRadius: 14, backgroundColor: t.fill, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={name} size={19} color={t.fg} />
    </View>
  )
}

function SwitchRow({ icon, title, sub, on, onChange, top }: { icon: IconName; title: string; sub: string; on: boolean; onChange: (v: boolean) => void; top?: boolean }) {
  const t = useTheme()
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderTopWidth: top ? 1 : 0, borderColor: t.line }}>
      <RowIcon name={icon} />
      <View style={{ flex: 1 }}>
        <Txt weight="semibold">{title}</Txt>
        <Txt muted={1} size={12}>{sub}</Txt>
      </View>
      <Switch value={on} onValueChange={onChange} accessibilityLabel={title}
        trackColor={{ false: t.fill2, true: t.acc }} thumbColor={on ? t.onAcc : t.card} ios_backgroundColor={t.fill2}
        {...({ activeThumbColor: t.onAcc } as object) /* web uses its own prop for the "on" thumb */} />
    </View>
  )
}

function LinkRow({ icon, title, sub, href, top }: { icon: IconName; title: string; sub: string; href: Href; top?: boolean }) {
  const t = useTheme()
  return (
    <Press onPress={() => router.push(href)} label={title} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderTopWidth: top ? 1 : 0, borderColor: t.line }}>
      <RowIcon name={icon} />
      <View style={{ flex: 1 }}>
        <Txt weight="semibold">{title}</Txt>
        <Txt muted={1} size={12}>{sub}</Txt>
      </View>
      <Icon name="chevron" size={18} color={t.fg3} />
    </Press>
  )
}
