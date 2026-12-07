# Tenants (one folder per gym)

Every gym gets its own store app built from the same code. A gym is a folder here:

```
tenants/<gym-id>/
  brand.json          name, store IDs, splash colour, theme overrides (required)
  icon.png            1024x1024 app icon (optional, falls back to assets/images/icon.png)
  splash-icon.png     splash logo (optional)
  android-icon-foreground.png / android-icon-background.png / android-icon-monochrome.png (optional)
```

`brand.json` → `theme` holds only what differs from the default theme in `src/ui/theme.ts`,
split into `dark` and `light`. Any token can be overridden (`acc`, `base`, `grad.action`, `hue.cyan`, `ring.move` ...).
`acc`, `acc2`, `accInk`, `good`, `warn`, `bad` and `medal` must be 6-digit hex.

`languages` lists the languages the app offers (`ar`, `en`). The first is used when the phone's language is not in the list.
With one language, the switch in the profile screen is hidden.

## Commands (run in `mobile/`)

```powershell
npm run gym:new -- iron-house "Iron House" com.gymos.ironhouse   # scaffold a gym + its EAS build profile
npm run gym:check                                                 # validate every brand.json
npm run gym -- demo-iron start --web                              # run the app as that gym
npm run gym -- demo-iron config --type public                     # show the resolved Expo config
npx eas-cli@latest build --profile demo-iron --platform all       # store build for that gym
```

With no gym given, the app runs as `gymos` (the default brand).

## Notes

- Always switch gyms through `npm run gym -- <id> start ...`. It adds `--clear`, because Metro caches the app config
  and would otherwise keep showing the previous gym's theme.
- Each gym is its own store app and its own EAS project. Run `npx eas-cli@latest init` once per gym (with `GYM_ID` set)
  and put the project ID in `brand.json` → `easProjectId`.
- In `brand.json`, set `acc`, `acc2`, `accInk` and `base` for both `dark` and `light`. `gym:check` warns when one is missing.
