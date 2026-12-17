# AI Use-Case Tracker

The [Phase 10 sample inventory and operator guide](docs/SAMPLE_DATA.md) documents the provisioned shared demo. The Phase 10 login page shows the demo manager details. Sign out and choose Sign up for a separate employee account. Use only fictional data. Anyone with the public manager login can read all cases and change reviews.

AI Use-Case Tracker is an educational web application for the AI Implementers Academy. It allows employees to record AI use cases and managers to review use cases and analyze weekly time savings.

## Current Project State

Phase 02 provides a public introduction at `/` and a recovery page for unknown paths. Phase 03 adds a versioned database migration verified in two clean CI environments and on the dedicated Supabase Free project. Phase 04 adds authentication and minimal protected screens. Real Supabase authentication was verified from local preview. See the [Phase 04 review](docs/PHASE_04_CLOSURE.md) and [traceability matrix](docs/PHASE_04_TRACEABILITY.md). The published release passed signed-out route checks. Independent review and owner acceptance are complete. Phase 05 closed after publication. Phase 06 passed independent review after P1/P2 corrections. The owner accepted the implementation and [recorded manual Supabase checks](docs/HOSTED_VERIFICATION.md#phase-06-owner-verification). Phase 06 closed on 2026-12-16 after PR #5 and production smoke checks. See [project status](docs/PROJECT_STATUS.md).

## Phase 09 Management Dashboard

Verified managers can select **Management Dashboard** in My account or open `/dashboard`. Refresh to read the latest complete collection. The dashboard is read-only and independent of Manager Review filters.

Weekly savings include only **In use** cases. Each case contributes its exact decimal hours to its own department and AI tool. Status and tool counts include every case once, including zero-hour cases and all four statuses. Tools are ranked by case count, with ties in the shared tool order. An unsuccessful load withholds figures until a successful retry. See the [local review results](docs/TEST_REPORT.md#phase-09-dashboard).

## Phase 07 Manager Review

Verified managers can open Manager access from My account or visit /manager. Manager Review lists all cases with author names. Department and status filters intersect. Use Review to change status, comment or both. Clear the comment to remove it. Reopen after a conflict to inspect the current values. My use cases remains personal for both roles.

An interrupted save may still execute. Refresh checks current records without resending. A matching value alone cannot confirm completion. If the server outcome remains unknown, further review changes stay blocked in this session. Do not repeat the write. See [local results](docs/TEST_REPORT.md#phase-07-local-review) and [hosted checks](docs/HOSTED_VERIFICATION.md#phase-07-live-api-verification).

## Official Requirements

The source of truth is `docs/PROJECT_SPEC.md`. Project instructions are maintained in `AGENTS.md`.

## Technology Direction

The approved target stack is:

- React
- Vite
- TypeScript
- Tailwind CSS
- Supabase Auth and PostgreSQL
- Row Level Security
- supabase-js
- Netlify
- GitHub

## Repository Structure

- `.agents/skills/` — discoverable Codex development skills
- `_specs/` — feature specifications
- `_plans/` — implementation plans
- `docs/` — project requirements and status documentation
- `AGENTS.md` — project instructions
- `.env.example` — required frontend environment variable names

- `src/main.tsx` and `src/App.tsx` — React entry and pathname selection
- `src/pages/` — home and missing-page content
- `src/components/Layout.tsx` and `src/styles.css` — shared landmarks, footer and Tailwind theme
- `public/_redirects` — Netlify fallback copied to `dist/` by Vite
- `tests/` — Vitest and Testing Library checks using jsdom

## Environment Variables

Public navigation, offline tests and the build work without credentials. For separately authorized live use, supply both values in ignored .env.local before starting Vite or building. Use exactly https://ljeazwtczjdmlegroeha.supabase.co and its approved public publishable or anon key. Restart Vite after changes. Key rotation requires reviewed SHA-256 fingerprints in src/auth/config.ts. Keep .env.example blank. Use localhost or HTTPS with Web Crypto and working storage. Without valid configuration, login and signup show an unavailable state.

The public home links to /login and /register. Both roles may enter /account and follow **My use cases** to /my-use-cases. Each person sees only their own entries, even as a manager. Use Refresh to retrieve current reviews. Estimates remain decimal strings in src/useCases/ and are independent of dashboard savings. If a write cannot be confirmed, review the refreshed list before starting another action. Never repeat an uncertain submission. Session changes and hiding the page discard drafts. Only verified managers may enter /manager. See [security and recovery](docs/SECURITY.md) and [local evidence](docs/TEST_REPORT.md).

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Never commit real environment values or the Supabase service-role key.

## Development Commands

Use Git, registry access, [Node.js 26.15.0 LTS](https://nodejs.org/en/blog/release/v26.15.0) and npm 11.21.3. Checked 2026-12-13 against [Vite](https://vite.dev/guide/), [Vitest](https://vitest.dev/guide/) and [Netlify build settings](https://docs.netlify.com/build/configure-builds/manage-dependencies/). The root `.nvmrc` selects the build runtime. The published runtime matches. [AC-02 was accepted with a publication timestamp limitation](docs/DEPLOYMENT.md).

From the repository root on the feature revision being reviewed, run these commands. On Windows use `npm.cmd` if PowerShell blocks npm scripts. If Node is missing from PATH, reopen the terminal after installation.

```sh
node -v
npm -v
npm ci
npm ls
npm run dev
```

Use `npm ci` for a clean locked install. It replaces installed modules. Use `npm install` when intentionally resolving dependencies and review both package files together.

Open the printed local URL (normally http://localhost:5173/). Visit `/missing/page`, refresh, follow Return home and try Back and Forward. Tab to the footer. Opening the repository requires GitHub access. Stop the server with Ctrl+C, then run the following commands.

```sh
npm test
npm run lint
npm run typecheck
npm run build
npm exec -- vite preview
```

Repeat the browser checks at the printed preview URL (normally http://localhost:4173/). Confirm that `dist/_redirects` contains `/* /index.html 200`. Stop with Ctrl+C. On a clean checkout, `git status --short` should remain empty.

## Local database checks

Offline frontend checks require no database. The separate local tests require a working Docker-compatible Linux runtime and the isolation checks in the [operator guide](docs/SECURITY.md). Use the locked Supabase CLI 3.6.0 and the pinned runtime client supabase-js 2.120.0. In each verified disposable copy, run `npm ci`, then `npm exec -- supabase start` with output suppressed to apply the migration on first startup. Inspect the catalog before `npm run test:db -- setup`. Complete the operator checks and promotion before `npm run test:db -- verify`. Follow the cleanup procedure before `npm exec -- supabase stop`. See [verification evidence](docs/TEST_REPORT.md).

## Workflow

Starting with Phase 02, every feature follows specification approval, implementation planning approval, implementation, testing, review, pull request, and merge procedures defined in `AGENTS.md`.

The bootstrap commit is an explicitly approved exception to the normal feature branch workflow.

## Deployment

Supabase is configured. [Production application](https://ai-use-case-tracker-gp.netlify.app) and [deployment evidence and recovery](docs/DEPLOYMENT.md). See the [Phase 03 review](docs/PHASE_03_CLOSURE.md), [requirements matrix](docs/PHASE_03_TRACEABILITY.md) and [hosted record](docs/HOSTED_VERIFICATION.md). Do not reapply the foundation migration.
