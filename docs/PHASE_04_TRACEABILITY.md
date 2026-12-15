# Authentication verification matrix | Phase 04

### PR #3 correction evidence against 8c76446 (local only)

| Finding | Requirements | Additional verification |
| --- | --- | --- |
| P1 | FR-09, FR-10, FR-12, SEC-04, AC-05, AC-07, AC-08, TC-07, TC-09, TC-10 | tests/auth/session.test.tsx covers read/tag failure, restoration, replacement, shared marker and explicit recovery. Synthetic Chrome checks cover another tab and reload. |
| P2 | FR-06, FR-08, AC-08, EC-07, TC-04, TC-10 | tests/auth/throttle.test.ts exercises the pinned SDK with synthetic HTTP responses and a fresh client. Chrome checks disabled registration after throttled login. |

Hosted evidence below predates these changes. See [local report](TEST_REPORT.md).

Review date 2026-12-15. Read alongside the [specification](../_specs/authentication.md), [plan](../_plans/authentication.md), [local report](TEST_REPORT.md) and [hosted evidence](HOSTED_VERIFICATION.md). Scope is the feature working tree on db6911c. The approved documents remain unchanged.

**Evidence key** L = local automated checks and source inspection, M = mocked tests, B = local Chrome checks, H = real Step 6 hosted flows, A = separate administrative reads or owner actions. B includes an isolated synthetic copy for authentication. Hosted and local counts are separate. Each PASS applies to the specified behavior and observed conditions.

## Requirements and acceptance

| ID | Delivery steps | Scenarios | PASS evidence |
|---|---|---|---|
| FR-01 | 1, 5, 6 | TC-01, TC-12 | L B H A Exact HTTPS destination and pinned public key. Unsafe configuration produced no API traffic. Hosted public client worked. |
| FR-02 | 3, 4 | TC-11, TC-12 | B H Public home, form links, footer, account and sign-out destinations observed. |
| FR-03 | 4 | TC-02, TC-03 | L M B Required fields, trimmed name, basic email syntax, unchanged password and six-character boundary. |
| FR-04 | 4 | TC-02, TC-03 | L B A Five exact UUID/name pairs, no default or anonymous lookup. Invalid and stale UUIDs rejected. |
| FR-05 | 2, 4, 6 | TC-03, TC-04 | M H A Only name and department sent as metadata. Two immediate employee sessions with matching profiles. |
| FR-06 | 4, 6 | TC-03, TC-04 | M H A Duplicate and invalid attempts left counts unchanged. Uncertain and sessionless outcomes have safe recovery. |
| FR-07 | 2, 4, 6 | TC-05 | M H Valid password login plus indistinguishable rejection of both invalid cases. |
| FR-08 | 2, 3, 4 | TC-04, TC-10, TC-11 | M B Busy controls, one pending submission, bounded timeouts and throttling recovery. |
| FR-09 | 2, 3 | TC-06, TC-07 | M B H Restoration, terminal expiry, renewal, role reload and sibling sign-out. |
| FR-10 | 2, 6 | TC-08, TC-09 | M H A Verified identity and own profile. Null, wrong, multiple, inaccessible and unknown roles denied. |
| FR-11 | 2, 3, 6 | TC-06, TC-08 | B H A Direct paths, history, shared account, denial, manager admission and demotion. |
| FR-12 | 3, 6 | TC-06, TC-07, TC-10 | M B H Local logout, independent sessions, failed logout marker before and after removal and Back protection. |
| FR-13 | 3, 4 | TC-11, TC-12 | B L English labels, focus, linked errors, keyboard, responsive forms, branding and footer. |
| SEC-01 | 1, 5 | TC-01, TC-12 | L B A Empty template, ignored local files, two allowed fingerprints and asset checks. |
| SEC-02 | 1, 3, 4, 5 | TC-01, TC-10, TC-12 | L M B H No raw diagnostic in HTTP 500 UI, synthetic leak probes, restricted transport and source review. |
| SEC-03 | 2, 4, 6 | TC-03, TC-08, TC-09 | M H A Fake metadata ignored. Owner alone changed B's role. Review used matching protected rows. |
| SEC-04 | 2, 3, 6 | TC-06, TC-07, TC-08, TC-09, TC-10 | M B H Old response discarded, blocked pending states, fixed redirects and manager access removed on recheck. |
| SEC-05 | 2, 4, 6 | TC-02, TC-03, TC-08, TC-12 | L H A No client profile writes. Unchanged migration and RLS, grants and private RPC boundary rechecked. |
| EC-01 | 4 | TC-02, TC-03 | L M Missing and stale option validation blocks submission. New choices require a reviewed bundle. |
| EC-02 | 4, 6 | TC-03, TC-04 | M H A Duplicate rejected, delayed operation locked and uncertain creation never replayed automatically. |
| EC-03 | 2, 4 | TC-04, TC-09 | M User without session directed to login. Missing profile blocks protected content. |
| EC-04 | 2, 3 | TC-06, TC-07 | M B H Restoration and cross-tab logout observed. Expiry and refresh simulated. |
| EC-05 | 2, 3 | TC-07, TC-09 | M Late manager response discarded after account switch. |
| EC-06 | 3 | TC-06, TC-08 | B H Direct entry and history including failed logout and Chrome cache restoration. |
| EC-07 | 1, 3, 4 | TC-01, TC-10 | L M B Throttle, failed transport, unsafe public configuration and blocked storage handled. |
| EC-08 | 2, 4 | TC-07, TC-10 | M B One submission while pending. Unmount cleanup and stale completion checks. |
| AC-01 | 1, 5 | TC-01, TC-12 | L B H Valid hosted connection and safe unavailable state with missing or unsafe configuration. |
| AC-02 | 2, 4, 6 | TC-02, TC-03 | L M H A Five choices, two immediate verified registrations and independent employee/profile reconciliation. |
| AC-03 | 4, 6 | TC-02, TC-03, TC-04 | L M H A Invalid inputs blocked. Duplicate and rejected metadata left no orphans. HTTP 500 recovery verified offline. |
| AC-04 | 2, 4, 6 | TC-05, TC-10 | M H Correct login and generic denials. Single pending submission. |
| AC-05 | 2, 3, 6 | TC-06, TC-07 | M B H Valid reload, renewal failure, delayed completion, logout and history checks. |
| AC-06 | 2, 3, 6 | TC-08 | M B H A Role matrix observed before and after owner changes. Metadata ignored. |
| AC-07 | 2, 3 | TC-07, TC-09 | M B Invalid profiles and identity changes withhold prior access. |
| AC-08 | 2, 3, 4 | TC-04, TC-10 | M B Network, timeout, throttle, failed logout and explicit recovery observed without automatic resubmission. |
| AC-09 | 3, 4, 5 | TC-11, TC-12 | L B Both forms, accessible validation, navigation, footer, home, recovery and SPA checks. |
| AC-10 | 1, 5, 6, 7 | TC-03, TC-08, TC-12 | L M B H A Scans, unchanged database controls, distinct evidence sources and verified cleanup. |

## Scenarios

| ID | Evidence | PASS observations |
|---|---|---|
| TC-01 | L B H A | config.test.ts, invalid development and production settings, read-only key fingerprint and Step 6 public client. |
| TC-02 | L M B | validation.test.ts and forms.test.tsx, JSON pairs, required fields and exact metadata. |
| TC-03 | H A | Two UI signups, one duplicate and one direct invalid-metadata probe. Independent persistent counts. |
| TC-04 | M | client.test.ts, forms.test.tsx and registration-error.test.tsx. HTTP 500 through real SDK with mocked transport. |
| TC-05 | M B H | Wrong password and unknown address matched. Valid A and B sessions. |
| TC-06 | B H | Reload, Back, direct entry, second tab logout and independent browser session. |
| TC-07 | M | session.test.tsx. StrictMode disposal, deferred events, token expiry, renewal and reversed completion. |
| TC-08 | M B H A | routes.test.tsx, forged metadata simulation and manual promotion and demotion on real sessions. |
| TC-09 | M | client.test.ts and routes.test.tsx. Invalid profile shapes, IDs and denied reads. |
| TC-10 | M B | forms and session tests, stalled requests, throttling, storage failure and unconfirmed logout across history. |
| TC-11 | B L | Chrome 320px, enlarged text, focus, alerts, Tab, Enter and footer. Manual visual review. No screen reader certification. |
| TC-12 | L B H A | Quality gate, browser checks, asset review, five seed pairs, protected catalog and zero remaining fixtures. |

Only TC-03, TC-05, TC-06, TC-08 and TC-12 are counted in the five hosted groups. TC-01 includes earlier onboarding evidence without counting an extra hosted group. Five reproductions failed at 8c76446. P1 restored manager access in three cases because a failed verification lost the logout target. Recovery now retains the last hash or blocks an unknown target until deliberate recovery. P2 allowed two immediate submissions for each Retry-After format because SDK errors omitted headers. The fetch adapter now shares the delay across login and registration. Durable recovery needs browser storage. A missing or inaccessible header gives no reliable wait estimate. The 13 added regressions bring local results to 110/110. Hosted evidence predates both fixes. The browser runs are separate.

## Definition of Done

| Plan gate | Outcome |
|---|---|
| 1. Coverage | PASS. All 13 FR, five SEC, eight EC and ten AC above have evidence. |
| 2. Scenarios | PASS. All 12 scenarios have applicable evidence including hosted reconciliation. |
| 3. Regression and security | PASS. Local results, bounded configuration and read-only database review in TEST_REPORT.md. |
| 4. Prior closure | PASS. PROJECT_STATUS.md records PR #2, baseline, counts, warnings and cost. |
| 5. Scope and limitations | PASS. See PHASE_04_CLOSURE.md for deferred obligations and $0 incremental cost. |
| 6. Review | Ready for owner review. Publication and merge remain separate gates. |

Under AGENTS.md section 20, specification and plan approval, technical functionality, security checks, acceptance evidence, tests, build, regression and documentation preparation are complete for review. The owner accepted Step 7 and authorized publication. Second independent PR review, merge approval, merge and post-merge verification remain open. Netlify deployment and live submission checks are deferred. This is not a formal phase closure.
