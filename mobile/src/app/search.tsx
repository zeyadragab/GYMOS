import { router, type Href } from 'expo-router'
import { useEffect, useRef, useState, type ComponentRef } from 'react'
import { ActivityIndicator, ScrollView, TextInput, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { classes, classKinds, library } from '@/data/data'
import { useHealth } from '@/data/healthStore'
import { CATEGORIES, PROGRAMS } from '@/data/programs'
import { FOODS, foodIcon, kcal100 } from '@/data/foods'
import { strings, useLang, useStrings, type Loc } from '@/i18n'
import { ErrorState } from '@/ui/ErrorState'
import { Icon, type IconName } from '@/ui/Icon'
import { HScroll, Press, Reveal, Txt } from '@/ui/kit'
import { motion } from '@/ui/motion'
import { useTheme } from '@/ui/theme'

const S = strings({
  ar: {
    title: 'البحث',
    back: 'رجوع',
    placeholder: 'دوّر على تمرينة، حصة، أكلة...',
    clear: 'امسح',
    all: 'الكل',
    workouts: 'تمارين',
    classes: 'حصص',
    meals: 'أكل',
    pages: 'صفحات',
    recent: 'آخر بحث',
    clearRecent: 'امسح الكل',
    popular: 'الأكثر بحثاً',
    searching: 'بندوّر...',
    results: (n: number) => `${n} نتيجة`,
    noMatch: (q: string) => `مفيش نتايج لـ "${q}"`,
    noMatchSub: 'جرب كلمة تانية أو شيل الفلتر',
  },
  en: {
    title: 'Search',
    back: 'Back',
    placeholder: 'Find a workout, class, meal...',
    clear: 'Clear',
    all: 'All',
    workouts: 'Workouts',
    classes: 'Classes',
    meals: 'Meals',
    pages: 'Pages',
    recent: 'Recent searches',
    clearRecent: 'Clear all',
    popular: 'Popular',
    searching: 'Searching...',
    results: (n: number) => `${n} results`,
    noMatch: (q: string) => `No results for "${q}"`,
    noMatchSub: 'Try another word or remove the filter',
  },
})

type Kind = 'workouts' | 'classes' | 'meals' | 'pages'
type Hit = { id: string; kind: Kind; title: string; sub: string; icon: IconName; href: Href; words: string }

const PAGES: { id: string; name: Loc; icon: IconName; href: Href }[] = [
  { id: 'water', name: { ar: 'المياه', en: 'Water' }, icon: 'drop', href: '/water' },
  { id: 'stats', name: { ar: 'إحصائياتي', en: 'My stats' }, icon: 'chart', href: '/stats' },
  { id: 'coach', name: { ar: 'كوتش AI', en: 'Coach AI' }, icon: 'sparkle', href: '/coach' },
  { id: 'meals', name: { ar: 'سجل الأكل', en: 'Meal log' }, icon: 'list', href: '/meals' },
  { id: 'renew', name: { ar: 'الاشتراك والباقات', en: 'Membership and plans' }, icon: 'card', href: '/renew' },
  { id: 'invite', name: { ar: 'ادعي صاحبك', en: 'Invite a friend' }, icon: 'gift', href: '/invite' },
  { id: 'assess', name: { ar: 'تقييم اللياقة', en: 'Fitness check' }, icon: 'target', href: '/assessment' },
  { id: 'notes', name: { ar: 'الإشعارات', en: 'Notifications' }, icon: 'bell', href: '/notifications' },
  { id: 'settings', name: { ar: 'الإعدادات', en: 'Settings' }, icon: 'user', href: '/settings' },
  { id: 'qr', name: { ar: 'كارت الدخول', en: 'Entry pass' }, icon: 'qr', href: '/qr' },
  { id: 'nutrition', name: { ar: 'التغذية', en: 'Nutrition' }, icon: 'flame', href: '/nutrition' },
  { id: 'activity', name: { ar: 'النشاط', en: 'Activity' }, icon: 'pulse', href: '/activity' },
  { id: 'heart', name: { ar: 'نبضات القلب', en: 'Heart rate' }, icon: 'heart', href: '/heart' },
  { id: 'chats', name: { ar: 'محادثات الكوتش', en: 'Coach chats' }, icon: 'sparkle', href: '/coach-chats' },
]

const POPULAR: Loc[] = [
  { ar: 'صدر', en: 'Chest' },
  { ar: 'كارديو', en: 'Cardio' },
  { ar: 'يوجا', en: 'Yoga' },
  { ar: 'بطن', en: 'Core' },
  { ar: 'مياه', en: 'Water' },
  { ar: 'فراخ', en: 'Chicken' },
]

// Recent searches live for the app session only (no personal data stored on disk).
const recentStore = { list: [] as string[] }
const saveRecent = (next: string[]) => { recentStore.list = next }

/** Lower-case and drop Arabic diacritics / alef forms so "أ" matches "ا". */
const norm = (v: string) => v.toLowerCase().normalize('NFKD').replace(/[ً-ٰٟ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').trim()
const both = (l: Loc) => `${l.ar} ${l.en}`

/** Figma "Search": orange header, suggestions, loading, results and not found. */
export default function SearchScreen() {
  const t = useTheme()
  const s = useStrings(S)
  const { tx, num } = useLang()
  const insets = useSafeAreaInsets()
  const h = useHealth()
  const [text, setText] = useState('')
  const [q, setQ] = useState('') // debounced
  const [kind, setKind] = useState<Kind | 'all'>('all')
  const [recent, setRecent] = useState(recentStore.list)
  const input = useRef<ComponentRef<typeof TextInput>>(null)

  useEffect(() => {
    const id = setTimeout(() => setQ(text.trim()), 350)
    return () => clearTimeout(id)
  }, [text])

  const busy = text.trim() !== q
  const all: Hit[] = [
    ...PROGRAMS.map(p => {
      const c = CATEGORIES.find(x => x.id === p.cat)!
      return { id: 'p' + p.id, kind: 'workouts' as const, title: tx(p.title), sub: `${tx(c.name)} · ${num(p.minutes)} ${tx({ ar: 'دقيقة', en: 'min' })}`, icon: c.icon, href: { pathname: '/program/[id]', params: { id: p.id } } as Href, words: `${both(p.title)} ${both(c.name)} ${both(p.coach)} ${p.exercises.map(e => `${e.name} ${both(e.muscle)}`).join(' ')}` }
    }),
    ...library.map(e => ({ id: 'e' + e.id, kind: 'workouts' as const, title: e.name, sub: `${tx(e.muscle)} · ${num(e.sets)} × ${e.reps}`, icon: 'dumbbell' as IconName, href: '/workout' as Href, words: `${e.name} ${both(e.muscle)}` })),
    ...classes.map(c => ({ id: 'c' + c.id, kind: 'classes' as const, title: c.name, sub: `${tx(c.coach)} · ${c.time} · ${tx(c.studio)}`, icon: 'calendar' as IconName, href: '/classes' as Href, words: `${c.name} ${both(c.coach)} ${both(c.studio)} ${both(classKinds[c.kind])}` })),
    ...h.meals.map(m => {
      const name = typeof m.name === 'string' ? m.name : tx(m.name)
      return { id: 'm' + m.id, kind: 'meals' as const, title: name, sub: `${num(m.grams)}g · ${num(Math.round(m.protein))}g ${tx({ ar: 'بروتين', en: 'protein' })}`, icon: 'list' as IconName, href: '/meals' as Href, words: typeof m.name === 'string' ? m.name : both(m.name) }
    }),
    ...FOODS.map(x => ({ id: 'f' + x.id, kind: 'meals' as const, title: tx(x.name), sub: `${num(kcal100(x))} ${tx({ ar: 'سعرة / 100 جم', en: 'kcal / 100 g' })}`, icon: foodIcon(x), href: { pathname: '/food/[id]', params: { id: x.id } } as Href, words: both(x.name) })),
    ...PAGES.map(p => ({ id: 'g' + p.id, kind: 'pages' as const, title: tx(p.name), sub: tx({ ar: 'صفحة في التطبيق', en: 'App page' }), icon: p.icon, href: p.href, words: both(p.name) })),
  ]
  const nq = norm(q)
  const hits = nq ? all.filter(x => (kind === 'all' || x.kind === kind) && norm(x.words + ' ' + x.title).includes(nq)) : []

  const remember = (v: string) => {
    const next = [v, ...recentStore.list.filter(r => r !== v)].slice(0, 6)
    saveRecent(next)
    setRecent(next)
  }
  const pick = (v: string) => {
    setText(v)
    setQ(v)
  }
  const open = (x: Hit) => {
    remember(q)
    router.push(x.href)
  }

  const filters: [Kind | 'all', string][] = [['all', s.all], ['workouts', s.workouts], ['classes', s.classes], ['meals', s.meals], ['pages', s.pages]]

  return (
    <View style={{ flex: 1 }}>
      {/* Orange header */}
      <View style={{ backgroundColor: t.acc, paddingTop: insets.top + 12, paddingHorizontal: 16, paddingBottom: 18, borderBottomLeftRadius: 28, borderBottomRightRadius: 28, gap: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Press onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} label={s.back} style={{ width: 40, height: 40, borderRadius: 20, borderWidth: 1.5, borderColor: t.onAcc, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="back" size={18} color={t.onAcc} />
          </Press>
          <Txt weight="display" size={22} center color={t.onAcc} style={{ flex: 1 }}>{s.title}</Txt>
          <View style={{ width: 40 }} />
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, height: 52, paddingHorizontal: 16, borderRadius: 16, backgroundColor: t.card }}>
          <Icon name="search" size={19} color={t.fg2} />
          <TextInput
            ref={input}
            value={text}
            onChangeText={setText}
            onSubmitEditing={() => text.trim() && remember(text.trim())}
            placeholder={s.placeholder}
            placeholderTextColor={t.fg3}
            returnKeyType="search"
            autoFocus
            accessibilityLabel={s.placeholder}
            style={{ flex: 1, height: '100%', color: t.fg, fontSize: 15, textAlign: 'auto' }}
          />
          {busy ? <ActivityIndicator size="small" color={t.acc} /> : text ? (
            <Press onPress={() => { setText(''); setQ(''); input.current?.focus() }} label={s.clear} style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: t.fill2, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="x" size={14} color={t.fg} />
            </Press>
          ) : null}
        </View>
      </View>

      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 40, gap: 14 }} showsVerticalScrollIndicator={false}>
        <HScroll gap={8}>
          {filters.map(([id, label]) => {
            const on = kind === id
            return (
              <Press key={id} onPress={() => setKind(id)} label={label} style={{ height: 38, paddingHorizontal: 16, borderRadius: 12, justifyContent: 'center', backgroundColor: on ? t.cta : t.card, borderWidth: on ? 0 : 1, borderColor: t.line }}>
                <Txt size={13.5} weight="bold" color={on ? t.onCta : t.fg}>{label}</Txt>
              </Press>
            )
          })}
        </HScroll>

        {/* Suggestions */}
        {!text.trim() && (
          <Animated.View entering={motion.crossIn()} style={{ gap: 18 }}>
            {recent.length > 0 && (
              <View style={{ gap: 10 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Txt weight="display" size={17} style={{ flex: 1 }}>{s.recent}</Txt>
                  <Press onPress={() => { saveRecent([]); setRecent([]) }} label={s.clearRecent}><Txt size={13} weight="semibold" color={t.acc}>{s.clearRecent}</Txt></Press>
                </View>
                {recent.map(r => (
                  <Press key={r} onPress={() => pick(r)} label={r} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 }}>
                    <Icon name="clock" size={17} color={t.fg3} />
                    <Txt style={{ flex: 1 }}>{r}</Txt>
                    <Icon name="chevron" size={16} color={t.fg3} />
                  </Press>
                ))}
              </View>
            )}
            <View style={{ gap: 10 }}>
              <Txt weight="display" size={17}>{s.popular}</Txt>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {POPULAR.map(p => (
                  <Press key={p.en} onPress={() => pick(tx(p))} label={tx(p)} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, height: 38, paddingHorizontal: 14, borderRadius: 19, backgroundColor: t.card, borderWidth: 1, borderColor: t.line }}>
                    <Icon name="flame" size={14} color={t.acc} />
                    <Txt size={13.5} weight="semibold">{tx(p)}</Txt>
                  </Press>
                ))}
              </View>
            </View>
          </Animated.View>
        )}

        {/* Loading */}
        {busy && !!text.trim() && (
          <View style={{ gap: 10 }} accessibilityLabel={s.searching}>
            {[0, 1, 2].map(i => (
              <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 18, backgroundColor: t.card, opacity: 1 - i * 0.25 }}>
                <View style={{ width: 46, height: 46, borderRadius: 14, backgroundColor: t.fill2 }} />
                <View style={{ flex: 1, gap: 8 }}>
                  <View style={{ width: '60%', height: 12, borderRadius: 6, backgroundColor: t.fill2 }} />
                  <View style={{ width: '40%', height: 10, borderRadius: 5, backgroundColor: t.fill }} />
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Results */}
        {!busy && !!q && hits.length > 0 && (
          <View style={{ gap: 10 }}>
            <Txt muted={1} size={13} num>{s.results(hits.length)}</Txt>
            {hits.map((x, i) => (
              <Animated.View key={x.id} entering={motion.reveal(Math.min(i, 8))}>
                <Press onPress={() => open(x)} label={x.title} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 18, backgroundColor: t.card, borderWidth: t.look === 'flat' ? 0 : 1, borderColor: t.line }}>
                  <View style={{ width: 46, height: 46, borderRadius: 14, backgroundColor: x.kind === 'workouts' ? t.paperInk : t.fill, alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name={x.icon} size={20} color={x.kind === 'workouts' ? t.acc : t.fg} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Txt weight="bold" numberOfLines={1}>{x.title}</Txt>
                    <Txt muted={1} size={12.5} numberOfLines={1}>{x.sub}</Txt>
                  </View>
                  <Icon name="chevron" size={17} color={t.fg3} />
                </Press>
              </Animated.View>
            ))}
          </View>
        )}

        {/* Not found */}
        {!busy && !!q && hits.length === 0 && (
          <Reveal style={{ paddingTop: 20 }}>
            <ErrorState kind="notFound" embedded title={s.noMatch(q)} sub={s.noMatchSub} tag={null} />
          </Reveal>
        )}
      </ScrollView>
    </View>
  )
}
