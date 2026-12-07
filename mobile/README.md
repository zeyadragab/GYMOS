# GymOS – member app (Expo)

Arabic, right-to-left member app built with Expo SDK 58 + Expo Router. Dark "gym at night" look with glass cards and motion. Data is sample data (`src/data`), nothing is sent to a server yet.

## Screens
- `src/app/(tabs)/index.tsx` – Home: praise + wins, live crowd meter, today's workout rings, challenge rank, classes, subscription
- `src/app/(tabs)/workout.tsx` – Workout checklist: tick each set, rest timer with encouragement, finish summary + challenge points, add exercises
- `src/app/(tabs)/challenges.tsx` + `src/app/challenge/[id].tsx` – Competitions: join, podium, rank, point rules, video upload for review, leaderboard
- `src/app/(tabs)/profile.tsx` – Profile: gym photo, level, streak, daily workout %, InBody trend, before/after photos, records, badges
- `src/app/classes.tsx` – Classes: 7-day picker, type filter, book / cancel / waitlist
- `src/app/renew.tsx` – Subscription: current plan, freeze, pick a plan, Egyptian payment methods (wallet, InstaPay, card, Fawry, installments), success screen (sample, no real payment)
- `src/app/invite.tsx` – Invite a friend: free day, 2 invites a month, invite status list
- `src/app/qr.tsx` – Entry QR sheet (changes every 30 s; visual stand-in, not a real QR yet)

## Run
```
npm install
npx expo start          # scan with Expo Go on your phone
npx expo start --web    # browser preview
```
RTL: forced via `expo-localization` (`forcesRTL`) for native builds and `I18nManager.forceRTL` at startup. In Expo Go the first launch may need one reload to switch to right-to-left.

Checks: `npx tsc --noEmit`, `npx expo lint`.

## Not done yet
Login (phone OTP); Supabase connection; real QR encoding; saving photos and progress on the device.
