# Implementation Plan for Application Foundation

Branch: feature/application-foundation

Specification: _specs/application-foundation.md

## Objective

Deliver a reproducible Phase 02 frontend with two public English views, shared styling and navigation, automated checks and a static build. Require no Supabase account, configuration or credentials.

## Current State

Phase 01 supplied instructions, templates, documentation, Git exclusions and an empty environment example. The approved specification is the only pre-plan working tree change. The GitHub repository is private. No application, packages, tests, database, authentication or deployment exist. The README and status still describe bootstrap.

## Technical Approach

Use a small client-rendered React app. The entry point mounts App, which selects Home for the exact pathname `/` and NotFound otherwise. Ignore queries and fragments. Both pages supply content to one layout with header, main and footer. Use ordinary anchors and native browser history. Full page loads are acceptable for two static views and avoid a router dependency or custom history listeners. Retain Vite SPA fallback and copy `/* /index.html 200` through `public/_redirects`.

Set English document language and a descriptive title. Home has one “AI Use-Case Tracker” h1 and a short explanation of documenting AI use and measuring weekly hours saved. Avoid promises of available workflows. The other view has one “Page not found” h1, plain guidance and a “Return home” link to `/`. Use “AI Use-Case Tracker on GitHub” in both footers.

Define shared Tailwind theme values and base styles in one stylesheet. Use system sans-serif, 1rem body text with 1.5 line height, bold h1 scaling from 1.75rem to 2.5rem and a 4px spacing scale. Use white surfaces, #0F172A text, #475569 secondary text and underlined #1D4ED8 links with #1E40AF hover and a 3px blue focus outline offset by 3px. Center a flexible single column up to 64rem, limit prose to 65ch, use 1rem gutters increasing to 2rem at 48rem, and allow long text to wrap. Keep the footer in normal flow.

## Dependencies

Checked 2026-12-13. Local executables in `C:\Program Files\nodejs` report Node.js 26.15.0 (Lithium) and npm 11.21.3. The current shell lacks that directory on PATH. Reopen a terminal or add it for the session and verify both commands. [Node.js](https://nodejs.org/en/blog/release/v26.15.0) confirms LTS. [Netlify](https://docs.netlify.com/build/configure-builds/manage-dependencies/) accepts released build versions via root `.nvmrc`. Pin 26.15.0 there. This establishes documented build support only.

Pin these stable direct versions from the [npm registry](https://registry.npmjs.org/) and lock transitive dependencies with npm.

- Runtime — react and react-dom 19.3.1.
- Build — vite 8.4.2, @vitejs/plugin-react 6.3.1, tailwindcss and @tailwindcss/vite 4.3.5. Both plugins accept Vite 8.
- Types — typescript 6.0.3, @types/react 19.3.3, @types/react-dom 19.3.0, @types/node 26.6.12.
- Lint — eslint 10.17.0, @eslint/js 10.0.1, typescript-eslint 8.75.0. Its [peer range](https://registry.npmjs.org/typescript-eslint/8.75.0) permits ESLint 10 and requires TypeScript below 6.1, excluding 7.
- Tests — vitest 5.1.2, jsdom 31.3.0, @testing-library/react 16.3.3 and @testing-library/dom 10.4.2. Use DOM queries and built-in assertions. Manual browser checks cover real layout and history without a browser automation dependency.

All tooling is development-only. Node 26.15.0 satisfies declared engine ranges including [Vite](https://vite.dev/guide/), [Vitest](https://vitest.dev/guide/) and [jsdom](https://registry.npmjs.org/jsdom/31.3.0). Verify resolution and execution during implementation. Only registry access and authorized private repository access for link verification are needed.

## Files to Create

| File path | Purpose |
|---|---|
| `.nvmrc`, `package.json`, `package-lock.json` | Runtime, scripts and reproducible dependencies |
| `tsconfig.json`, `eslint.config.js`, `vite.config.ts` | Strict checking, lint rules, React, Tailwind and Vitest configuration |
| `index.html`, `src/main.tsx` | English document and React entry |
| `src/App.tsx`, `src/pages/Home.tsx`, `src/pages/NotFound.tsx` | Route selection and views |
| `src/components/Layout.tsx`, `src/styles.css` | Shared landmarks, footer and visual conventions |
| `public/_redirects` | Static hosting fallback |
| `tests/App.test.tsx` | Rendered application tests |

## Files to Modify

| File path | Required changes |
|---|---|
| `README.md` | Setup, verified versions and sources, structure, optional variables, checks and preview |
| `AGENTS.md` | Synchronize actual commands and architecture conventions |
| `docs/PROJECT_STATUS.md` | Phase, branch, spec, plan, actual approvals, dated evidence, issues and next action |

## Implementation Steps

### Step 1 — Establish the toolchain

- [x] Verify runtime and package metadata, set up the manifest, run `npm install` and inspect the lockfile and `npm ls`. Configure strict TypeScript for source, tests and Vite config, recommended ESLint flat rules excluding generated output, and React and Tailwind Vite plugins.
- Related requirements: FR-01, FR-07, FR-08, FR-09.
- Expected outcome — A consistent dependency tree and scripts for dev (vite), build (vite build), test (vitest run), lint (eslint . --max-warnings 0) and typecheck (tsc --noEmit).

### Step 2 — Build the public shell

- [x] Create the entry, shared layout, stylesheet and home view. Set the footer href to https://github.com/goranppmk/ai-use-case-tracker. Keep environment files and backend integration out of startup.
- Related requirements: FR-01, FR-02, FR-04, FR-05, FR-06, SEC-01, SEC-02.
- Expected outcome — A responsive, keyboard-accessible home page runs without configuration.

### Step 3 — Handle navigation

- [x] Connect pathname selection, the shared missing-page view, fixed home link and static fallback.
- Related requirements: FR-03, FR-04, FR-05, SEC-02, SEC-03.
- Expected outcome — Direct visits and history navigation consistently resolve to safe public content.

### Step 4 — Test rendered behavior

- [x] Configure jsdom, set history before rendering each case, clean up and restore the URL afterward. Test both views by accessible role and name. Verify recovery href and separately render its destination. Exercise actual navigation in a browser.
- Related requirements: FR-02, FR-03, FR-05, FR-09, FR-10, SEC-03.
- Expected outcome — Repeatable single-run tests detect content, destination and routing regressions.

### Step 5 — Verify and document the feature

- [ ] Update setup instructions, execute TC-01 through TC-08 on the candidate as described below and record commands, versions, dates, sources, results and gaps. Repeat checkout checks on the approved feature commit before merge.
- Related requirements: FR-01 through FR-11, SEC-01 through SEC-03.
- Expected outcome — Reviewers can reproduce the feature and distinguish local evidence from outstanding checks.

## Database Changes

None

## Security Considerations

- SEC-01 — Preserve existing ignore rules and blank example. Treat all frontend values as public. Never print secrets or inject environment contents into the bundle.
- SEC-02 — Include only static public copy. Do not initialize Supabase, read optional settings, request data or expose protected routes.
- SEC-03 — Never interpolate or decode URL input into markup or navigation targets. Use only fixed destinations and no automatic redirects.

## Error Handling and Edge Cases

- EC-01 — Missing, empty or individually supplied variables have no effect.
- EC-02 — Nested unknown paths retain the shared layout on reload. Native Back and Forward restore the corresponding view.
- EC-03 — Allow headings and links to wrap without fixed heights or hidden overflow.
- EC-04 — On runtime mismatch, install failure or incompatible peers, record the failure and resolve it before acceptance. Never bypass peer checks or regenerate a failing lockfile during verification.

## Testing Plan

Before implementation review, copy tracked and intended non-ignored new feature files from the working tree into an empty isolated directory, preserving paths. Exclude Git internals, local settings, installed packages and outputs. Compare manifest and lockfile hashes before and after clean installation. Label this a snapshot rehearsal.

After implementation approval and authorized commit, before merge, use `git worktree add --detach <empty-path> <feature-SHA>` for the exact feature tip. Confirm HEAD, clean status and absence of local files. Follow only the README there, with both variables unset. Run TC-01 and TC-08 including the full command sequence. Repeat for a changed tip. Record the SHA and results in review evidence. A snapshot or checkout of main cannot establish fresh-checkout acceptance.

| Test ID | Test scenario | Expected result |
|---|---|---|
| TC-01 | Check `node -v`, `npm -v`, official support, package engines and peers. Run `npm ci`, `npm ls` and `git diff --exit-code HEAD -- package.json package-lock.json` in the feature checkout. | Matching LTS and npm, valid tree, unchanged tracked manifest and lockfile. |
| TC-02 | With no env file, test unset, both blank, URL-only and key-only dummy process values. Restart `npm run dev`, rebuild with `npm run build` and serve via `npm exec -- vite preview` per case. Inspect both views, console and network. | Styled pages, no configuration errors, protected data or Supabase traffic. |
| TC-03 | Automate unknown route and recovery checks. In dev and preview open and reload a nested path, encoded markup and an external-looking return query. Follow home, Back and Forward. Inspect `dist/_redirects`. | Safe missing page, correct history, no execution or external redirect. Sole rule is `/* /index.html 200`. |
| TC-04 | Automate home heading, purpose and exact named footer href on both pages. With authorization, open the link in a signed-in browser with repository access. | Correct private owner and repository open. Anonymous sign-in or 404 is inconclusive. Record blocked access as unverified and preserve visibility. |
| TC-05 | Inspect both pages at 320px and 1280px and with 200% text enlargement. Check landmarks, headings, contrast, Tab, Shift+Tab and Enter. | No clipping or horizontal scroll. Logical order, visible focus, working links and at least 4.5:1 body text contrast. |
| TC-06 | Without credentials run `npm test`, `npm run lint`, `npm run typecheck` and `npm run build`. Inspect script exit handling and test results. | All exit zero without prompts, tests run once, failures propagate and dist is usable. |
| TC-07 | Use `git check-ignore -v` on .env, .env.local and .env.production. Check tracked paths, empty example values, candidate files, logs and dist with redacted findings. | Local files ignored, only blank example tracked among env files, no secrets exposed. |
| TC-08 | From the feature checkout follow README through clean install, dev, TC-06 and preview. Compare structure, shared styles, instructions, status and final `git status --short`. | Reproducible setup, accurate records, no undocumented prerequisites or working tree changes. |

## Requirement Traceability

See [Project Status](../docs/PROJECT_STATUS.md) for local evidence dated 2026-12-13. Step 5 remains open for signed-in browser confirmation and checks on the authorized feature commit.

| Requirement ID | Implementation step | Test ID | Verification |
|---|---|---|---|
| FR-01 | Step 1, Step 2, Step 3 | TC-01, TC-06, TC-08 | Verified locally |
| FR-02 | Step 2, Step 4 | TC-04, TC-05 | Verified locally |
| FR-03 | Step 3, Step 4 | TC-03 | Verified locally |
| FR-04 | Step 2, Step 3 | TC-05, TC-08 | Verified locally |
| FR-05 | Step 2, Step 3, Step 4 | TC-04 | Verified locally |
| FR-06 | Step 2, Step 5 | TC-02, TC-06 | Verified locally |
| FR-07 | Step 1, Step 5 | TC-01, TC-08 | Partial - version control pending |
| FR-08 | Step 1, Step 5 | TC-01 | Verified locally |
| FR-09 | Step 1, Step 5 | TC-06 | Verified locally |
| FR-10 | Step 4, Step 5 | TC-03, TC-04 | Verified locally |
| FR-11 | Step 5 | TC-08 | Verified locally |
| SEC-01 | Step 2, Step 5 | TC-07 | Verified locally |
| SEC-02 | Step 2, Step 3, Step 5 | TC-02, TC-03 | Verified locally |
| SEC-03 | Step 3, Step 4, Step 5 | TC-03 | Verified locally |
| AC-01 | Step 1, Step 5 | TC-01 | Partial - committed checkout pending |
| AC-02 | Step 1, Step 2, Step 5 | TC-02 | Verified locally |
| AC-03 | Step 2, Step 3, Step 4, Step 5 | TC-03, TC-04 | Partial - signed-in opening pending |
| AC-04 | Step 2, Step 3, Step 5 | TC-05 | Verified locally |
| AC-05 | Step 1, Step 4, Step 5 | TC-06 | Verified locally |
| AC-06 | Step 2, Step 3, Step 4, Step 5 | TC-02, TC-03, TC-07 | Verified locally |
| AC-07 | Step 1, Step 2, Step 3, Step 5 | TC-08 | Partial - committed checkout pending |

## Risks and Mitigation

| Risk | Mitigation |
|---|---|
| Version drift or missing files | Pin versions, verify peers and repeat clean checks at the feature tip. |
| Simulated DOM misses browser behavior | Check real navigation, focus and wrapping in dev and preview. |
| Private access or hosting assumptions | Separate URL assertions from authorized access and local fallback checks from deployment. |

## Rollback Strategy

Keep failed work on the feature branch. Correct only feature changes. If reversal is approved after commit, revert the affected commits together through review, keeping the manifest and lockfile paired. Recheck the restored baseline. No database or hosted resources require rollback.

## Definition of Done

- [ ] All functional requirements are implemented.
- [x] All security requirements are satisfied.
- [ ] All acceptance criteria are met.
- [ ] All required tests pass.
- [x] Existing functionality remains operational.
- [x] Project documentation is updated.
- [x] No secrets or sensitive credentials are exposed.
- [ ] Changes are ready for pull request review.

Request implementation review after the snapshot checks. Keep fresh-checkout criteria pending until verified on the committed feature tip. Require separate merge approval. Deployment is outside Phase 02.

## Open Questions

None
