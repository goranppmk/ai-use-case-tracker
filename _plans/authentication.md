# Implementation Plan for Authentication

Branch: feature/authentication

Specification: _specs/authentication.md

## Objective

Deliver English email/password registration, login, session recovery and logout. Admit users to a shared account page and managers to a minimal restricted page only after verification. Preserve the public application and Phase 03 database enforcement. All work below is proposed. Implementation requires explicit plan approval.

## Current State

- HEAD, main and origin/main matched db6911c15a294d74ace0f82feb4f8ce31380b568. The only initial working change was the approved, untracked [specification](../_specs/authentication.md). No tracked differences. The migration blob af1558c11a45cfaf112c48e59846c83ffe8f21b4 and security controls match main.
- React 19 StrictMode mounts App. Pathname selects Home or NotFound inside Layout. Tailwind styles, Academy branding, the GitHub footer and SPA fallback already exist. Five Vitest/jsdom application checks and separate Node database diagnostics provide regression coverage.
- The [Phase 03 contract](../docs/SECURITY.md) supplies transactional employee creation and self-only profile reads. Email confirmation and anonymous sign-ins were disabled. The frontend currently has no client or session. No live configuration was accessed for this plan.

## Technical Approach

### Configuration and client

Use only VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY. Require the exact literal https://ljeazwtczjdmlegroeha.supabase.co before constructing a client. Reject whitespace, alternate hosts, userinfo, ports, paths, query strings, fragments and lookalikes. Never derive the target from browser input. Restrict SDK HTTP requests to that HTTPS origin and reject redirects before forwarding credentials.

Vite embeds public values at build time. Validate the two inputs before bundling or serving and again at application startup. Use an allowlist of SHA-256 fingerprints of the project's approved public keys, verified against the owner's public project settings before enabling the integration. Keep raw values outside Git. Compute fingerprints with Web Crypto in secure contexts or localhost. Accept only an approved publishable key or a matching legacy anon JWT with the project ref and anon role. Reject empty, malformed, secret, service-role and unknown keys. Prefix or decoded claims alone cannot prove provenance. Rotation requires reviewing the new public fingerprint. Never test with a real privileged key.

Expose only the validated pair to the application. Exclude unsafe values from generated assets and diagnostics, including default Vite environment exposure. Missing or invalid values produce a disabled Auth state with public routes and builds intact. A rejected key disables further submissions. Treat a network outage separately. Test this boundary with synthetic inputs and inspect actual output.

Use one lazy browser client per application instance, reused across StrictMode remounts. Keep SDK session persistence and automatic renewal enabled. Disable URL session detection for password-only flows. Use an injectable, narrow Auth/profile interface for offline tests. Avoid shared clients between test cases.

### State and coordination

Use a React context and reducer under StrictMode. A single owner coordinates asynchronous work. Independent page listeners would duplicate restoration and risk stale access. A separate state library adds no required capability.

| State | Entry and permitted transition |
|---|---|
| Initializing | Check configuration and pending logout first. Wait for initial SDK session information without rendering protected views or redirecting prematurely. |
| Signed out | Confirmed absence or terminal invalid session. Protected visits go to login. A deliberate submission starts authentication. |
| Authenticating | One pending registration or login. Rejection returns to the form. A session starts verification. Handle ambiguous signup separately. |
| Verifying profile | Hide protected UI, verify identity and read the matching profile. Accept only the current request's valid result. |
| Verified employee | Shared access only. Deny manager entry. |
| Verified manager | Shared access and manager entry after a fresh role check. |
| Verification unavailable | Configuration, identity, transport or profile failure. Block protected views. Offer appropriate recovery and sign-out when a session may exist. |
| Logging out | Invalidate access immediately. Suppress all restoration while SDK logout is pending. |
| Unconfirmed logout | Keep the block across navigation, reload and tabs until safe recovery. Never report confirmed server logout on an ambiguous result. |

Use one subscription with cleanup on unmount. The synchronous onAuthStateChange callback invalidates obsolete access, records event and identity information and returns immediately. Never await or invoke another Supabase operation inside it. Schedule verification in a later task after the callback returns. Coalesce repeated initial, sign-in and refresh notifications with the corresponding form response. Use one initial restoration path and a bounded waiting state.

Use a monotonically increasing operation generation and current account/session identity. Invalidate on account change, logout, session loss, superseding verification and teardown. Cancel obsolete requests where supported. Check generation, session and user before every state commit, including errors. Never let an old completion clear a newer busy state. A synchronous submission lock covers Enter and clicks. A timeout ends visual progress without permitting an overlapping mutation. Reconcile uncertain outcomes before another attempt. Ignore obsolete navigation callbacks and recheck the actual SDK session after late mutation events.

### Identity and role freshness

Use SDK restoration to discover a candidate session. Verify the current user through getUser before relying on identity. Read only id and role from the signed-in user's public.profiles row filtered by that verified ID under RLS. Require exactly one matching row and a recognized role. Recheck session continuity before publishing access. Never trust stored role hints, JWT role metadata, form data or navigation state.

Revalidate on initial restoration, successful authentication, session or identity change, token renewal, protected route entry, return to a visible tab, restored browser history pages and explicit retry. Coalesce overlapping events. Hide restricted content while checking. Invalidate on expiry until renewal succeeds. A verified demotion immediately drops manager privileges. A missing or invalid profile blocks both roles. Distinguish definitive invalidation from timeouts, throttling and server failures.

A role edit between checks may leave a stale label on an already visible page. No continuous detection is promised. The database checks permissions on each request. Avoid polling and Realtime dependencies for these minimal pages.

### Logout and recovery

Choose explicit local scope for the current SDK session shared across tabs. Global scope would also affect independent browser and device sessions. A previously issued access token may remain valid until expiration. Do not promise immediate universal revocation.

Before signOut, clear visible identity, invalidate pending work and persist a project-specific non-secret logout-pending marker shared by same-origin tabs. Observe marker changes and SDK events. Check it before restoration and on history return. No custom password, token or session storage. If the marker cannot be persisted, attempt SDK sign-out, fail closed and explicitly warn that reload protection is unavailable. Do not allow persistent authenticated use when the required storage is unavailable.

The pinned SDK can emit SIGNED_OUT before its local-scope server request completes. Require a successful SDK result for the targeted session and confirmed local absence before reporting success. Clear only the matching pending operation and replace the protected history entry with login. An event alone cannot confirm revocation.

On timeout or failure retain the marker and recovery view. Offer deliberate retry if the original session still exists. If the SDK has already discarded it, a no-session retry cannot prove remote revocation. Explain the limitation, verify local absence and allow an explicit return to fresh login with no automatic session restoration. Retain the block until that deliberate recovery, reject stale events and never terminate a different session during retry. Escalate unresolved server revocation to the authorized owner. Test reload, Back and another tab throughout.

### Navigation and forms

Keep pathname selection in App with ordinary internal links and fixed same-origin destinations. Use history replacement for mandatory redirects. Verified users opening a form go to /account. A router library would add dependency and migration work for five destinations. Recheck access on browser history restoration and prevent protected snapshots from being shown on return.

| Destination or condition | English experience |
|---|---|
| / | Preserve the introduction. Offer Log in and Sign up, or My account for verified users. |
| /login and /register | Cross-links and Home. Pending checks show progress. |
| /account | Shared authenticated layout showing verified role, Log out and manager navigation only when eligible. |
| /manager | Minimal manager access confirmation. Employee sees Access denied and a link to My account. |
| Configuration unavailable | Explain that authentication is unavailable. Disable submissions and offer Home. |
| Profile or service failure | Explain that access could not be verified. Offer safe retry, sign-out and Home as appropriate. |
| Unknown path | Preserve NotFound and its fixed Return home link. Never reflect a supplied redirect target. |

Keep Layout, Academy identity, footer and semantic landmarks throughout. Use responsive single-column forms, visible labels and focus, appropriate autocomplete purposes, masked passwords, accessible pending messages, linked field errors and focus on the first invalid field. Clear passwords on completion or departure. Keep safe input on recoverable errors. Never put submitted credentials in a URL, including native form fallback.

Trim name and email. Require a nonblank name, syntactically valid email and nonempty password. Preserve password characters. Before finalizing signup validation, obtain the approved project's actual minimum length and character requirements through authorized read-only evidence. Record the rules and test boundaries. Do not assume defaults or impose current signup rules on returning passwords. The server remains authoritative.

Import [the five approved choices](../docs/registration-departments.json) at build time with no default selection. Check UUID format and exact membership. Send email and password through Auth with only full_name and department_id as application metadata. Never write profiles from the browser. Verify the resulting employee profile before entry. On identifiable stale data require reselection from an updated approved list. Reload can obtain a newer published bundle only. If still stale, stop and report the mismatch. No anonymous lookup or automatic substitution.

## Dependencies

- Retain React, Vite, TypeScript, Tailwind, Vitest, Testing Library and jsdom. Move @supabase/supabase-js 2.120.0 from development to runtime dependencies because production code imports it. Preserve its version and review lockfile changes. No new router, form library, auth store or test service.
- Verify browser type compatibility under the existing strict configuration. Do not relax application type checks. Use existing local browser tooling or manual Chrome checks.
- SDK references reviewed alongside installed auth-js 2.120.0: [client setup](https://supabase.com/docs/reference/javascript/initializing), [Auth events](https://supabase.com/docs/reference/javascript/auth-onauthstatechange), [verified user](https://supabase.com/docs/reference/javascript/auth-getuser), [sign-out scopes](https://supabase.com/docs/guides/auth/signout) and [API keys](https://supabase.com/docs/guides/api/api-keys).

## Files to Create

| File path | Purpose |
|---|---|
| src/auth/config.ts | Public configuration validation and approved target. |
| src/auth/client.ts | Single SDK client and narrow Auth/profile operations. |
| src/auth/state.ts | State transitions, generation checks and logout recovery rules. |
| src/auth/AuthProvider.tsx | Subscription lifecycle, orchestration and context. |
| src/auth/validation.ts | Field validation and department contract. |
| src/components/AuthenticatedLayout.tsx | Shared access checks, recovery, denial and logout. |
| src/pages/Login.tsx, src/pages/Register.tsx | Accessible forms. |
| src/pages/Account.tsx, src/pages/Manager.tsx | Minimal verified destinations. |
| tests/auth/config.test.ts, tests/auth/validation.test.ts | Offline unit evidence. |
| tests/auth/session.test.tsx, tests/auth/forms.test.tsx, tests/auth/routes.test.tsx | Controlled SDK responses, races and navigation. |
| tests/auth/hosted.md | Separately gated browser protocol and sanitized evidence checklist. |

## Files to Modify

| File path | Required changes |
|---|---|
| package.json, package-lock.json | Reclassify the pinned SDK and verify reproducibility. |
| vite.config.ts | Prevent invalid public inputs from reaching bundles or development clients. |
| src/main.tsx, src/App.tsx | Mount provider and extend pathname decisions. |
| src/pages/Home.tsx, src/components/Layout.tsx, src/styles.css | Navigation, shared responsive layout and accessible form styling. |
| tests/App.test.tsx | Extend public regression while retaining existing expectations. |
| AGENTS.md, README.md | Update architecture, commands and safe setup. |
| docs/PROJECT_STATUS.md | Reconcile Phase 03 closure and record Phase 04 progress. |
| docs/SECURITY.md, docs/TEST_REPORT.md, docs/ACCEPTANCE_CHECKLIST.md, docs/HOSTED_VERIFICATION.md | Append scoped security, test and approval evidence without replacing earlier results. |

## Implementation Steps

### Step 1 — Establish the baseline and public configuration

- [ ] After explicit plan approval and implementation authorization, recheck branch and scope. Reconcile Phase 03 status. Verify public key provenance and password policy with authorized evidence. Reclassify SDK and validate configuration before use.
- Related requirements: FR-01, SEC-01, SEC-02.
- Expected outcome: Public build works without configuration. Unapproved inputs cannot initiate credential requests.

### Step 2 — Coordinate session and profile verification

- [ ] Deliver the single client, provider, transitions, identity checks and revalidation. Exercise stale completions and StrictMode cleanup.
- Related requirements: FR-08 through FR-11, SEC-03 through SEC-05.
- Expected outcome: Only the current verified profile grants access.

### Step 3 — Protect navigation and logout

- [ ] Deliver account and manager boundaries, denial, logout and persistent uncertainty handling. Verify history and cross-tab behavior.
- Related requirements: FR-02, FR-09 through FR-13, SEC-02 through SEC-05.
- Expected outcome: Signed-out and uncertain states cannot reveal protected views.

### Step 4 — Deliver registration and login

- [ ] Connect accessible forms, offline choices, validation, single submissions and recovery to verified session transitions.
- Related requirements: FR-02 through FR-08, FR-13, SEC-01 through SEC-05.
- Expected outcome: Valid users reach the correct view and failures provide safe next actions.

### Step 5 — Verify locally

- [ ] Complete offline unit, component, race, browser, regression and credential checks below. Stop on failures. Present redacted results and hosted scope for separate approval.
- Related requirements: FR-01 through FR-13, SEC-01 through SEC-05, all edge cases.
- Expected outcome: Local evidence is complete and hosted assertions remain explicitly pending.

### Step 6 — Verify authorized hosted behavior and clean up

- [ ] Only after separate approval, follow the hosted protocol below. Pause for owner promotion and confirmation. Reconcile evidence and verify scoped cleanup.
- Related requirements: FR-01 through FR-12, SEC-01 through SEC-05.
- Expected outcome: Real session evidence and final inventory with no unexplained changes.

### Step 7 — Reconcile evidence and request review

- [ ] Update documentation and traceability, repeat applicable regression, review the diff and report outstanding issues. Seek implementation acceptance before separately authorized publication.
- Related requirements: AC-01 through AC-10, TC-01 through TC-12.
- Expected outcome: Review packet distinguishes completed, blocked and future work.

## Database Changes

None. Preserve the foundation migration, grants, RLS, triggers, helper ownership, case_authors and private schema isolation. The database validates departments and creates employee profiles. Any contract mismatch stops affected work for separate review.

## Security Considerations

Keep .env.example values empty and real environment files ignored. Treat public keys as identifiers with no authority to grant roles. Use only the caller's session for ordinary operations. Never accept client role edits or use admin credentials for application tests. Keep passwords, tokens, raw errors, request bodies and private fixture details out of logs, screenshots, URLs and Git. Preserve the [official assignment](../docs/PROJECT_SPEC.md) and [Phase 03 evidence](../docs/PHASE_03_TRACEABILITY.md).

## Error Handling and Edge Cases

- EC-01: Missing, invalid or stale choices block submission or require an updated list. Never infer the cause of a generic server rejection.
- EC-02: A duplicate or ambiguous signup offers login or deliberate recovery without disclosing account existence. Reconcile uncertain creation before resubmission.
- EC-03: Confirmed creation without a session offers login. Failed profile verification offers recheck or sign-out without recreating the user.
- EC-04: During renewal hide protected content. Distinguish exhausted credentials from temporary service failure. Respect observed cross-tab sign-out.
- EC-05: Discard stale manager completions after logout, demotion or identity switch.
- EC-06: Wait on deep links and recheck on history return. Ignore external return targets.
- EC-07: Use generic invalid-login feedback, distinct service/configuration errors and clear retry guidance. Respect Retry-After and preserve logout uncertainty.
- EC-08: Prevent repeated submissions and ignore abandoned form updates. Do not automatically replay mutations.

## Testing Plan

All results are pending. Use synthetic data in Vitest and Testing Library with controlled responses, fake time and no live network. Keep hosted results distinct from simulations. Record expected and observed outcomes, environment and PASS, FAIL, BLOCKED or NOT RUN per applicable assertion. A simulated pass provides no database security evidence.

| Test ID | Test scenario | Expected result |
|---|---|---|
| TC-01 | Unit and build tests for absent, blank, wrong-origin, redirected, malformed, privileged, mismatched and rejected configuration. | Synthetic sentinels absent from unsafe output. No credentials sent to unapproved destinations. Public pages usable. |
| TC-02 | Unit and component tests for all JSON pairs, invalid UUID, absent or stale selection, whitespace, email, password policy boundaries and exact metadata. | Correct inline feedback, password preserved, no role input, anonymous lookup or silent fallback. |
| TC-03 | Hosted signup, rejected registration and duplicate email with independent counts. | Immediate verified employee access, exactly one profile per success, no orphan, overwrite or duplicate session. |
| TC-04 | Mock duplicate, opaque failure, late response, timeout and creation without session. | No false success, disclosure or resubmission. Appropriate login or recovery offered. |
| TC-05 | Mock and hosted successful login, unknown address and incorrect password. | Correct identity on success, identical safe rejection messages and subsequent recovery. |
| TC-06 | Browser and hosted reload, logout, Back, direct entry, second tab and separate browser context. | Valid session restores. Shared session signs out and protected visits redirect. Independent session survives local logout. |
| TC-07 | StrictMode, duplicate events, delayed restoration, refresh success, expiry, reversed responses, account switch and hidden-tab return with controlled promises. | One live subscription, no deadlock, stale display, incorrect redirect or resurrected privileges. |
| TC-08 | Mock and hosted anonymous, employee and manager direct entry, reload and history. Simulate forged metadata. Revalidate after manual promotion and demotion. | Login, denial or admission matches the current database profile. Demoted manager loses manager access on recheck. |
| TC-09 | Mock missing, multiple, wrong-ID, unreadable and unknown-role profiles. Change role on focus, refresh and retry. | Protected content withheld until a valid current result. No profile writes. |
| TC-10 | Mock and offline browser checks for double Enter, rapid clicks, navigation, throttling, timeout and failed logout before and after local session removal. Reload, Back, second tab, retry and storage failure. | One operation, progress ends, no false confirmation, automatic restoration or stale response after failed logout. Fresh login requires deliberate recovery. |
| TC-11 | Manual browser checks at 320 CSS pixels, desktop and 200% zoom. Use keyboard and inspect announcements, masking, focus, navigation and footer. | No clipped controls or horizontal form overflow. Understandable English feedback and working links. |
| TC-12 | Clean local checks, browser regression, credential and evidence review. | Existing behavior passes, no exposed secrets, unchanged database contract and reconciled fixtures. |

### Regression and browser evidence

After implementation approval use npm ci, npm ls, npm test, node --test tests/database/diagnostics.test.ts tests/database/report.test.ts, npm run typecheck, npm run lint and npm run build. Review dependency changes, Git diff, exclusions, blank template, tracked content, assets and redacted logs. Check migration equality against the baseline. Verify public home, nested unknown path, Back, Forward, direct refresh, footer and built SPA fallback in development and production preview. Use controlled browser network failures with synthetic sessions for failure tests. Never enable a production authentication bypass. Run real browser flows separately under the hosted gate.

### Hosted protocol and stop conditions

1. Obtain separate owner approval for the exact target, test traffic, fictional accounts, independent read checks and scoped cleanup. Verify Free plan, enforced zero cost, project reference, healthy baseline, unchanged migration, public-only API, approved Auth settings, password policy, five department pairs and empty fixture scope. Stop on unknown capacity, unrelated data or drift.
2. Use exactly two new fictional accounts with unique approved test addresses and private generated passwords. Employee A selects Production. Manager Candidate B selects Quality. Reserve one unused fictional address for negative probes only. Keep the UUID inventory private. No permanent account, use cases or real personal data.
3. Budget four signup submissions (two valid, one duplicate after sign-out and one rejected invalid metadata probe with the public client outside the form), plus up to six password attempts (two A successes in independent contexts, B before and after promotion, wrong password and unused address). Verify actual remaining per-IP, per-address, signup, token and refresh windows, cooldowns and capacity for profile reads, reloads and logout before starting. Include background refresh and cleanup headroom. Do not assume a fixed service quota. If headroom cannot be verified, defer. No automatic test retries.
4. Use the public client and ordinary sessions only for application checks. Separately verify persisted Auth and profile counts, IDs, name, department and employee role after each signup. Compare before and after rejected attempts, including original profile and session state. Stop on ambiguous creation and reconcile before continuing. Never infer persisted state from an error message.
5. Verify shared and denied routes for both employees. Pause for the owner to promote only B manually in Dashboard. Resume after explicit confirmation and an independent role read. Check revalidation, fresh login, manager entry, employee denial, reload and logout scope. Have the owner restore B to employee under cleanup approval. Confirm demotion independently and on the next protected entry before final logout.
6. Stop dependent checks on rate limits, unexpected access, failed verification, transport uncertainty, fixture mismatch or possible charges. Preserve sanitized evidence. Perform only previously authorized, safely identifiable cleanup. If uncertain, report residual inventory and obtain direction.
7. Sign out every test session, confirm no remaining promotion, and separately remove only the two approved users matched to the private inventory. Verify associated profiles, sessions and active refresh tokens are gone, all department pairs are unchanged and no cases exist. Unexpected accounts require separate reconciliation. No broad delete or reset. Remove private test material after verification.

## Requirement Traceability

Each row links delivery tasks to the evidence specified in the testing table. Step 5 collects local evidence, Step 6 supplies the gated hosted observations and Step 7 reconciles all results.

| Requirement ID | Implementation step | Test ID |
|---|---|---|
| FR-01 | 1, 5, 6 | TC-01, TC-12 |
| FR-02 | 3, 4 | TC-11, TC-12 |
| FR-03 | 4 | TC-02, TC-03 |
| FR-04 | 4 | TC-02, TC-03 |
| FR-05 | 2, 4, 6 | TC-03, TC-04 |
| FR-06 | 4, 6 | TC-03, TC-04 |
| FR-07 | 2, 4, 6 | TC-05 |
| FR-08 | 2, 3, 4 | TC-04, TC-10, TC-11 |
| FR-09 | 2, 3 | TC-06, TC-07 |
| FR-10 | 2, 6 | TC-08, TC-09 |
| FR-11 | 2, 3, 6 | TC-06, TC-08 |
| FR-12 | 3, 6 | TC-06, TC-07, TC-10 |
| FR-13 | 3, 4 | TC-11, TC-12 |
| SEC-01 | 1, 5 | TC-01, TC-12 |
| SEC-02 | 1, 3, 4, 5 | TC-01, TC-10, TC-12 |
| SEC-03 | 2, 4, 6 | TC-03, TC-08, TC-09 |
| SEC-04 | 2, 3, 6 | TC-06, TC-07, TC-08, TC-09, TC-10 |
| SEC-05 | 2, 4, 6 | TC-02, TC-03, TC-08, TC-12 |
| EC-01 | 4 | TC-02, TC-03 |
| EC-02 | 4, 6 | TC-03, TC-04 |
| EC-03 | 2, 4 | TC-04, TC-09 |
| EC-04 | 2, 3 | TC-06, TC-07 |
| EC-05 | 2, 3 | TC-07, TC-09 |
| EC-06 | 3 | TC-06, TC-08 |
| EC-07 | 1, 3, 4 | TC-01, TC-10 |
| EC-08 | 2, 4 | TC-07, TC-10 |
| AC-01 | 1, 5 | TC-01, TC-12 |
| AC-02 | 2, 4, 6 | TC-02, TC-03 |
| AC-03 | 4, 6 | TC-02, TC-03, TC-04 |
| AC-04 | 2, 4, 6 | TC-05, TC-10 |
| AC-05 | 2, 3, 6 | TC-06, TC-07 |
| AC-06 | 2, 3, 6 | TC-08 |
| AC-07 | 2, 3 | TC-07, TC-09 |
| AC-08 | 2, 3, 4 | TC-04, TC-10 |
| AC-09 | 3, 4, 5 | TC-11, TC-12 |
| AC-10 | 1, 5, 6, 7 | TC-03, TC-08, TC-12 |

## Risks and Mitigation

| Risk | Mitigation |
|---|---|
| Key rotation or changed password rules | Reconfirm public fingerprints and policy before enablement. Fail safely on drift. |
| Stale department bundle | Require reviewed synchronization with database seeds. Keep anonymous reads closed. |
| Callback reentrancy and stale identity | Synchronous callbacks, deferred verification, operation generations and controlled race tests. |
| Browser storage unavailable or compromised | Fail closed when persistence cannot be trusted. Keep secrets out of application-managed storage and rely on database checks. |
| Delayed demotion visibility | Revalidate at access boundaries and retain authoritative database enforcement. |
| Uncertain logout or exhausted capacity | Preserve recovery state, reconcile separately and stop live work. |

## Rollback Strategy

Stop at the failing gate and record the affected tests. Preserve unrelated edits. Before publication isolate the affected feature changes for review. After publication propose a reviewed revert through a separate branch and PR, restoring the prior public app and matching dependency lock. Verify public regression again. Code rollback cannot revoke sessions or remove accounts. Reconcile only approved fixtures separately. Never reset the hosted project, edit applied SQL or weaken RLS.

## Definition of Done

- [ ] FR-01 through FR-13, SEC-01 through SEC-05, EC-01 through EC-08 and AC-01 through AC-10 have recorded evidence.
- [ ] TC-01 through TC-12 pass in their applicable environments, including approved real hosted checks and cleanup. No outstanding mandatory failure or unverified assertion.
- [ ] Public behavior, strict type checks, lint, build, browser navigation, access boundaries and credential checks pass. No changes to Phase 03 security controls.
- [ ] Reconcile docs/PROJECT_STATUS.md with Phase 03 PR #2, merge db6911c15a294d74ace0f82feb4f8ce31380b568, synchronized main, passed post-merge regression, 8,630 CI and 4,288 applicable hosted passes, seven deferred performance warnings and $0 additional cost. Preserve earlier evidence and record Phase 04 separately.
- [ ] Record limitations, commands, approvals and $0 additional cost. Permanent demo manager credentials on login and Netlify deployment remain explicit later assignment obligations. No employee CRUD, manager business features, dashboard, sample data, password recovery, other providers or Phase 05.
- [ ] Ready for owner review. Commit, push, workflow execution, PR and merge require separate authorization. Formal closure follows approved merge and verification of main.

## Open Questions

None requiring a scope decision. Public key provenance, current password rules and rate-limit capacity remain verification gates. No hosted work is authorized by this plan.
