# Phase 04 technical review | Authentication

2026-12-15. **Ready for second independent review of PR #3. Phase remains open.** Branch feature/authentication starts at db6911c15a294d74ace0f82feb4f8ce31380b568. See the [approved specification](../_specs/authentication.md), [plan](../_plans/authentication.md), [traceability](PHASE_04_TRACEABILITY.md), [regression](TEST_REPORT.md) and [hosted record](HOSTED_VERIFICATION.md).

## Independent review corrections

Five reproductions failed at 8c76446. P1 restored manager access in three cases because a failed verification lost the logout target. Recovery now retains the last hash or blocks an unknown target until deliberate recovery. P2 allowed two immediate submissions for each Retry-After format because SDK errors omitted headers. The fetch adapter now shares the delay across login and registration. Durable recovery needs browser storage. A missing or inaccessible header gives no reliable wait estimate. The 13 added regressions bring local results to 110/110. Hosted evidence predates both fixes.

P1 covers session read, tagging and initial restoration failures. A replacement session cannot authorize retry. If the target is unknown, contact the owner and reload. Confirm local absence before returning to login. P2 covers delay seconds and HTTP dates, invalid headers and manual resubmission after expiry. No automatic replay.

## Review findings

- App keeps pathname routing and the shared Layout. One AuthProvider coordinates the reducer and controller. The public home and recovery page work without configuration. /login and /register share accessible fields. /account and /manager expose only role-aware entry points.
- supabase-js 2.120.0 moved to runtime dependencies without changing its version. Vite excludes default client environment imports and supplies only a validated pair. Exact target and approved public fingerprints are checked again in the browser. HTTPS origin checks and redirect refusal protect SDK requests. Keep local settings ignored and rotate fingerprints under review. [Configuration and policy](SECURITY.md).
- Signup uses offline department pairs and only trimmed full name and department UUID metadata. The database validates choices and creates employee profiles. Stale choices require an updated approved bundle. A fresh local HTTP 500 regression checked one request, safe uncertainty guidance and no server diagnostics. Step 6 confirmed transactional rejection separately.
- One SDK subscription per mounted controller. Synchronous notifications defer SDK work. Generation and session checks discard obsolete reads. Web Locks coordinate cooperating tabs where available. In-document busy guards, a 12-second transport deadline and a 20-second state deadline limit overlap. Timed-out mutations require document recovery. Always reconcile ambiguous signup before retry.
- getUser and a matching protected profile gate role access. No metadata-based elevation. Unknown, missing or unavailable identity withholds protected content. Revalidation occurs on restoration, navigation, observed changes, renewal and visibility return. No continuous role monitoring. Database controls remain authoritative between checks.
- Logout hides private content, uses local scope and checks the targeted session, HTTP response and local absence. A pending hash survives normal reload. Server revocation may remain uncertain after local removal. Independent sessions can persist. Storage refusal blocks access. Cleared or compromised storage cannot guarantee a durable marker. The logout marker is a recovery aid, never a database permission.
- Observed Chrome history restoration concealed private content before revalidation. Simulated failure coverage includes conflicting profiles, delayed responses, duplicate clicks, failed logout, storage and tab changes. Real hosted checks covered both roles and cleanup. No intentional hosted failures repeated during Step 7.
- The scoped auth-js WebAuthn declaration intersects the SDK return type with the TS 6 DOM return type. It resolves a compile-time mismatch without changing runtime behavior, compiler settings or password-flow types. It assumes compatibility for a WebAuthn API the application does not use. Revisit before adding WebAuthn or updating the SDK. Vite warns about the extensionless config import under a future native loader. Current builds pass. Review module resolution before upgrading Vite.
- Browser checks covered labels, keyboard, focus, alerts, narrow screens and enlarged text. No full assistive technology audit. No confirmed blocking defect in the reviewed scope. Test evidence is scoped to the reviewed tree, not a merged build.

## Evidence and scope

Step 5 passed 96 local tests. Step 6 passed five applicable hosted groups, including owner promotion and demotion, with both operational interruptions resolved. Step 7 passed 97 local tests including the added HTTP 500 regression and reconfirmed the clean database by read-only inspection. No new CI run, paid service, live mutation or deployment. Additional cost $0.

## Correction publication

**Commit** `fix: preserve logout intent and respect authentication retry limits`

**PR title** Add employee registration, session recovery and protected manager access

**PR description**

> Adds English signup, login, logout, verified profile access and minimal protected routes. Preserves the public shell, department contract and Phase 03 database permissions. Uses the pinned runtime SDK with approved public configuration only.
>
> Local regression passed 110 tests (5 application, 74 authentication, 31 offline diagnostics) plus types, lint, build and Chrome checks. Five real hosted scenario groups passed before these fixes. Owner-managed promotion and demotion were verified. Cleanup left five departments and zero test fixtures. Review the role freshness, browser storage, SDK type and Vite limitations in the technical review. No schema changes, Netlify deployment or business workflows in this PR.

## Remaining gates and roadmap

The owner approved P1 and P2 corrections for commit and push to PR #3. Await a second independent code review. Require explicit merge approval and post-merge main verification before formal closure. No direct changes to main. Later provide the dedicated permanent demo manager and show its public credentials on login before submission. Never reuse temporary test accounts.

**Phase 05: Initial Netlify Deployment.** After Phase 04 closure and separate authorization, confirm Free capacity, HTTPS, public environment values, Auth Site URL, SPA fallback and live checks. Local preview and hosted Auth verification establish readiness for deployment planning. Netlify remains unverified.

**Phase 06: Employee Use Cases.** Reuse verified identity, the shared protected layout, authenticated department reads and the existing owner-only case contract. Preserve database-controlled identity, timestamps and review fields. Both phases require separate authorization, specification and planning. Neither has started.

## Complete proposed file inventory

Paths are relative to the repository root. Both approved planning documents were present before Step 7 and remain byte-for-byte unchanged. The inventory covers the working tree relative to main including new files.

### Modified (14)

- `AGENTS.md`
- `README.md`
- `docs/ACCEPTANCE_CHECKLIST.md`
- `docs/HOSTED_VERIFICATION.md`
- `docs/PROJECT_STATUS.md`
- `docs/SECURITY.md`
- `docs/TEST_REPORT.md`
- `package-lock.json`
- `package.json`
- `src/App.tsx`
- `src/components/Layout.tsx`
- `src/pages/Home.tsx`
- `src/styles.css`
- `vite.config.ts`

### New (25)

- `_plans/authentication.md`
- `_specs/authentication.md`
- `docs/PHASE_04_CLOSURE.md`
- `docs/PHASE_04_TRACEABILITY.md`
- `src/auth/AuthProvider.tsx`
- `src/auth/client.ts`
- `src/auth/config.ts`
- `src/auth/controller.ts`
- `src/auth/state.ts`
- `src/auth/validation.ts`
- `src/auth/webauthn.d.ts`
- `src/components/AuthForm.tsx`
- `src/components/AuthenticatedLayout.tsx`
- `src/pages/Account.tsx`
- `src/pages/Login.tsx`
- `src/pages/Manager.tsx`
- `src/pages/Register.tsx`
- `tests/auth/client.test.ts`
- `tests/auth/config.test.ts`
- `tests/auth/forms.test.tsx`
- `tests/auth/hosted.md`
- `tests/auth/registration-error.test.tsx`
- `tests/auth/routes.test.tsx`
- `tests/auth/session.test.tsx`
- `tests/auth/validation.test.ts`
