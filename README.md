# FlociXAWS

A local learning console that reproduces the AWS Management Console Home experience, backed by a local [Floci](https://github.com/floci-io/floci) instance.

Stack: React + TypeScript (Vite), Cloudscape Design System, `@cloudscape-design/board-components`.

## Run

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # type-check + production build
node scripts/screenshots.mjs   # 1440 / 1024 / 390 screenshots into docs/screenshots
```

## Status

| Area | State |
| --- | --- |
| Global header (brand, Services menu, Alt+S search, utilities, region, account) | Done (UI) |
| Console Home widget board (drag, resize, add/remove, reset, persisted) | Done |
| Service catalog (70 services, aliases, categories), Recently visited, Favorites | Done |
| All services page and unsupported-service pages | Done |
| Backend adapter and S3 workflow against Floci | Next |

## Known asset gaps

- The supplied AWS wordmark SVG is not bundled; `AwsWordmark` in `src/components/Icons.tsx` is a placeholder (accessible name is still "Console Home").
- No official service SVGs are bundled. Every service uses a labeled category-color tile (`src/data/iconManifest.ts` records each substitution). Drop SVGs into `src/assets/services/<id>.svg` to replace them.
- Amazon Ember is not bundled; the font stack falls back to Open Sans / Arial.
- Billing, Health, Security, Trusted Advisor, announcements and blog widgets show labeled sample or unavailable states.
