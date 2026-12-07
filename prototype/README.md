# GymOS – MVP prototype

Clickable prototype of the MVP surfaces (Arabic, RTL, light/dark, phone → desktop).
All data is sample data from `src/data/mock.ts`; nothing is saved.

| Screen | URL |
| --- | --- |
| Member app (glass design: home, workout checklist, competitions, profile, classes, renew, invite) | `/#member` |
| Reception | `/#reception` |
| Sales | `/#sales` |
| Owner dashboard | `/#owner` |
| Competitions (staff: create + review videos) | `/#challenges` |

## Run

```
npm install
npm run dev
```

Checks: `npm run lint`, `npx tsc -b`, `npm run build`.

Database draft: `../supabase/migrations/0001_mvp_schema.sql`. Architecture: `../architecture.html`.
