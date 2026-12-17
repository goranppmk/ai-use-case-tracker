# Verification report

## Phase 11 evidence audit

17 December 2026, 19:28 Europe/Skopje audit checkpoint. Target main 965f650. The owner reported 11/11 production checks passed. Independent evidence covers publication and offline comparisons. No new browser passes claimed by the agent.

- TC-01 / steps 1–2. `git status -sb`, `git rev-parse HEAD`, `git diff --exit-code d9922c4 HEAD` confirmed the reviewed tree matches the release. `git diff --name-only 6cb4811 HEAD -- src` listed only src/components/AuthForm.tsx. Reuse the Phase 10 results below once, 223 Vitest + 31 Node = 254 passes, zero failed or skipped, plus successful typecheck, lint and build with existing Vite warning. No suite, build or CI rerun.
- TC-02–03 / steps 2–4 and 6. See [owner results](ACCEPTANCE_CHECKLIST.md#phase-11-final-evaluation). Earlier local 360/1280 checks complement the owner's mobile and desktop report. Exact live widths, keyboard review, private-window mode, invalid login, individual validation errors and cancellation sequence were not separately attested.
- TC-04 / step 5. Independent offline calculation used PowerShell Get-Content on docs/SAMPLE_DATA.md, selecting the twelve P/Q/L sample rows, splitting table fields, assigning zero savings outside In use, then Group-Object and Measure-Object Hours -Sum. Idea 2, Testing 2, In use 6, Rejected 2. Production 4, Quality 3.75, Logistics 3.25 hours. Finance and HR have no sample rows. Tool counts across all statuses and active hours respectively were ChatGPT 4/3.5, Copilot 3/3.75, Claude 2/3, Gemini 2/0.75, Other 1/0. Both totals reconcile to 12 cases and 11 hours. Owner totals give +1.25 then −1.25. No independent live snapshot of intermediate breakdowns. Reuse Phase 09 edge cases.
- TC-05 / steps 1 and 4. `git diff --name-only e6aa0cd HEAD -- supabase src/auth` returned no changes. [Phase 03 SEC-01–08](PHASE_03_TRACEABILITY.md) covers RLS, anonymous denial, authenticated department reads, employee defaults, blocked role and ownership changes, restricted reviews and manager personal CRUD. [Phase 07 real sessions](HOSTED_VERIFICATION.md#phase-07-live-api-verification) returned zero foreign rows for employee reads, edits and deletes and manager foreign delete. Protected insert, own status, comment, ownership and manager foreign content attempts returned 403. Independent rereads after eleven probes found no changes. Manager review persisted. Reuse Phase 04 signed-out redirect evidence. No fresh API probes or live schema drift check.
- TC-06 / step 6. Owner confirmed cleanup and capacity. Interruption rule remains to stop on uncertain identity or write outcome and reconcile before acting. No live failure injection. Closing audit was offline with $0 additional spend.

## Phase 10 review

### AC-06 individual evidence

The targeted review archive contains vitest.json with all 223 assertion results from build/final10.json, using repository-relative filenames. Vitest was not rerun. The original Phase 10 Node summary lacked individual results, so only the offline diagnostics were repeated with `node --test --test-reporter=tap --test-reporter-destination=build/ac06-node.tap tests/database/diagnostics.test.ts tests/database/report.test.ts`. The archive includes the complete output as node.tap.

Compare baseline.json against each Vitest file and full test name and each Node TAP test name. The 221 Phase 09 Vitest identities also matched the pre-change Phase 10 baseline. All 31 Phase 09 Node names matched the new TAP run. preservation.json lists the only two additions in tests/auth/demo.test.tsx. All 252 prior checks remain present. All 254 current checks passed with zero failures, skips or pending tests.

17 December 2026. npm.cmd test -- --reporter=json --outputFile=build/final10.json passed 223/223 including all 221 baseline names. Two new checks cover manual login guidance and its absence on signup. node --test tests/database/diagnostics.test.ts tests/database/report.test.ts passed 31/31. Total 254 passed, zero failures or skips. npm.cmd run typecheck, npm.cmd run lint and npm.cmd run build passed with the existing Vite configuration warning.

The private local operator used node build/live10.mjs in pre, setup, create, review and final modes. Do not replay setup or writes. [Hosted results](HOSTED_VERIFICATION.md#phase-10-permanent-samples) cover the permanent inventory. Chrome at 360 and 1280 CSS pixels verified document width and footer URL on home, register, login, account, personal cases, manager review and dashboard. Confirmed login-only guidance, displayed values matching the working demo pair, and email-to-password tab order. No production deployment or full accessibility audit. The only application diff is informational markup in AuthForm. Prior authorization evidence below still applies.

## Phase 10 Step 1 offline baseline

17 December 2026, feature/sample-data-ui at 6cb4811. No hosted calls or new authorization evidence. No source, migration or test changes.

| Command | Observed result |
|---|---|
| npm.cmd test -- --reporter=json --outputFile=build/base10.json | 221 passed, zero failed or pending |
| node --test tests/database/diagnostics.test.ts tests/database/report.test.ts | 31 passed, zero failed or skipped |
| npm.cmd run typecheck, npm.cmd run lint, npm.cmd run build | Passed. Existing Vite native configuration warning about the extensionless config import remains |
| node build/check10.mjs | Local one-time document preparation and rehearsal. Twelve unique codes, four per department. Six active cases. Department sums 4 + 3.75 + 3.25 and tool sums 3.5 + 3.75 + 3 + 0.75 + 0 both equal 11 hours. All nine synthetic decisions passed separately from the 252 checks |

The offline rehearsal proposed 12 creates on empty input, 11 creates and one pending review after the first insert, and no actions for complete or subsequently reviewed data. Duplicate code, missing confirmed ID, wrong owner, unverified match and already changed pending review each stopped reconciliation. This checks the procedure only. Live repeatability remains pending.

TC-04 evidence reuse follows [hosted verification](HOSTED_VERIFICATION.md) and [Phase 03 traceability](PHASE_03_TRACEABILITY.md). Git comparisons found migrations unchanged since db6911c. Phase 06 employee model and repository changed in Phase 07 for shared decoding and reads, retaining the owner check. Employee paths and auth match e6aa0cd and the only managerReview addition since then is dashboard.ts. No src, tests or supabase differences against Phase 09 at 6cb4811. Reuse Phase 03 database protections, Phase 06 ownership, Phase 07 manager restrictions and Phase 09 dashboard evidence for unchanged controls. Recheck the final diff before relying on this mapping.

## Phase 09 focused real API results

17 December 2026. Independent review approved with zero material defects. **7/7 live checks passed** in a local Chrome preview against the existing Supabase Free project. See the [time-stamped record](HOSTED_VERIFICATION.md#phase-09-focused-dashboard-verification) for revision checks, exact results and verified cleanup. The one-time ignored harness ran as `node build/real09.mjs preflight` and `node build/real09.mjs run`. Authorization has ended.

1. Manager navigation succeeded. Employee navigation omitted the link and direct access was denied.
2. The empty dashboard displayed the empty message and every expected zero.
3. TC-02 weekly savings were exactly 3.75.
4. Status counts were 1 Idea, 1 Testing, 3 In use and 1 Rejected.
5. Production saved 1.75 hours and Quality 2. All remaining departments showed zero.
6. Tool counts ranked Gemini 3, ChatGPT 2, Claude 1, Copilot 0 and Other 0. Weekly savings were 0, 3.25, 0.5, 0 and 0 respectively.
7. After one Testing case moved to In use, refresh showed 10.75 hours, Quality 9, Gemini 7 and counts 1/0/4/1. Tool frequencies were unchanged.

The live run used 1280 px and six cases. It did not repeat mobile, failure injection, large-page or extensive security tests. The separate 252 automated checks and two-width Chrome results below remain historical offline evidence. No production URL was tested.

## Phase 09 dashboard

2026-12-17, local candidate on `feature/management-dashboard` from `e6aa0cd`. Baseline and final checks ran offline. The dashboard uses the existing verified manager collection and performs no mutations. No hosted operations or database changes.

| Command | Result |
|---|---|
| `npm.cmd test -- --reporter=json --outputFile=build/base09.json` | 201 prior Vitest tests passed. Baseline build and 31 offline diagnostics passed. |
| `npm.cmd test -- tests/managerReview/dashboard.test.ts tests/managerReview/dashboardPage.test.tsx` | 20/20 focused tests, 8 calculation and 12 integration/UI checks. |
| `npm.cmd test -- --reporter=json --outputFile=build/phase09-vitest.json` | 221/221 in 17 files, including every original test. |
| `node --test tests/database/diagnostics.test.ts tests/database/report.test.ts` | 31/31 offline checks. Combined total 252 distinct tests, zero failed or skipped. Focused tests are counted once. |
| `npm.cmd run typecheck`, `npm.cmd run lint`, `npm.cmd run build` | Both TypeScript projects, ESLint and production build passed. Existing Vite warning about the future native config loader and extensionless config import remains. |
| `node build/browser09.mjs` | Isolated Chrome preview passed at 360 × 820 and 1280 × 820. Local ignored harness used a temporary source copy, synthetic configuration, blocked service workers and intercepted every non-loopback browser request. |
| `git diff --check` | Tracked whitespace checks passed. New files also checked during packaging. |

The planned UI test basename matched the calculation test. TypeScript included only the .ts file. Renaming the UI suite to dashboardPage.test.tsx resolved this. Verified both paths with `node_modules\.bin\tsc.cmd --listFilesOnly`.

- TC-01. Verified account links, direct employee denial, signed-out redirect, demotion during a read, replacement session, page concealment, logout and history. An old successful response did not replace the new collection.
- TC-02. Six cases produced 3.75 weekly hours, Production 1.75 and Quality 2. Status counts were 1, 1, 3, 1. Gemini led with three cases and zero savings. ChatGPT and Claude contributed 3.25 and 0.5.
- TC-03. Empty, inactive-only and zero-hour groups, stable ties, 0.1 plus 0.2, carry above safe integer precision and a 16,383-place fraction passed.
- TC-04. Actual repository with synthetic SDK responses exhausted two short case pages and an empty page under one authorized load. Repeated titles and manager-owned cases contributed separately. Chrome navigated from a filtered review to the complete dashboard and refreshed after simulated status, tool and department changes.
- TC-05. Delayed loading, a later page failure, invalid hours, unknown status or tool and unresolved department withheld figures. Retry published complete data. No private values or provider errors appeared.
- TC-06. Chrome verified keyboard focus, personal and review navigation, footer, captions, scoped headers, status and alert feedback, refresh, retry, long decimals and no page overflow. Screen reader audio was not manually assessed.

Security evidence is limited to new offline client checks plus the [unchanged database controls](PHASE_03_TRACEABILITY.md) and [previous real-session verification](HOSTED_VERIFICATION.md#phase-07-live-api-verification). The existing read spans multiple requests and cannot guarantee a transactionally frozen view during concurrent edits. No live dashboard or deployment claims.

## Phase 07 hosted results

Independent code review approved. The owner authorized a bounded real API run on 2026-12-16. See [UTC evidence and cleanup](HOSTED_VERIFICATION.md#phase-07-live-api-verification) for the reviewed revision, role aliases, request outcomes and administrative recovery. The one-time local commands were `node build/real07.mjs` (registration, then stopped at CLI confirmation) and `node build/real07b.mjs` (approved credential renewal, verified login, tests and cleanup). These ignored harnesses are not general test commands. Do not rerun under the spent authorization.

- Verified 4 real identities, 4 cases, 3 distinct authors and 5 departments. Paged GETs reached an empty page. UI filters matched the independent case inventory.
- All 11 negative case probes left the complete snapshot unchanged. Additional author, profile, route and mid-read demotion checks passed. See [Phase 03 security mapping](PHASE_03_TRACEABILITY.md) for unchanged controls outside this run.
- AC-05 passed on the original visible employee editor with a real manager save. The reciprocal open-manager edit preserved an intervening employee title change.
- 18 manager UI conditional PATCH requests returned HTTP 200. Twelve affected one row each. Six stale saves affected zero and showed a conflict. Verified both disjoint orders, exact nullable comparisons and no duplicate requests. Cancel issued no write.
- Live Chrome at 360 and 1280 CSS pixels passed list, filters, keyboard navigation from department to status, refresh and review, initial status focus, keyboard cancel, restored focus, real saves and horizontal fit checks. No deliberate network failures. The four-case cap excluded a live 50-row UI page boundary. Other demotion timings, deleted-case recovery, delayed responses, transport limits, malformed data and invalid input retain earlier offline evidence. No deployment verification was performed.

## Phase 07 local review

### Rejection recovery after case deletion

TC-07 and TC-08. After demotion, deletion and restoration, a failed authorized collection read keeps all three outcomes locked. Once a fresh manager-verified load succeeds, a pre-dispatch refusal or definitive HTTP 414 releases the matching barrier before fingerprint lookup. Neither can have modified the deleted row. Uncertain requests still require reconciliation and remain blocked if the case is missing.

Before correction, npm.cmd test -- tests/managerReview/workspace.test.tsx -t "restores access after" reproduced both rejection failures and passed the uncertain case. After correction, the full commands below passed 201 Vitest tests including all 198 previous names and 31 offline diagnostics (232/232, zero skipped). Typecheck, lint and production build passed. The existing Vite native loader warning remains. Chrome evidence predates this correction.

### Second independent review corrections

229/229 passed, zero skipped. Repeated npm.cmd test -- --reporter=json --outputFile=build/phase07-vitest.json (198 Vitest, all 192 previous names retained), node --test tests/database/diagnostics.test.ts tests/database/report.test.ts (31 offline), npm.cmd run typecheck, npm.cmd run lint and npm.cmd run build. Existing Vite native loader warning remains. The focused npm.cmd test -- tests/managerReview tests/auth/throttle.test.ts run passed 70 before adding two more regression cases.

- TC-08. Tests distinguish cancellation before binding, during SDK preparation and after fetch starts. Only pre-dispatch cancellation proves refusal. The abort listener is removed synchronously before fetch.
- TC-07 and TC-08. Tests cover role loss and restoration, late settlement, unavailable records, different review values between reads and a filtered-out case.
- TC-09. Repeated node build/browser07.mjs with intercepted synthetic traffic at 360 and 1280 px. The new second PATCH fixture returns duplicate confirmations. Keyboard recovery displayed the exact case reference, status and multiline comment outside the active filter. No overflow or additional writes occurred.

#### Session recovery and confidentiality

The editor computes SHA-256 over the case UUID before saving. On confirmed demotion the controller discards the raw identifier, original comparisons and patch, detaches the previous capability and retains only the fingerprint and live outcome in the same account and session. Unmounting clears filters, selections, results and drafts. Nothing is persisted. The fingerprint supports equality matching against high-entropy UUIDs and is neither a credential nor proof of authorization. Someone with candidate IDs can test for a match.

For outcomes requiring reconciliation after fresh manager authorization, match exactly one case in the complete authorized collection and independently reread it. Both reads must agree on identity, status and nullable comment. Missing correlation, inaccessible rows, inconsistent evidence or failed reads keep recovery blocked. A detached response can update only its outcome. Reads started before settlement cannot authorize acknowledgement. A settled result requiring acknowledgement displays current review evidence independently of filters. Unknown or potentially executing writes remain blocked even when observed values match. No mutation is replayed.

### Independent review corrections

All 223 checks passed with zero failures or skips. The full commands below were repeated for 192 Vitest tests and 31 offline diagnostics. Type checking, lint and production build passed. The original 212 checks remain covered. The focused run (npm.cmd test -- tests/managerReview tests/auth/throttle.test.ts) passed 65 before the final inconsistent-read test was added. Browser observations below predate these corrections.

- TC-08. Same-session demotion strips original and intended values. A late completion cannot unlock the restored view. Recheck the case and collection after settlement and acknowledge cleared results. Unknown transmission remains blocked.
- TC-08. A refused bearer prevents fetch. A lost dispatched PATCH remains uncertain.
- TC-07. Plain HTTP 414 reports the URL limit. A 503 keeps protection. Both preserve the full comparison and issue one request.
- TC-07. The SDK test now expects a neutral zero result. Authorized detail and collection reads distinguish missing rows, changed intended fields and unexplained zeros. Inconsistent observations require another refresh.

### Original candidate

Branch feature/manager-review based on 2f7086b. The owner approved the specification and plan. Local implementation is ready for independent review. No external calls to hosted services, database changes, dependency installation or publication. Additional cost $0.

| Check | Observed result |
|---|---|
| Baseline npm.cmd test and npm.cmd run build | 135/135 Vitest in 12 files and successful production build |
| node --test tests/database/diagnostics.test.ts tests/database/report.test.ts | 31/31 offline diagnostics before and after implementation |
| npm.cmd test -- --reporter=json --outputFile=build/phase07-vitest.json | 181/181 Vitest across 15 files. All 135 prior tests retained. No failed or skipped tests |
| npm.cmd run typecheck and npm.cmd run lint | Both TypeScript projects and ESLint passed |
| npm.cmd run build | Production build passed. Existing Vite future native loader warning about the extensionless config import remains |
| node build/browser07.mjs | Isolated synthetic Chrome preview passed at 360 × 820 and 1280 × 820 |
| node build/browser06.mjs | Employee mobile and manager desktop personal workspace regression checks passed |
| git diff --check | Tracked whitespace checks passed. No formatter script configured |

Total 212 distinct automated checks (166 baseline plus 46 new). Targeted suites and browser observations are separate from this count. The final JSON file list was compared against each .test.ts and .test.tsx under tests/managerReview. Each was executed once with nonzero assertions. model.test.ts passed 7, repository.test.ts passed 21 and workspace.test.tsx passed 15. The other three additions are one session lifecycle and two matching/mismatching transport tests under tests/auth. Existing fixture extensions account for bound profile requests and the new manager capability.

### Phase 07 evidence map

- TC-01, TC-08 — Employee denial, bound author and case requests, profile loss, same-session recovery, delayed completion, account switch, pagehide and bearer mismatch. Chrome used a simulated role demotion on refresh. An idle administrative change is detected on verification, not continuously.
- TC-02, TC-03 — SDK requests against stubbed fetch with 58 cases, authors and departments in short pages, precise hours and tied timestamps. Invalid order, loops, incomplete names and response failures fail closed. Intersections, changing selections and removal covered.
- TC-04, TC-07 — Review-only conditional PATCH, null versus literal text, punctuation, clearing, disjoint changes, affected-row conflicts, disappearance, cancellation and failed refresh. An abort, timeout or unknown server error keeps writes blocked even after matching reads. A terminal but malformed representation requires fresh matching reads and acknowledgement. No automatic replay. The barrier is in memory for same-session re-verification. It does not guarantee cross-tab or full document reload idempotency.
- TC-05 — Pending real employee form plus authenticated manager write. The owner used SQL simulation in Phase 06.
- TC-06 — Reuse [Phase 03](PHASE_03_TRACEABILITY.md) SEC-01–07 for the unchanged anonymous and two-employee restrictions, limited author lookup, immutable ownership, protected reviews and foreign manager business/delete denials. New RPC pagination, conditional writes, real concurrent conflicts and any uncovered probes require [separate authorization](../tests/managerReview/verification.md). Offline tests do not verify database enforcement.
- TC-09 — The local ignored browser harness used a disposable preview copy with a synthetic key fingerprint, intercepted non-loopback requests and blocked service workers. Keyboard checks covered signed-out redirect, filters, cancel, saving both fields, focus after the last match disappeared, exact text, multiline markup, no page overflow, reload and demotion. The Phase 06 harness used the same isolation model. No browser credentials or traces are needed in the evidence.

Limitations include non-snapshot collection reads and transport limits on exact original-comment predicates. Do not log filter URLs or use sensitive data. The [acceptance checklist](ACCEPTANCE_CHECKLIST.md#phase-07-local-review) records pending criteria.

## Phase 05 — Regression and production routing, 2026-12-16

Revision b92c40f664ffbda39205b0c204bfbd8f6ff5bdd1. While capacity reinspection was temporarily blocked, offline checks were started early. The owner then explicitly reauthorized fresh dashboard reads. Hosted operations followed the capacity gate. No application change followed regression.

### TC-08 offline

Used git archive HEAD and tar extraction in ignored build/phase05-offline. Copied existing node_modules via robocopy /E /XJ without installs. No private environment file or configured frontend credentials. npm_config_offline=true. Node 26.15.0, npm 11.21.3, Vitest 5.1.2, Vite 8.4.2.

| Command or check | Outcome | Exit |
|---|---|---|
| npm.cmd ls | dependency tree valid | 0 |
| npm.cmd test | 9 files, 79 passed (5 app and 74 auth by suite composition) | 0 |
| node --test tests/database/diagnostics.test.ts tests/database/report.test.ts | 31 passed, 0 skipped | 0 |
| npm.cmd run typecheck | both TS projects passed | 0 |
| npm.cmd run lint | no lint errors or warnings | 0 |
| npm.cmd run build | 76 modules, dist generated | 0 |
| Get-FileHash on public/_redirects and dist/_redirects | SHA-256 equal | matched |
| node check.mjs | Vite preview API on loopback only, home and unknown route direct and reload, Return home passed | 0 |

110 passed, 0 failed, 0 skipped. The first wrapper stopped on Vite stderr (PowerShell exit 1, no complete test result). The completed run captured native exit codes. Vite warns about the extensionless config import with the future native loader. No warning suppression or source edits. Existing Playwright Core and Chrome 158.0.8127.109 ran an isolated temporary harness. Local preview ended 17:04:23 UTC with 15 allowed requests, zero blocked and no page errors.

### TC-03 live

One signed-out ephemeral Chrome context, service workers blocked, node check.mjs live exit 0 at 17:04:51 UTC. HTTPS production origin only. GET allowlist limited to the six paths, static assets and favicon. The harness counted 51 allowed requests and 17 blocked attempts, with no page errors. Blocked URLs were not logged. Results cover rendered headings and final paths under this filter, without continuous frame inspection or authenticated API validation.

| Original path | Direct document / reload | Rendered result both times |
|---|---|---|
| / | 200 / 200 | AI Use-Case Tracker |
| /login | 200 / 200 | Log in |
| /register | 200 / 200 | Create account |
| /account | 200 / 200 | /login, Log in |
| /manager | 200 / 200 | /login, Log in |
| /phase05-missing | 200 / 200 | Page not found, Return home reached / |

For protected reloads the harness restored the original path in browser history before reload. Refresh fetched the protected URL. No account actions. See [hosted evidence](HOSTED_VERIFICATION.md), [capacity and recovery](DEPLOYMENT.md) and [acceptance mapping](ACCEPTANCE_CHECKLIST.md).

### Routing evidence limits for independent review

The original run alone left AC-03 partial. The 51 eligible requests stayed below 65, so all 17 aborts failed the method, origin or path test. Their methods, destinations, types and timing were never recorded. Same-origin GETs for the six paths, /assets/ prefix and /favicon.ico qualified. Any attempted cross-origin Supabase call would have been aborted. No count can be assigned to that category. Service workers were separately disabled. Successful rendering does not prove every resource loaded. Blocking could affect session resolution or error handling.

The test asserted initial document status, visible final heading, final URL and no page errors. It did not observe [data-private] or protected headings throughout navigation. A missing session leads to signedOut in the controller, but the run did not log its execution path. No disclosure was established or excluded. Additional checks require fresh capacity and separate approval.

### Supplemental TC-03 — PASS within the approved signed-out scope

Completed 2026-12-16T17:16:36.116Z in fresh Chrome 158.0.8127.109 after the [capacity check](DEPLOYMENT.md). Local controls with node supplement.mjs detected same-task insertion and removal of a private section, manager heading and verified-role paragraph while ignoring a public account link. One authorized node supplement.mjs approved-live run exited 0.

| Stage | Protected URL | Entry | Protected document | Final login | Protected markers | Requests |
|---|---|---|---|---|---|---|
| 1 | /account | Direct | 200 | /login 200 | None | 8 |
| 2 | /account | Reload | 200 | /login 200 | None | 8 |
| 3 | /manager | Direct | 200 | /login 200 | None | 8 |
| 4 | /manager | Reload | 200 | /login 200 | None | 8 |

Reload restored the original URL using history.replaceState before browser reload. Each protected document showed redirect status and each destination showed Log in. A pre-script MutationObserver checked added and removed nodes, attributes, text and live DOM, draining records at pagehide. Each protected document reset the previous observation and recorded its own path. Login observation continued through the heading plus 550 ms. All eight documents reported early installation and 36 mutation records each.

Markers came from AuthenticatedLayout.tsx, Account.tsx and Manager.tsx: data-private, role panel, account, manager and denial headings, protected paragraphs and secondary logout button. Public links alone do not qualify. No matching insertion was observed. This covers known React DOM markers during initialization and redirection, without pixel-level inspection or claims about other builds, authenticated states or database authorization.

All 32 requests were same-origin GET with HTTP 200 (8 documents, 16 scripts, 8 stylesheets). No failed or blocked requests, Supabase traffic, write attempts or unexpected JavaScript errors. The 40-request ceiling was not reached. Routing interception disables cache and service workers were disabled. No request was denied that could alter observed behavior. The original 17 aborts remain unattributed. The external review ZIP contains both scripts and ac03-results.json with sanitized stage-level evidence. No repeat authorized.

### Step 8 handoff

Review the complete working diff including new spec, plan and deployment record against the merge revision. Review evidence attribution, browser filter limitations, scoped credential scan, SQL counts and future publication costs. The review outcome is recorded below.

### Independent review — 2026-12-16 — CHANGES REQUIRED

- P1 initially identified missing switch-state and timezone evidence. No hosted reads or production reruns during corrections.
- P2: The earlier nine-file package was reported to have 560 insertions and 15 deletions. The reviewed patch SHA-256 was `54b659c00d2c3958e3c92b0663025aaf93a204d3132f41e1dd7f1cd33ef99dd9`. Before corrections it matched the working tree byte for byte (6 modified, 3 new, 581 insertions, 15 deletions). Supplemental AC-03 documentation increased TEST_REPORT.md from 46 to 63 insertions and DEPLOYMENT.md from 65 to 69. This explains the reported difference of 21 insertions. Checklist and status wording changed without changing their line totals. These counts identify the earlier versions, not the corrected patch.
- AC-03 accepted within the documented signed-out scope: 4/4, 32/40 requests, 32 HTTP 200, zero blocked, failed, JavaScript errors, protected markers or Supabase requests. No broader security claim.
- AC-07 and Step 8 were open at first review. The administrative recheck alone did not close P1. AC-03 evidence was compared offline without rerunning tests.

### Review follow-up — 2026-12-16

P1 resolved. AC-02 and TC-02 accepted with the [documented timestamp limitation](DEPLOYMENT.md). ChatGPT independently inspected both owner-supplied provider screenshots. Confirm email was OFF. Netlify displayed December 15 at 22:44 without a timezone. The owner accepted that omission for this release. AC-07 and Step 8 then awaited second independent review. No new hosted or regression tests.

### Second independent ChatGPT review and owner acceptance (2026-12-16)

APPROVED WITH ONE NON-BLOCKING OBSERVATION. Zero blockers. The owner accepted the implementation and review decision. P1 and P2 resolved. AC-02 accepted with the release-specific publication timezone limitation. AC-03 passed within the documented signed-out scope. AC-07 and TC-09 review approved. Step 8 and Phase 05 remain open. Explicit local commit authorization is pending.

Reviewed baseline `b92c40f664ffbda39205b0c204bfbd8f6ff5bdd1`, nine documentation files (six modified, three new), 620 insertions and 17 deletions. Approved patch SHA-256 `96b5344a039a11273b8ce3f4d5059392073572d10176671c7f0fa0abbd0fe390`. Approved ZIP SHA-256 `43ad0a31828258bc03e51209b243ff36ec2808b04e01f82cb0ceee12bfa5cc92`. This acceptance record postdates that snapshot.

OBS-01 (historical provenance): the retained original patch has 548 insertions and 15 deletions. The reported 560/15 intermediate package was not independently reproduced. The 581/15 and 620/17 patches were independently verified.

Earlier phase reports below retain their original statuses.

## PR #3 corrections | 2026-12-15

At 8c76446, npm.cmd test passed 66 existing cases and npm.cmd run build passed. Adding five reproductions before changing source produced three unexpected manager restorations and two duplicate HTTP submissions. Verification cleared the logout target before a fallible read. The no-target path restarted verification without recording intent. The pinned auth-js fetch adapter constructs AuthApiError without response headers.

The owner approved publication on feature/authentication. Second independent review pending.

Five reproductions failed at 8c76446. P1 restored manager access in three cases because a failed verification lost the logout target. Recovery now retains the last hash or blocks an unknown target until deliberate recovery. P2 allowed two immediate submissions for each Retry-After format because SDK errors omitted headers. The fetch adapter now shares the delay across login and registration. Durable recovery needs browser storage. A missing or inaccessible header gives no reliable wait estimate. The 13 added regressions bring local results to 110/110. Hosted evidence predates both fixes.

- npm.cmd ls, npm.cmd test (79/79 across nine files, including 74 auth cases), npm.cmd run typecheck, npm.cmd run lint and npm.cmd run build passed. Existing future Vite native loader warning remains.
- node --test tests/database/diagnostics.test.ts tests/database/report.test.ts passed 31/31 offline. Total 110 passed. No database authorization rerun.
- node build/verify03.mjs, node build/recheck04.mjs and node build/cache04.mjs passed in Chrome. Local operator scripts use loopback and synthetic interception. Dev and preview checked unknown-target logout, another tab, reload, login throttling and disabled registration alongside existing navigation and logout checks. Persisted history restoration had no private element. Invalid configuration made zero API requests.
- git diff --check, environment exclusions, blank template and credential pattern review cover repository candidates and dist. git hash-object supabase/migrations/20261213000100_foundation.sql matches main blob af1558c11a45cfaf112c48e59846c83ffe8f21b4. No migration changes.
- Previous Step 6 evidence applies to the earlier tree only. No new hosted verification recommended for these client-side failure paths. The synthetic responses do not establish whether production exposes Retry-After to browsers. No intentional hosted throttling.

## Phase 04 Step 7 | 2026-12-15

**Historical pre-correction baseline.** [Full matrix](PHASE_04_TRACEABILITY.md) and [technical review](PHASE_04_CLOSURE.md). Earlier entries below are historical checkpoints. The approved Step 6 record is now in [hosted verification](HOSTED_VERIFICATION.md).

### Fresh local evidence

- npm.cmd ci --offline --no-audit --no-fund installed 209 packages from cache. npm.cmd ls passed. npm.cmd run test passed 66/66 across eight files (five public application tests and 61 authentication tests). node --test tests/database/diagnostics.test.ts tests/database/report.test.ts passed 31/31. Total 97 passed, zero failed or skipped. Step 5 had 96. The added regression is tests/auth/registration-error.test.tsx.
- That test renders the application using the real SDK against a mocked HTTP 500 at a synthetic destination. It verifies one POST, explicit uncertainty, Reload guidance and absence of the supplied internal diagnostic, raw provider code and account view. No repeated hosted registration.
- npm.cmd run typecheck, npm.cmd run lint and npm.cmd run build passed. Vite 8.4.2 transformed 75 modules. Built SPA fallback matched `/* /index.html 200`. Strict compiler settings unchanged. See the technical review for the loader warning and WebAuthn declaration. No standalone formatter configured.
- Fresh Chrome checks via node build/verify03.mjs, node build/auth04.mjs and node build/cache04.mjs passed. The first covers the credential-free application. In an isolated copy only, a synthetic fingerprint and intercepted API responses exercised dev and preview. Unsafe settings made zero API calls. Each simulated run had 31 intercepted requests. Home, footer, unknown paths, registration, rejected and valid login, account, employee denial, role recheck, refresh, tab logout, failed logout through Back/Forward/reload, storage refusal, 320px layout, enlarged text, keyboard focus and validation alerts were checked. With real back-forward cache enabled the private element was absent on persisted pageshow before verification. These operator scripts and screenshots are local aids. The durable tests and observations are the review evidence.
- Reviewed tracked changes and untracked candidates against main, git diff --check, ignore rules and empty template. Pattern scans of repository candidates and built assets found no matching credentials. Synthetic invalid settings were absent from inspected served responses, assets, maps and diagnostics. Scans are bounded to these inputs and patterns.
- Read-only Supabase verification reconfirmed the sole foundation migration, configuration, policy and permission scope, five seed pairs and clean inventory. No new hosted mutation tests or workflow executions. See [hosted record](HOSTED_VERIFICATION.md). The prior five hosted groups are not included in 97.

## Phase 04 authentication through Step 5 | 2026-12-15

Local review only on feature/authentication from db6911c15a294d74ace0f82feb4f8ce31380b568. Preserve the approved specification and plan unchanged. This section records implementation progress separately. No hosted authentication tests, accounts, writes, CI execution, publication or deployment. Additional cost $0.

### Evidence

- Baseline npm test 5/5 and npm run build passed. After reclassifying the pinned SDK, npm ci --offline --no-audit --no-fund installed 209 packages. npm ls passed. npm test passed 65/65 in seven files including the five retained public checks. node --test tests/database/diagnostics.test.ts tests/database/report.test.ts passed 31/31. No failures or skips on the final runs. These 96 local tests do not establish database authorization.
- npm run typecheck, npm run lint and npm run build passed. No change to strict settings. auth-js 2.120.0 has a WebAuthn declaration conflict with TypeScript 6. A scoped serialization overload in src/auth/webauthn.d.ts addresses TS2430 without disabling declaration checking. Revisit on SDK upgrades. Vite warns about the extensionless configuration import under a future native loader. Current builds pass. No separate formatter configured.
- During development the initial tests used a Promise helper above the TS target, counted a prior subscription and omitted the origin mock. Replaced the helper, checked disposal before simulating StrictMode remount and supplied the synthetic origin. No existing tests removed.
- Local Chrome operator scripts are ignored artifacts. node build/verify03.mjs checked credential-free development and preview. node build/auth04.mjs exercised an isolated copy on 5461 and 4461 with a synthetic test fingerprint replacing the approved one only in the copy. Browser traffic to the API was intercepted and answered locally. Both modes passed, with zero API calls for unsafe settings and 31 intercepted requests per simulated run. No test mode in application code. node build/cache04.mjs enabled actual Chrome back-forward caching. A persisted pageshow observed no private view before revalidation.
- Invalid synthetic key checks covered served responses, generated JavaScript, assets, source maps, browser console and operator output. Local secret pattern checks cover repository candidates and credential-free dist. These checks cannot exclude every possible secret format. No public or private environment values were written to the template. Migration and database enforcement unchanged.
- No screen reader or live provider behavior is certified. Browser checks cover focus, labels, alerts, masking, keyboard and layout. The screenshots in ignored build/review04 use only synthetic views.

### Local traceability

Each row describes local evidence only. The right column explicitly reserves live outcomes. See the approved [matrix](../_plans/authentication.md#requirement-traceability) for full many-to-many relationships.

| Scenario | Local evidence and covered identifiers | Live evidence remaining |
|---|---|---|
| TC-01 | PASS. config.test.ts and unsafe dev/preview probes. FR-01, SEC-01, EC-07, AC-01 | Approved key with real Auth |
| TC-02 | PASS. validation.test.ts and forms.test.tsx check five pairs, metadata, required inputs, password and stale UUID. FR-03, FR-04, SEC-03, SEC-05, EC-01, AC-02, AC-03 | Current server validation |
| TC-03 | Hosted NOT RUN. Simulated signup reached account and verified metadata. FR-05, FR-06, SEC-03, SEC-05, EC-02, AC-02, AC-03 | Real signup, duplicate, invalid input and persisted profile counts |
| TC-04 | PASS. client and forms tests cover opaque rejection, duplicate, missing session and uncertainty. FR-06, FR-08, EC-02, EC-03, AC-03, AC-08 | Reconcile any real ambiguous result |
| TC-05 | PASS locally. Client tests compare generic errors. Chrome simulated failed then successful login. FR-07, AC-04 | Valid, wrong password and unknown email |
| TC-06 | PASS locally. Chrome reload, successful logout, second tab and protected direct entry. FR-09, FR-11, FR-12, SEC-04, EC-06, AC-05 | Real restoration, logout and independent context |
| TC-07 | PASS. session.test.tsx covers deferred callbacks, cleanup, changed identity, expiration, renewal and delayed responses. FR-09, FR-12, SEC-04, EC-04, EC-05, AC-05, AC-07 | No live expiry manipulation |
| TC-08 | PASS locally. routes tests and Chrome cover metadata, employee denial, manager admission and demotion on visibility. FR-10, FR-11, SEC-03, SEC-04, SEC-05, AC-06 | Real role transitions and independent checks |
| TC-09 | PASS. Client and route tests cover missing, multiple, unreadable, mismatched and invalid profiles. FR-10, SEC-04, EC-03, EC-05, AC-07 | Never corrupt hosted profiles to simulate failure |
| TC-10 | PASS. Forms, session and browser checks cover duplicate submission, timeout, blocked storage, throttling, logout failure before/after local removal, replacement session, Back, Forward and reload. FR-08, FR-12, SEC-02, SEC-04, EC-06, EC-07, EC-08, AC-04, AC-08 | No deliberate live outage |
| TC-11 | PASS locally. Chrome keyboard Tab, Enter, first-error focus, four alerts, 320px, enlarged text and desktop screenshots. FR-02, FR-13, AC-09 | Manual assistive technology review recommended |
| TC-12 | PASS locally. Existing public tests, browser navigation, nested recovery, footer, SPA fallback, regression, Git and asset checks. FR-01, FR-02, FR-13, SEC-01, SEC-02, SEC-05, AC-09, AC-10 | Step 6 fixture reconciliation and cleanup |

Local Steps 1 through 5 complete for review. Step 6 and final Step 7 acceptance remain open. No full Phase 04 acceptance claimed.

# Phase 03 verification report

## Step 7 regression and read-only review, 2026-12-15

**Passed for technical review.** See the [matrix](PHASE_03_TRACEABILITY.md) and [closure gates](PHASE_03_CLOSURE.md). Entries below Step 7 record earlier checkpoints. Previous failures, permissions and pending actions are historical.

### Local regression

Clean git archive of b206c1622897a64bf3925687187f0aad9d8fd18b in build/closure03 without frontend settings. Step 7 documentation reviewed separately. Node 26.15.0 and npm 11.21.3. Commands from the extracted root on Windows:

~~~text
npm.cmd ci --no-audit --no-fund --prefer-offline
npm.cmd ls
npm.cmd test
node --test tests/database/diagnostics.test.ts tests/database/report.test.ts
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run build
node ../verify03.mjs
~~~

209 packages installed. Dependency tree valid. Application 5/5 and database diagnostics/reporting 31/31 passed. TypeScript, ESLint and production build passed (19 modules). The local Chrome harness is an ignored operator aid. In Vite development (5411) and production preview (4411), the home heading, keyboard focus and footer destination, direct nested unknown path and reload, Return home and history Back/Forward passed without external calls or console/HTTP errors. Built _redirects contains exactly `/* /index.html 200`. Local fallback only.

From the repository root, build/phase03-lint/actionlint.exe .github/workflows/database-verification.yml and Git Bash bash -n tests/database/ci.sh passed. Reviewed git diff main, git diff --check main, untracked documents, git check-ignore and blank .env.example. Local pattern scan covered tracked and candidate content, branch revisions, clean distribution and available assertion evidence for key formats, credential-bearing URLs and populated frontend variables. No detected credentials across 53 repository candidates, 87 distinct branch blobs and 12 build or evidence files. Pattern checks cannot rule out every secret format.

### Final hosted snapshot

CLI 3.6.0 orgs list and projects list confirmed AI Use-Case Tracker / ai-use-case-tracker, ljeazwtczjdmlegroeha, healthy Frankfurt eu-central-1, PostgreSQL 17.12. Free Nano is based on owner Dashboard confirmation for that reference. CLI inventory does not independently attest billing. No billable operation, CI execution or fixture creation.

Used explicit --remote=ljeazwtczjdmlegroeha for db query --read-only against migration history, catalog, privilege predicates and counts, including --file tests/database/catalog.sql. Only 20261213000100_foundation.sql is applied. SHA-256 847B3668178A196C0E04544883A6640DEF0502CD762C57BB11FF8884791294FE matches the CI file. All 60 recorded statements match in order after stripping separators and surrounding whitespace. The checksum is of the source file.

- Public settings GET confirmed email/password signup enabled, auto-confirm enabled and anonymous sign-in disabled. Data API serves public alone. Requests for auth, graphql_public and tracker_private returned 406/PGRST106. Anonymous departments returned 401. GraphQL returned 404.
- Three postgres-owned RLS tables, 18 columns, ten policies, 16 constraints, eight indexes, four enabled triggers and five application functions matched expectations. All 19 read-only RPC predicates passed. No unexpected privilege changes.
- No anonymous table grants. Authenticated clients may SELECT each table and DELETE use_cases subject to policies. INSERT permits title, problem, ai_tool, department_id and hours_saved_per_week. UPDATE also permits status and manager_comment subject to review guards. The invoker case_authors RPC has no caller-supplied identity.
- tracker_signup inserts only profiles.id, full_name and department_id. tracker_lookup reads profiles.id, full_name, role and use_cases.user_id. Both are restricted NOLOGIN, NOINHERIT, NOBYPASSRLS roles with no direct auth schema usage or authenticated membership.
- [Original seeds](registration-departments.json) matched by UUID and name (Production, Quality, Logistics, Finance, HR). Auth users, profiles, use_cases, sessions and unrevoked refresh tokens each counted zero.
- db advisors --type all --level info reported zero security findings and seven auth_rls_initplan warnings. The four earlier unused-index observations did not recur. No changes made.

## Step 6 hosted verification and cleanup, 2026-12-15

The owner authorized testing on the dedicated Free project ljeazwtczjdmlegroeha, manually promoted only the fictional candidate and confirmed the change. Administrative reads independently matched the private inventory, employee/employee/manager roles and zero cases or sessions. All 60 stored migration statements matched the tested source apart from statement separators and surrounding whitespace. No schema, migration, policy, index or frontend edits. No paid resource or Actions run. Additional cost $0.

The isolated hosted harness ran setup once and verify once via Node with private stdin. Ordinary API tests used only the public publishable key and real user sessions. Admin CLI queries were separate. The harness checked the fixed HTTPS origin instead of the CI loopback configuration. No automatic retries. A clean archive ran npm ci, node tests/database/gate.ts a quality (including npm ls, five app tests, lint, typecheck, build, diagnostic tests, scans and SPA fallback) and node ../verify03.mjs (Chrome dev and preview navigation, footer and reload). TC-11 here covers only the approved Step 6 regression scope.

| Test | Automated hosted | Other applicable passes | CI only |
| --- | ---: | ---: | ---: |
| TC-01 | 0 | 47 | 10 |
| TC-02 | 396 | 1 | 4 |
| TC-03 | 74 | 17 | 5 |
| TC-04 | 504 | 5 | 5 |
| TC-05 | 577 | 0 | 0 |
| TC-06 | 82 | 0 | 0 |
| TC-07 | 525 | 0 | 0 |
| TC-08 | 972 | 0 | 0 |
| TC-09 | 616 | 0 | 0 |
| TC-10 | 424 | 0 | 0 |
| TC-11 | 0 | 12 | 0 |
| TC-12 | 25 | 11 | 5 |
| Total | 4,195 | 93 | 29 |

### Evidence and scope

- 74 setup and 4,121 verification results had unique matching starts and terminals. 4,195 PASS, zero FAIL, BLOCKED or NOT RUN. This is assertion coverage, not the number of HTTP calls. Six distinct logins, five creations, 18 edits/reviews, four filter combinations, two forbidden schema checks, ten successful author reads and five owner deletions. Three valid and eight rejected registrations were reconciled. The two employees shared a name and department. The manager could review foreign rows but could not change foreign business fields, transfer ownership or delete them.
- All 165 denial snapshots matched independently, including 11 filtered HTTP 200 outcomes with empty rows and zero count. Three separate metadata attempts left profile roles unchanged. Anonymous, invalid-session and private RPC checks passed. All authorization evidence was collected before administrative removal.
- CI run 49605699566 contains 4,313 IDs per environment and four shared comparisons (8,630 results). The per-ID crosswalk in ignored build/hosted-assertions.csv covers 4,317 distinct IDs. Both baselines matched all 4,195 recorded statuses, HTTP values, codes and persistence states. Six configuration contract labels differed for hosted stage, target and publishable-key validation. No business assertion was relaxed.
- The other 93 are operator-reviewed evidence mappings, not additional API test emissions. They comprise 79 catalog, configuration, process and reconciliation checks, two owner promotion checks and 12 local quality checks. Total applicable PASS 4,288, FAIL 0, BLOCKED 0, NOT RUN 0. The other 29 IDs are inapplicable here: 7 CI startup/runtime, 3 disposable identity SQL simulations, 4 rollback-only duplicate constraint checks, 10 local configuration checks, 1 stack teardown and 4 two-copy comparisons. No hosted resets or simulated authentication. The separate hosted comparison used the recorded CI contracts, catalog expectations and real outcomes.
- CLI 3.6.0 migration list, config diff, logs, db query --read-only (including tests/database/catalog.sql and 19 RPC privilege predicates), public API probes and db advisors --type all --level info supplied operator evidence. The local crosswalk was reconciled using node build/hosted-check/audit.mjs --final. Its operator evidence was entered from observed checks. No passwords, tokens, fixture emails or account UUIDs are required for that comparison.

### Cleanup and deferred performance

All five inventoried cases were removed by their owners. All six sessions signed out. Two initial administrative commands failed before mutation. A controlled two-column SELECT confirmed the Windows CLI shim received only the first line of a multiline argument. Use a single-line statement or a reviewed file on Windows. After fresh reconciliation, guarded single-line commands demoted exactly the temporary manager and removed only the three accounts matched by UUID and email digest. Returned IDs matched the inventory. Final read-only checks confirmed zero Auth users, sessions, unrevoked refresh tokens, profiles and cases. All five department IDs and names matched the original file. The private inventory and Windows-encrypted password seed were removed.

Security advisor returned no security findings. Defer the seven Auth RLS Initialization Plan warnings listed in the migration report. The four original unused-index notices are also deferred for workload review and were absent from the final scan. No index or policy was changed. Step 6 is ready for review. Step 7 and Phase 04 have not started.

## Step 6 hosted migration, 2026-12-15

The owner authorized exactly 20261213000100_foundation.sql on ai-use-case-tracker (ljeazwtczjdmlegroeha). Owner-confirmed Free Nano. Frankfurt, ACTIVE_HEALTHY, PostgreSQL 17.12. No paid actions or CI execution. Only public exposed. Email and registration enabled, automatic confirmation enabled, anonymous sign-ins disabled. Preflight found no public relations or routines, Auth users, tracker roles, private schema or remote versions. Both copies matched Git b206c1622897a64bf3925687187f0aad9d8fd18b and SHA-256 847B3668178A196C0E04544883A6640DEF0502CD762C57BB11FF8884791294FE.

Supabase CLI 3.6.0 used the isolated workdir and explicit --remote=ljeazwtczjdmlegroeha. Repeated migration list and db push --dry-run --skip-vault showed only the authorized file. Rechecked history and hash, then ran db push --skip-vault --yes once. Exit 0. Both histories now contain exactly 20261213000100. No extra seed or role files. Never reapply the foundation file.

- db query --read-only --file tests/database/catalog.sql and targeted SELECT checks confirmed 3 postgres-owned RLS tables, 18 columns, 10 policies, 16 validated constraints, 8 valid ready indexes, 5 fixed-path functions and 4 enabled triggers (tracker_registration, a_business, b_review, z_timestamp). All five department UUID/name pairs matched registration-departments.json. Zero Auth users, sessions, profiles and cases.
- No anon table or column grants. Authenticated has SELECT on three tables, DELETE on use_cases, INSERT on five business fields and UPDATE on those plus status and manager_comment, subject to RLS and triggers. No residual client TRUNCATE, TRIGGER, REFERENCES or MAINTAIN. Restricted roles cannot log in, inherit, bypass RLS, replicate, create roles or databases, or access auth directly. Signup has only the three profile insert columns. Lookup reads profiles.id/full_name/role and use_cases.user_id.
- Public invoker and private tracker_lookup definer case_authors permit authenticated execution. The latter checks the stored manager role and existing case authors. Only postgres and tracker_lookup can execute the postgres-owned private UUID definer. Anonymous GET returned 401 for all tables and case_authors. The public identity route returned 404. Private, auth and graphql_public schema requests returned 406 PGRST106.
- issues --type all --severity info and db advisors --type all --level info reported no security or health findings. Seven performance warnings concern repeated Auth evaluations in departments_read, profile_read, active_profile, case_read, case_insert, case_delete and case_update. Four unused-index notices concern profiles_department, cases_by_author, cases_department and cases_status. No policy or index changes made.
- Authenticated employee/manager API behavior, actual registration, promotion, persisted-state checks and cleanup remain untested on hosted infrastructure. Await separate approval.

## Step 6 hosted preview, 2026-12-15

Owner-provisioned Free Nano project ai-use-case-tracker, ljeazwtczjdmlegroeha, eu-central-1. CLI 3.6.0 reported one project, ACTIVE_HEALTHY, build 17.12.0.002. Organization inventory does not return billing tier. Owner Dashboard evidence supplies the Free plan. No billing changes or new Actions runs.

Used orgs list, projects list, isolated config validate/diff, config push (only auth.email.enable_confirmations changed from true to false), config diff again, db query --read-only, migration list, db push --dry-run --skip-vault and migration list again. All hosted commands targeted --remote=ljeazwtczjdmlegroeha where supported. No remote migration version before or after. Only 20261213000100_foundation.sql pending, no extra roles or seeds files. Hash and Git blob match b206c16. The SQL file itself defines the application roles and seeds. CLI issues completed security, performance and health checks with zero findings. Dashboard UI messages were not directly observed.

See [hosted verification evidence](HOSTED_VERIFICATION.md) for permissions, API differences and remaining gates. No fixture creation, live migration, credential files or frontend changes.

## Fifth controlled execution, 2026-12-15

[Run 49605699566](https://github.com/goranppmk/ai-use-case-tracker/actions/runs/49605699566), job 152760903243, attempt 1, revision b206c1622897a64bf3925687187f0aad9d8fd18b passed. One feature push and one execution. Main remained c262180dbd4b32e7e833eb63943596641a848660. The temporary variable was deleted after startup and the empty list rechecked. No artifacts. The 17:42:20 to 17:44:53 UTC job used 153 seconds. Reserve three included minutes, twelve cumulative, zero additional cost.

Local checks passed with node --test tests/database/*.test.ts (31), npm run typecheck, npm run lint and node tests/database/gate.ts a quality and b quality (npm ls, five Vitest tests per copy, lint, typecheck, build, diagnostics, credential scans and fallback). Git Bash -n tests/database/ci.sh, build/phase03-lint/actionlint.exe, git diff --check and PowerShell credential scanning across 54 files passed. No pending owner runs before push.

| Test | A passed | B passed | Shared passed |
| --- | ---: | ---: | ---: |
| TC-01 | 57 | 57 | 0 |
| TC-02 | 401 | 401 | 0 |
| TC-03 | 96 | 96 | 0 |
| TC-04 | 514 | 514 | 0 |
| TC-05 | 577 | 577 | 0 |
| TC-06 | 82 | 82 | 0 |
| TC-07 | 525 | 525 | 0 |
| TC-08 | 972 | 972 | 0 |
| TC-09 | 616 | 616 | 0 |
| TC-10 | 424 | 424 | 0 |
| TC-11 | 12 | 12 | 0 |
| TC-12 | 37 | 37 | 4 |

All 8,630 unique assertion IDs and contracts independently reconciled against the manifest from ignored build/results-49605699566.jsonl. Zero failed, blocked or missing. Verified with gh run list --commit, gh run view 49605699566 --log, job and artifact metadata, gh variable list and git ls-remote.

Both migrations ran as non-superuser postgres with auth USAGE and no grant option. All 22 RPC boundary checks per copy passed. Direct auth access stayed denied for tracker_lookup. All 20 authenticated author reads returned HTTP 200 with correct counts and rows. Anonymous denial (42501), forged argument and direct helper route denial (PGRST202), private schema exclusion (PGRST106), empty and malformed subject handling passed. All 330 denial snapshots were unchanged. Catalog, limits, setup and verification evidence matched. Both stacks were removed after owner deletions, demotion, fixture removal, empty users/profiles/cases/sessions, seed checks and inventory removal. Step 5 passed. No hosted verification or Step 6 authorization.

## Fifth controlled preflight, 2026-12-15

The owner approved the private UUID helper, conditional commit, temporary SHA, feature push and one execution. Historical fourth-run results and status are included. See SECURITY.md for the privilege boundary. The manifest requires 4,313 results per environment plus four shared comparisons. Each copy requires 165 denials including a direct identity RPC attempt, 183 counted verification probes and an author-list check when the first employee loses their last case. The prior nine minutes plus the 45-minute limit reserve 54 included minutes ($0.324 against the previously confirmed $12 with no payment method). No hosted changes.

## Fourth controlled execution, 2026-12-15

[Run 49603351919](https://github.com/goranppmk/ai-use-case-tracker/actions/runs/49603351919), job 152752401329, attempt 1, commit d540ffb52b046b6c444b2dd8fe76a807cfe0d0eb failed. One matching run. Remote main stayed at c262180dbd4b32e7e833eb63943596641a848660. SHA variable removed and empty list rechecked. No artifacts. Job ran 17:31:12 through 17:33:43 UTC. Reserve three minutes, nine cumulative, zero additional cost. Verified with gh run list --commit, gh run view 49603351919 --log, gh variable list, artifact metadata and git ls-remote.

Each environment independently produced the following results.

| Test | PASS | FAIL | BLOCKED |
| --- | ---: | ---: | ---: |
| TC-01 | 49 | 1 | 0 |
| TC-02 | 401 | 0 | 0 |
| TC-03 | 96 | 0 | 0 |
| TC-04 | 512 | 1 | 1 |
| TC-05 | 568 | 3 | 6 |
| TC-06 | 82 | 0 | 0 |
| TC-07 | 516 | 3 | 6 |
| TC-08 | 950 | 0 | 0 |
| TC-09 | 604 | 3 | 6 |
| TC-10 | 424 | 0 | 0 |
| TC-11 | 12 | 0 | 0 |
| TC-12 | 36 | 0 | 1 |

Four additional shared TC-12 comparisons blocked. Independent catalog and rate comparison matched. All 8,566 unique results and expected contracts matched the manifest in a separate Node check of ignored build/results-49603351919.jsonl. 8,500 passed, 22 failed, 44 blocked, none missing. Audit reported 18 dependency notices and six non-record fingerprints. No unexpected or duplicate assertion rejections.

In each copy only rpc.auth failed among 15 privilege checks. The definer tracker_lookup lacks effective auth schema USAGE despite the grant in foundation.sql line 83. uid execution passed. Nine authenticated requests returned 403/42501 for schema auth. Anonymous denial, forged argument and private schema rejection passed. Verify exited 1. The exact reason the grant is ineffective remains open. Check grant authority and post-migration ACLs before changing permissions. No SQL changes made. Both diagnostic suites passed. Previous B failure not reproduced. All 164 denial snapshots per copy were unchanged. Owner deletion, demotion, fixture and session removal, seed preservation, inventory and stack cleanup passed twice. Step 5 blocked. No retry or hosted work.

## Fourth controlled verification preparation, 2026-12-15

The previous local delta was the third-run report and status only. No outstanding workflow diff existed at 7d7df1f. The new workflow label enables the approved filtered push. The migration is unchanged. No local PostgreSQL or Docker executable was available. SQL grants alone cannot prove effective access. Fifteen catalog checks per copy cover invoker and definer ownership and paths, client execution, schema usage, membership, lookup column grants, table limits, policies and auth.uid(). Only fixed denial categories are published. Existing anonymous, forged argument, private schema, employee and distinct manager checks remain. Both roles must also see no authors after owner cleanup.

The twelve historical extra records fit two JWT checks in each of setup and verify (eight start/result records) and two shell failure pairs (four records). Historical IDs were lost. Both key formats now require both checks. Shell failure notices are separate events. The manifest requires 4,281 unique results per copy and four shared results. Failing runs may compare catalog and rates independently without certifying complete equivalence.

The previous B exit cannot be attributed to a specific test. The login fixture formerly copied and partially rewrote the working configuration. It now creates independent A and B directories, ports, inventories and run IDs. No shared state is required. Quality subprocesses capture bounded output, report validated exit status and test ordinals, and suppress arbitrary messages. The third-run ledger reserves six minutes. Owner-confirmed GitHub Free capacity of $12 and no payment method cover 51 cumulative standard Linux minutes at $0.006 ($0.306 maximum included consumption). No uploads, paid services or retries.

Local verification used node --test tests/database/*.test.ts (31 passed), npm test (5 passed), npm run build, npm run lint, npm run typecheck, node tests/database/gate.ts a quality and b quality, build/phase03-lint/actionlint.exe, Git Bash -n tests/database/ci.sh, git diff --check and a PowerShell credential pattern scan of all tracked files and dist. Both owner repositories had zero pending runs. The project had one workflow, no hooks, no variables and no Pages site. Remote main and feature matched their local heads.

## Third controlled execution, 2026-12-14

[Run 49404361121](https://github.com/goranppmk/ai-use-case-tracker/actions/runs/49404361121), job 152062433678, attempt 1, revision 7d7df1f39a3354a4ebb743404b975b6e14ea26d6 failed. The exact-SHA feature push created one run. No retry. The variable was removed after startup and the empty list was verified again after completion. Remote main remained c262180dbd4b32e7e833eb63943596641a848660.

The downloaded log matched all 8,516 unique environment and assertion keys. Of these 4,254 executed, 4,245 passed and nine failed. Another 4,262 were blocked and zero were classified NOT RUN. These are individual mandatory checks including observer reads and process gates. They are not counts of unique business cases. The local ignored build directory contains verification-49404361121.html and results-49404361121.jsonl. Each RESULT line in the run log carries the same assertion ID.

| Test | A pass | A fail | A blocked | B pass | B fail | B blocked | Shared blocked |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| TC-01 | 35 | 0 | 0 | 2 | 0 | 33 | 0 |
| TC-02 | 401 | 0 | 0 | 0 | 0 | 401 | 0 |
| TC-03 | 94 | 0 | 0 | 0 | 0 | 94 | 0 |
| TC-04 | 510 | 1 | 1 | 0 | 0 | 512 | 0 |
| TC-05 | 568 | 3 | 6 | 0 | 0 | 577 | 0 |
| TC-06 | 82 | 0 | 0 | 0 | 0 | 82 | 0 |
| TC-07 | 516 | 2 | 4 | 0 | 0 | 522 | 0 |
| TC-08 | 950 | 0 | 0 | 0 | 0 | 950 | 0 |
| TC-09 | 604 | 2 | 4 | 0 | 0 | 610 | 0 |
| TC-10 | 424 | 0 | 0 | 0 | 0 | 424 | 0 |
| TC-11 | 12 | 0 | 0 | 11 | 1 | 0 | 0 |
| TC-12 | 36 | 0 | 1 | 0 | 0 | 37 | 4 |

All seven failed GET rpc/case_authors assertions expected a 2xx array and received HTTP 403, SQLSTATE 42501. Persistence was not applicable. TC-05 visibility.0/1/2.no-authors covered both employees and the manager before case creation. TC-07 isolation.0/1.hidden-authors covered the two employees after creation. TC-09 create.ChatGPT.single-author and create.Other.all-authors covered manager reads. The exact denied database object is unknown. Their count and row checks were blocked. TC-04.database.operator.verify.process failed its exit-zero contract and blocked the wrapper count check. All 164 independent denial snapshots showed unchanged state. The verified cleanup marker, administrative demotion, fixture removal, zero sessions, unchanged seeds and A stack removal passed. Comparison evidence was withheld.

B passed isolation, migration file comparison and the application regression, lint, type and build checks. TC-11.gate.operator.diagnostics failed its exit-zero contract. The quality helper discarded its subprocess streams, so the inner diagnostic and precise exit code are unknown. Supabase B never started. All four shared comparisons were blocked. The always-run cleanup step passed.

There were 12 additional audit rejections outside the mandatory result set. Four followed each configuration port check and two followed each of A teardown and B fallback. This is consistent with two conditional anonymous-key checks in each probe and two verification failure events, each emitting a start and finish. The audit discarded their identifiers, so attribution is inferential. They cannot be counted as successful or as 12 additional failed assertions.

The runner job lasted 116 seconds (22:04:42 to 22:06:38 UTC). Reserve two included Linux minutes, six cumulative across three runs. No uploaded artifacts. No additional cost under the owner-confirmed free allowance and no-payment configuration. This is a conservative estimate. Verified with gh run list --commit, gh run view 49404361121 --log, job and artifact metadata, gh variable list and git ls-remote. No post-run code changes or reruns. Step 6 is blocked.

## Third execution preflight

The owner approved one controlled feature push and run. The earlier gate checked counts and test groups but assigned sequential IDs. Stable IDs now include scenario, stream, role and operation. The reviewed list in tests/database/assertions.txt expands each observer snapshot into ten checks. It requires 4,256 IDs per copy and four shared comparisons. The independent audit requires a unique start and a matching terminal result with the expected contract. Any missing, repeated, interrupted or unsuccessful mandatory record fails verification. A private temporary stream is filtered before publication and removed on shell exit.

The diagnostic command below passed 30/30 including equal-count substitution, duplicate, missing, blocked and missing-start cases. The same five application tests, type checks, lint, build, actionlint, Bash and whitespace checks passed. The baseline migration and security controls are unchanged. The owner-confirmed free quota and enforced zero additional cost apply with four cumulative minutes recorded before this execution.

## Local diagnostic revision after run 49399956067

Reviewed the 115-line job log with `gh run view 49399956067 --log`, migration, catalog, rollback SQL, workflow, shell, operator, probes and diagnostic handling. The process wrapper used piped output and extracted a safe child result only for setup. Its exit assertion discarded the verification streams. The probe catch discarded the exception and used a shared progress label. The operator printed only the phase. Evidence was written only after full cleanup. The log cannot distinguish an assertion failure, a child exit or an incomplete verification marker. No specific database authorization defect was established.

The revision runs the probe with Node directly. Descriptor 3 carries synchronous JSON events separately from captured stdout and stderr. Only internal labels, bounded counts, approved codes and outcome categories are reported. The operator keeps the earlier TC-03 fallback. START and final events carry per-stream progress. A START without a corresponding result identifies an interrupted assertion. A hard kill before the first event can only be localized to the enclosing stage. No raw response, SQL error text, email, token, request path or UUID is needed.

| Scenario | Evidence and dependency |
| --- | --- |
| TC-01 | Isolation, gateway, authentication settings, version, seeds, catalog, role and grant checks gate writes. Independent catalog checks accumulate failures. |
| TC-02 | Three rollback-only duplicate probes check the named PK and actual SQLSTATE. API validation checks denial and independent snapshots. |
| TC-03 | Eleven signups, response, session, profile and inventory checks. Signup persistence remains pending until operator reconciliation. |
| TC-04 | Matched promotion, six fresh logins, separate observers, profile identities and roles, metadata and role-write attempts. |
| TC-05 | Anonymous and invalid-token requests, department and profile access, RPC and visibility. |
| TC-06 | Five creations, exact row shapes, owner edits, feedback, deletes and observer reads. |
| TC-07 | Cross-owner queries, embeds, ownership changes and foreign writes. |
| TC-08 | Protected fields, direct helpers, schemas, batch and mixed writes. |
| TC-09 | Manager authors, filters, allowed reviews and forbidden edits. |
| TC-10 | Creation equality, increasing timestamps and forged fields. |
| TC-11 | Per-copy dependency, regression, diagnostic, lint, type, build, pattern scan and fallback checks. Manual navigation and external log review remain separate. |
| TC-12 | Owner cleanup, matched administrative cleanup, teardown, migration hashes and comparison of catalog, limits, setup and verification evidence. Hosted and post-merge evidence remain out of scope. |

The API gate requires 164 denial probes and 18 updates plus explicit creation, deletion, session, schema and filter counts. A digest covers normalized assertion outcomes. Independent read failures and unexpected denial responses remain failures even after successful cleanup. Unknown state, role mismatches, transport errors and rate limits stop dependent work. Unreached groups receive prerequisite records. The second archive may proceed after a failed probe only after verified stack removal and fresh isolation checks. Infrastructure failure can stop both builds. Missing comparison evidence fails the job.

### Local results

- `node --test tests/database/diagnostics.test.ts tests/database/report.test.ts` passed 29/29. Synthetic tests exercised the twelve reporting categories, wrong signup code, login rejection, two independent denial mismatches, changed persisted role, abrupt exit 17, unexpected exceptions, missing evidence, comparison and redaction. The offline traversal reached 164 independent denial snapshots plus three metadata comparisons. No simulated response counts as real authorization evidence.
- `npm.cmd test` passed 5/5. `npm.cmd run typecheck`, `npm.cmd run lint`, `npm.cmd run build`, `build/phase03-lint/actionlint.exe .github/workflows/database-verification.yml`, Git Bash `bash -n tests/database/ci.sh` and `git diff --check` passed. Git reported Windows line-ending warnings. The local quality gate was also exercised with `node tests/database/gate.ts a quality`.
- No changes to the migration, database permissions, RLS, application or dependency versions. No actual SQL, Docker stack, hosted resource, push or workflow execution for this revision. Step 5 remains open. The cumulative runner estimate remains four minutes.

## Second controlled execution, 2026-12-14

The owner verified free compute and storage, no active payment method and no competing workflows. One exact-SHA push to feature/database-foundation-and-security triggered [run 49399956067](https://github.com/goranppmk/ai-use-case-tracker/actions/runs/49399956067) at c2740eb3b49b87daee53bc308f44b670c67ed850. Attempt 1 failed. PHASE03_APPROVED_SHA was set, read back and deleted after job start. The variable list was empty afterward.

Job 152046747153 ran 21:41:54–21:43:18 UTC. A completed 11 setup probes and administrative promotion. Real API verification exited 1 without a verified count or individual failure details. B and cross-copy comparison never ran. Cleanup reported fixture_reconciliation_unconfirmed followed by stack_removed. The script verified absence of matching containers and volumes after stopping A without backup. Individual record cleanup remains unverified.

Checked with gh run list --commit, gh api (job status), gh run view 49399956067 --log and gh variable list --json name. Next proposed change pending approval is sanitized per-probe diagnostics for verify.

### Free allowance tracking

Reserve 2 whole standard Linux minutes each for runs 49177652100 (80 seconds) and 49399956067 (84 seconds), 4 total across these runs. Only the second occurred after the latest owner check. No artifact upload or cache save step. This is a usage estimate, not a billing statement. Accept recent owner evidence and deduct intervening usage conservatively. Reconfirm if capacity becomes uncertain, the billing cycle changes or payment settings change. Require sufficient free compute and storage, enforced zero additional cost and fresh explicit execution approval before each run.

## Second controlled execution preflight, 2026-12-14

Reviewed all nine files against remote feature head bb9b540. Candidate c2740eb3b49b87daee53bc308f44b670c67ed850 retains the negative tests and database policies. Remote and local main matched c262180dbd4b32e7e833eb63943596641a848660. The repository variable list was empty.

Repeated the diagnostic suite (8/8), application suite (5/5), typecheck, lint, build, actionlint, Bash syntax and Git whitespace checks listed below. No real registrations or database tests ran during preflight.

The billing API returned HTTP 404 with insufficient scope. Reserve 45 standard Linux minutes at $0.006/minute ($0.27 included usage) after accounting for other pending usage. Confirm free capacity, storage and enforced overage prevention before setting the variable or pushing. No runner started. Step 5 remains open.

## Local TC-03 investigation, 2026-12-14

**Evidence.** The retained job output reached TC-03 after the Auth settings request, GraphQL check, rate configuration and catalog assertions. The npm child output and the failing assertion were discarded. Exit 1 identifies a failed stage only. The first failing registration index, HTTP status, database error and account counts cannot be recovered from this log.

**Confirmed defect.** In the pinned @supabase/auth-js 2.120.0, handleError in src/lib/fetch.ts converts HTTP 500 to AuthRetryableFetchError before extracting the Auth code. Its constructor in src/lib/errors.ts sets code to undefined. A single synthetic response through the installed SDK reproduced status 500 with the original message and no SDK code. The prior negative test would fail on the first such expected rejection (attempt 3) even if the server sent unexpected_failure. The log cannot establish whether attempt 3 was reached.

**Correction.** Inspect a clone of the same failed HTTP response, retain only approved codes, require both HTTP and SDK status 500, exact unexpected_failure, consistent SDK code if provided, the database rejection message and neither user nor session. Retain all 11 attempts, inventory checks, real sessions, promotion, negative tests and two isolated builds. No extra HTTP request, database change or retry. The operator now checks the exact trigger binding, definer owner, public schema usage, required profile insert grants and absence of role insert rights before signup.

**Other evidence and uncertainty.**

- The settings assertions required email registration and automatic confirmation, disabled anonymous sign-in and a working local gateway. A settings response does not prove signup readiness. The fictional addresses use example.com. No per-address rejection or HTTP 429 was recorded. Rate configuration alone cannot establish that a limit was hit.
- The runner accepts local loopback ports and the matching unlinked project, restricts fetch origins, rejects redirects and requires a publishable key or anon JWT. The old log cannot prove the child validated the key or reached the API. Distinct local projects and ports remain unchanged.
- The migration binds an after-insert Auth trigger to a fixed-search-path function owned by tracker_signup. It ignores role metadata, requires string fields and a UUID, trims names and relies on the nonblank check and department foreign key. Employee default and row policy remain mandatory. TC-01 verified the initial five department pairs and aggregate catalog checks. Neither a trigger defect nor an effective privilege failure was established.
- Reconciliation requires ordered attempts 0–10, three recorded Auth UUIDs matched by email, three employee profiles and no extras. A setup error stops before promotion. A missing inventory, a record mismatch or a child process failure was indistinguishable in the old output.

**Diagnostics.** TC-03 emits fixed assertion and operation labels, attempt and fixture role, expected and observed outcome, bounded counts, HTTP status, allowlisted Auth and SQLSTATE codes, category and child exit code when available. Unknown values remain null. The parent rebuilds the record from permitted fields and discards raw output. Cleanup is pending until separate stack events report removal or uncertainty. A removed stack does not establish fixture reconciliation.

**Local checks.** `npm.cmd ls @supabase/auth-js` confirmed the pinned SDK. `node --test tests/database/diagnostics.test.ts` passed 8/8 including a real failing subprocess with invalid configuration, synthetic SDK responses, rejection invariants, count mismatches and redaction. `npm.cmd test` passed 5/5. No skipped tests. `npm.cmd run typecheck`, `npm.cmd run lint`, `npm.cmd run build`, `build/phase03-lint/actionlint.exe .github/workflows/database-verification.yml`, Git Bash `bash -n tests/database/ci.sh`, `node --check tests/database/ci.ts` and `git diff --check` passed. Checked both TOML variants, trigger guards and redirect. A credential-pattern scan flagged none of 45 candidate files or four build files.

No workflow, migration, real Auth signup, database authorization check, promotion or stack cleanup ran during this investigation. The next approved run must verify both clean builds. Step 6 remains blocked.

## First controlled CI run, 2026-12-14 (Europe/Skopje)

[Job 151282781849](https://github.com/goranppmk/ai-use-case-tracker/actions/runs/49177652100/job/151282781849) ran once on bb9b5405820798fe5e4faa0d3be1bc323e3b6352 for 80 seconds. The SHA check, Node setup, first stack startup, Auth/gateway checks and automated TC-01 assertions completed. The helper reported TC-03 setup and reconciliation failure, exit 1. Its error handler suppresses subprocess output and assertion details. The failing signup or inventory assertion cannot be identified from this evidence. No TC-02 duplicate check, administrative promotion, verify stage, build B or cross-build comparison completed.

The cleanup step reported incomplete fixture reconciliation and successfully stopped the isolated stack. Repository variable count after deletion was zero. Remote main remained c262180dbd4b32e7e833eb63943596641a848660. No retry or hosted operation. Actual metered usage was not independently retrieved. Recommend safe stage identifiers and assertion categories before requesting a new run.

## Final preflight, 2026-12-14

Repeated the local typecheck, lint, test and build scripts and the static checks listed below. All five application tests passed. No credential patterns found in 43 candidate files and four build files. Remote main matched the local baseline. Zero registered workflows, repository variables and webhooks before push. The owner confirmed $12 of included compute available and authorized one 45-minute standard Linux job ($0.27 maximum compute against the allowance). No database result is implied by this preflight.

## Approved CI preparation, 2026-12-13

Local only. `npm.cmd ls --depth=0`, `npm.cmd run typecheck`, `npm.cmd run lint`, `npm.cmd test` (5 passed, 0 failed, 0 skipped) and `npm.cmd run build` passed. Verified dist/_redirects. Static checks used `build/phase03-lint/actionlint.exe .github/workflows/database-verification.yml` (1.7.12, release SHA-256 checked), Git Bash `bash -n tests/database/ci.sh`, `node --check tests/database/ci.ts` and `git diff --check`. Python tomllib confirmed the two derived configurations and disjoint ports. Local assertions checked trigger guards, deadlines and empty example values. A pattern scan of 43 candidate files and four build files found no matching credential values or private filenames. A pattern scan cannot rule out all possible secrets.

No workflow, Docker stack, SQL, API security test, promotion, cleanup or hosted operation executed. No evidence of available Actions quota or enforced billing limits yet. Both database builds remain pending. Earlier environment results below are historical.

## Post-restart verification on 2026-12-13

Blocked before local build A. No installation or system configuration change. Both local rows below remain unexecuted. Step 6 remains outside authorization.

- Get-ItemProperty and Get-CimInstance confirmed Windows 10 Pro 20H2 19042.804, boot at 19:50:18, 31.84 GiB RAM with 23.32 GiB free. Get-PSDrive reported 628.73 GiB free on C. netstat -ano showed no TCP listeners in 54320–54339 or 54420–54439. Neither range appeared in netsh interface ipv4 show excludedportrange protocol=tcp. Recheck before use.
- Get-WindowsOptionalFeature showed both WSL and VirtualMachinePlatform enabled. HypervisorPresent was true and Get-WinEvent returned Hyper-V hypervisor event 1 confirming startup. Processor firmware and SLAT flags now read false, unlike preboot results. Event 157 warned about VM mitigation for CVE-2018-3646. No guest or mitigation test was performed.
- Get-Service showed LxssManager running and vmcompute stopped. wsl --status was unsupported, wsl -l -v listed no distributions, Test-Path found no inbox lxss/tools/kernel and Get-AppxPackage found no packaged WSL for this user. The [WSL 2 build minimum](https://learn.microsoft.com/en-us/windows/wsl/install-manual) is met. Guest operation remains unproven.
- Get-Command and Get-Service found no Docker or Podman. The first CLI version check hit sandbox telemetry write restrictions. With DO_NOT_TRACK=1 outside the sandbox, node_modules/.bin/supabase.cmd --version returned 3.6.0.
- [Windows 20H2 Pro support ended in 2022](https://learn.microsoft.com/en-us/lifecycle/products/windows-10-home-and-pro). [Docker Desktop](https://docs.docker.com/desktop/setup/install/windows-install/) lists Windows 10 build 19045, [Podman Desktop](https://podman-desktop.io/docs/installation/windows-install) requires at least 19043 and [Rancher Desktop](https://docs.rancherdesktop.io/getting-started/installation/) lists updated Windows 11 or Server 2025. No supported secure host configuration identified here. Prefer an approved, patched local Ubuntu 24.04 LTS x86-64 host with [Docker Engine](https://docs.docker.com/engine/install/ubuntu/), local socket, image access and verified network isolation. Alternatively use supported updated Windows 11 with WSL 2 and Podman Desktop, reserving 6 GB for its machine. Verify Docker API compatibility before running the guide.
- Static migration inventory only. Get-FileHash SHA-256 4A4E4F3A37FBB7F3F79D4C6B72C09D4B94CF32BF45500CFD1A265E4FE9EDA8BF. Three RLS enable statements, policies, grants, signup, author lookup and update triggers are present. No effective permissions, constraints, persisted state or rebuild equivalence verified.
- Repeated node -v, npm.cmd -v, npm.cmd ls, npm.cmd test (5 passed, 0 failed, 0 skipped), npm.cmd run lint, npm.cmd run typecheck, npm.cmd run build and node build/verify03.mjs successfully. Node 26.15.0, npm 11.21.3, Chrome dev and preview passed. Existing dependencies used.
- Node TypeScript API getParsedCommandLineOfConfigFile confirmed strict mode in both projects. Only the database project enables skipLibCheck, which can hide declaration inconsistencies. The root still checks all five app sources, App.test.tsx and vite.config.ts. A createProgram compiler host appended an invalid string assignment to a number in memory only for tests/database/security.ts. getSemanticDiagnostics reported TS2322 there as expected. No test file was changed.

## Historical environment before restart

Windows 10 Pro x64 20H2 build 19042.804, i5-14600KF, firmware virtualization and SLAT present, about 31.8 GiB visible RAM, 18.1 GiB free, 628 GiB free on C. No TCP listeners detected in 54320–54339 or 54420–54439 at inspection. Recheck before starting. No Docker or Podman found. Get-CimInstance, Get-NetTCPConnection, Get-PSDrive and Get-WindowsOptionalFeature were used for inventory.

After owner approval ran Enable-WindowsOptionalFeature -Online -FeatureName Microsoft-Windows-Subsystem-Linux -All -NoRestart and the same command for VirtualMachinePlatform. Both report Enabled and RestartNeeded True. No restart, OS upgrade, BIOS change or runtime installation. HypervisorPresent remains false. WSL executable and kernel were unavailable at inspection. Follow [Microsoft's manual steps](https://learn.microsoft.com/en-us/windows/wsl/install-manual) after reboot. Runtime compatibility remains unverified.

## Execution

| Check | Actual result |
|---|---|
| git status -sb, git rev-parse HEAD main origin/main, git log -1 --oneline, git show -s --format='%T %P' HEAD | Correct feature branch, only approved documents initially untracked. PR #1 merge and tree verified. |
| node -v, npm.cmd -v, npm.cmd ls --depth=0, npm.cmd test, npm.cmd run build before edits | 26.15.0, 11.21.3, dependencies present, five passed and build succeeded. |
| npm.cmd install --save-dev --save-exact supabase@3.6.0 @supabase/supabase-js@2.120.0 --no-audit, npm.cmd ci --prefer-offline --no-audit, npm.cmd ls | Passed. No vulnerability audit claimed. |
| npm.cmd exec -- supabase --version and npm.cmd exec -- supabase status | 3.6.0. Initial obsolete inbucket setting replaced by local_smtp. Config loaded, status exited 1 at Docker container inspection. |
| Node assert comparison of SQL UUID/name literals and registration JSON | All five pairs matched. No database read. |
| npm.cmd run test:db -- setup and npm.cmd run test:db -- verify | Each exited 1 with no test configuration, as intended. Zero database probes. |
| npm.cmd test, npm.cmd run lint, npm.cmd run typecheck, npm.cmd run build after changes | Five original tests passed, zero failed or skipped. Lint, type checks and build passed. No formatter script. Initial TS7053 in runner corrected. TS2430 in Supabase WebAuthn vs TypeScript 6 DOM declarations requires skipLibCheck in the separate database test project only. Application checking unchanged. |
| node build/verify03.mjs | Temporary ignored Phase 03 harness using existing Playwright Core and Chrome. Vite dev 5411 and preview 4411 passed home, footer focus and URL, nested refresh, home return, Back and Forward with no page, console, HTTP or external request errors. dist/_redirects matched the sole expected rule. |
| git check-ignore, git ls-files, git diff --check, content pattern scan | Environment files, run logs and CLI state ignored. Only blank .env.example tracked. See scope below. |

## Build evidence

| Target | Migration | Catalog | Sessions and denials | Cleanup |
|---|---|---|---|---|
| tracker-local-a | Not run | Not run | 0 | No fixtures created |
| tracker-local-b | Not run | Not run | 0 | No fixtures created |
| Hosted | Unauthorized | Not run | 0 | No project created |

No images, migrations, Auth records, role promotions or database changes. No equivalence claim. No security outcome can be inferred from a configuration guard. Final working-copy migration SHA-256 at inspection was 4A4E4F3A37FBB7F3F79D4C6B72C09D4B94CF32BF45500CFD1A265E4FE9EDA8BF. Compare actual copies with consistent line endings.

## Traceability

| Requirements | Evidence and remaining work |
|---|---|
| FR-01 | Hosted deferred. Local service settings unverified at runtime. |
| FR-02 through FR-04, FR-06 through FR-09, FR-12 | Migration and reference choices drafted. Static parity only. Verify real schema, constraints, seed, timestamps and rebuild. |
| FR-05, FR-10, FR-11 | Signup, policies and author RPC drafted. No Auth or CRUD evidence. |
| FR-13 | Closure and guides recorded. Actual database evidence pending. |
| SEC-01 through SEC-07 | Controls drafted. Effective grants, signup rollback, mixed writes, alternate routes and all real permission checks pending. |
| SEC-08 | Local exclusion and content checks only. Runtime evidence pending. |
| AC-01 through AC-07 | Open pending database execution and applicable hosted checks. |
| AC-08 | Partial. Frontend checks and closure recorded. Database guide rehearsal pending. |
| TC-01 through TC-10 | No database executions. Only offline choices checked. Catalog, duplicate key and inventory checks require operator participation. |
| TC-11 | Local frontend regression passed. Pattern scan covers Git candidates, dist and available project logs for common key, JWT and password URL forms. No matches. This cannot exclude all secrets. |
| TC-12 | Merge evidence checked. Rehearsal, two-run comparison and separate hosted evidence pending. |

See the [plan](../_plans/database-foundation-and-security.md#requirement-traceability) for exact scenario mapping and [security guide](SECURITY.md) for remaining operator steps.

## Phase 06 offline implementation

**Final review update.** Independent review approved P1 and P2. The owner accepted Phase 06. The final automated result was **166/166** (135 Vitest and 31 offline diagnostics). The 50 targeted checks are included in that count. [Owner-reported Supabase verification](HOSTED_VERIFICATION.md#phase-06-owner-verification) separately confirmed exact storage of `3.123456789123456789` and review preservation under a simulated SQL manager identity. [Acceptance evidence](ACCEPTANCE_CHECKLIST.md#phase-06-employee-use-cases) distinguishes the remaining coverage limits. No tests were repeated for this update.

### Historical pre-correction results

2026-12-16 on feature/employee-use-cases, based on 1fc4cc8. Independent specification and plan reviews approved. Implementation review pending. All new requests used synthetic fixtures. No hosted access or changes to the database, dependencies or environment configuration.

| Command | Result |
|---|---|
| npm.cmd test | Before edits 79/79. Final 131/131 across 12 files. Retained 5 application and 74 authentication tests. Added 1 bearer mismatch, 16 model, 17 repository and 18 workspace tests. |
| node --test tests/database/diagnostics.test.ts tests/database/report.test.ts | 31/31 offline diagnostics. Executed once, unchanged inputs. |
| npm.cmd run typecheck | Both TypeScript projects passed. |
| npm.cmd run lint | Passed with zero warnings. |
| npm.cmd run build | Baseline and final passed. Existing Vite future native loader warning about the extensionless config import remains. |
| node build/browser06.mjs | Both Chrome workflows passed. Local ignored harness uses existing Playwright Core, an isolated Vite preview copy with a synthetic fingerprint, loopback and intercepted requests. |
| git diff --check | Checked tracked changes. No formatter script is configured. |

Total 162 distinct automated tests passed, zero failed or skipped. Intermediate checks used npm.cmd test -- tests/useCases, focused workspace and auth/throttle suites. Corrected projection result typing, parameterized array fixtures, missing jsdom dialog methods and initial loading readiness. The final suite includes all affected checks. vite.config.ts now discovers the new .test.ts files.

### Acceptance and evidence

| Criteria | Evidence and limits |
|---|---|
| AC-01, TC-01 | Real SDK with stubbed fetch verified owner filters, timestamp and UUID order, microsecond cursor encoding, short pages, duplicate IDs, malformed rows and failed continuations. Both role fixtures exercise the same list. No snapshot guarantee during pagination. |
| AC-02 and AC-03, TC-02–04 | Both roles, five tools, exact numeric limits, retained fields, department removal, lookup recovery and insert projection. Chrome inspected the submitted long fraction. Real persistence pending. |
| AC-04, TC-05 | Both roles and four statuses, latest values, cancellation, changed fields only, concurrent review response and refreshed comments. Verified title-only payload omits precise hours. Real concurrent timing and older-row ordering after an integrated edit remain unobserved. |
| AC-05, TC-06 | Duplicate titles, selected ID, cancel, Escape, confirmation, denial, missing row, final empty list and focus. Fresh simulated reads confirmed removal. |
| AC-06, TC-07–08 | Reused real Phase 03 evidence below for unchanged controls. New owner filtering verified offline. |
| AC-07, TC-09–10 | Delayed validation and reads, double activation, bearer mismatch before fetch, pagehide, revoked profile, same-role change, zero responses, failed refresh, single and multiple identical candidates, delayed appearance and review barrier. A match cannot prove request identity. No retries. Cross-tab or independent reload exactly-once delivery remains outside the guarantee. |
| AC-08, TC-11 | Chrome at 360 × 820 as employee and 1280 × 820 as manager. Signed-out redirect, keyboard creation, invalid field focus, edit with review change, modal Escape and deletion, focus restoration, inert markup, multiline text, long values and document width checks. Back navigation discarded drafts. Also dispatched persisted pagehide/pageshow and checked concealment and fresh load. Actual browser cache admission was not measured. Logout and Back returned to login. |
| AC-09, TC-12 | Baseline and quality results above. No remote workflow. |

To repeat browser checks offline, use the local harness where available. In a disposable preview intercept every non-loopback request before navigation, simulate login, profile and departments, return owned rows followed by empty cursor pages, and capture POST, PATCH and DELETE. Use Tab and Enter, submit blank first, then enter a long markup title and multiline problem, choose a tool and department, and enter 0.1234567890123456789. Edit only the title while returning Testing and a multiline comment. Dismiss deletion with Escape before confirming. Check focus, navigation and session recovery as above.

### Reused real evidence and gaps at the time of offline testing

The [2026-12-15 foundation matrix](PHASE_03_TRACEABILITY.md) FR-07–11 and SEC-01–07, [hosted record](HOSTED_VERIFICATION.md) and Phase 03 ledger here record 74 setup and 4,121 verification assertions. TC-07 reuses anonymous denials, two employees with independent identities, owner CRUD, cross-author isolation, manager-wide reads, permitted reviews and refused foreign business edits and deletes. TC-08 reuses forged author, protected insert, reassignment, employee review, invalid tool, stale department and negative hours denials with independent snapshots, plus defaults and advancing edit/review timestamps. These checks predate the new UI.

No Docker or Podman CLI was available for the isolated local procedure. No hosted testing was authorized. In a separately authorized isolated environment, verify the new hours_saved_per_week::text projection and decimal string writes through PostgREST, including precision after reload and title-only updates. Check returned representations, account-specific list order after editing an older case during a real manager review, and persistence after deletion with independent reads. Follow [isolation and cleanup](SECURITY.md). Do not repeat unchanged authorization probes without a new evidence gap.

### Phase 06 independent review corrections, 2026-12-16

P1 retains comparison data in memory across verified generations for the same author and session tag. An outstanding write blocks further submissions. Fresh owner reads and explicit review are required after uncertain outcomes. No request is replayed. Account or session replacement discards the barrier. This does not provide cross-tab or full reload idempotency.
P2 exercises the real client with synthetic login and intercepted fetch. Matching bearer sent one insert, mismatch sent none.

- npm.cmd test -- tests/useCases/workspace.test.tsx tests/auth/throttle.test.ts tests/auth/session.test.tsx passed 50/50.
- npm.cmd test passed 135/135. node --test tests/database/diagnostics.test.ts tests/database/report.test.ts passed 31/31. Total 166/166, including four new regressions. No failures or skips.
- npm.cmd run typecheck, npm.cmd run lint, npm.cmd run build and git diff --check passed. Existing Vite warning unchanged.
- The correction run included no new browser or hosted tests. Independent approval and manual verification followed this run. See the final review update above.
