# AGENTS.md — Uyir Veli (`உயிர் வேலிகள்`)

Zero-backend, offline-first, Tamil-first (`ta`|`en`) PWA for Ainthinai bio-fencing design & Bill of Materials (BOM) calculation.
Stack: `Next.js ^16.5.1` (App Router, `output: 'export'`) · `React ^19.0.1` · `TypeScript ^7.0.2` (`strict`) · `Tailwind CSS ^4.3.3` · `workbox-build ^7.4.1` · `Vitest ^5.1.2` · `AJV ^8.20.0`.

## Command Matrix
| Action | Command | Notes |
| :--- | :--- | :--- |
| Install | `npm install --legacy-peer-deps` | `vitest`/`vite` peer deps |
| Dev Server | `npm run dev` | `http://localhost:3000` (`next dev --port 3000`) |
| Validate Data | `npm run validate:data` | `tsx scripts/validate-data.ts` (AJV + uniqueness + coverage) |
| Unit Tests | `npm run test` | `vitest run --configLoader native` |
| Typecheck | `npm run lint` | `next typegen && tsc --noEmit` (`strict: true`, `noEmit: true`) |
| Build | `npm run build` | Next.js static export (`out/`) + `postbuild` Workbox `out/sw.js` |
| Preview | `npm run preview` | Serves `out/` locally via `npx serve out` |
| Clean | `npm run clean` | Cross-platform Node cleanup of `.next`, `out`, `dist` |

## Repo Map
- `src/app/` -> Next.js App Router (`layout.tsx`, `page.tsx`, `globals.css`, `manifest.ts`)
- `src/engine/` -> Pure TS recommendation engine (`filter.ts`, `scorer.ts`, `calculator.ts`, `recommend.ts`)
- `src/types/index.ts` -> Canonical TS domain & engine contracts
- `src/App.tsx` -> Client shell: root state, `localStorage` persistence, URL boot, `popstate` history routing
- `src/ui/screens/` -> `HomeScreen.tsx`, `WizardScreen.tsx`, `DashboardScreen.tsx`, `BookScreen.tsx`
- `src/ui/components/` -> `Header.tsx`, `SettingsModal.tsx`, `BrandLogo.tsx`, `Modal.tsx`, `CrossSectionDiagram.tsx`, `SpeciesCard.tsx`, `PrintReport.tsx`, `PWAInstallButton.tsx`, `ThinaiIcons.tsx`, `SwRegister.tsx`
- `src/hooks/` -> `useOnlineStatus.ts`, `usePWAInstall.ts`
- `src/i18n/` -> `en.json` (canonical fallback base), `ta.json`, `index.ts`, `I18nContext.tsx`
- `src/utils/printExport.ts` -> `window.print()`, JSON export, localized date
- `scripts/` -> `validate-data.ts` (AJV), `generate-sw.mjs` (Workbox `generateSW`)
- `data/` -> `plants.json` (31 species, `BF_001`–`BF_031`), `rules.json` (5 Thinais, 5 alerts, mitigations)
- `schemas/plant.schema.json` -> Draft-07 JSON Schema enforced by `scripts/validate-data.ts`
- `tests/` -> `engine/recommend.test.ts` (7 invariant tests), `i18n/i18n.test.ts` (4 i18n parity/fallback tests), `security/security.test.ts`

## Strict Invariants & Conventions
- **Pure Engine:** `src/engine/*` must NEVER import React, DOM, `window`, or `document`; keep all outputs deterministic.
- **Agronomic Guardrails:** `High_Waterlogged` rejects `waterlogging_tolerance===false`; `Zero_Rainfed` allows only `water_requirement==='Zero_to_Low'`; `Sandy_Saline` checks `salinity_tolerance!=='None'`; *Prosopis juliflora* & *Lantana camara* are schema-banned.
- **Design Tokens & Primitives:** Use `@theme` classes (`bg-brand`, `text-earth`, `text-turmeric`, `bg-surface`) from `src/app/globals.css`; wrap dialogs in `src/ui/components/Modal.tsx`; keep `src/ui/components/BrandLogo.tsx` gradient IDs `useId()`-scoped.
- **i18n Parity:** `src/i18n/index.ts:Dictionary` derives from `en.json` with `mergeWithFallback`; add every new key to both `en.json` and `ta.json` (`tests/i18n/i18n.test.ts` enforces parity).
- **Unused Template Deps:** `@google/genai`, `express`, `dotenv`, `motion` in `package.json` are unused in `src/`; do not wire backend/AI calls unless explicitly asked.
- **Pre-PR Gate:** Run `npm run validate:data`, `npx vitest run --configLoader native`, `npm run lint`, and `npm run build`.

## Context Routing
| Task / Domain | Read |
| :--- | :--- |
| App flow, engine pipeline, UI state, history, PWA caching | `docs/ai/architecture-and-flow.md` |
| JSON schemas, TS interfaces, engine/hook/URL/CLI contracts | `docs/ai/api-and-schemas.md` |
| Env vars, cross-file couplings, Windows/CI/Vite/Vitest gotchas | `docs/ai/gotchas-and-env.md` |

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
