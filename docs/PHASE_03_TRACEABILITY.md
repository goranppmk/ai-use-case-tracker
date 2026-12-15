# Phase 03 verification matrix | 2026-12-15

Each row passed within the [approved specification](../_specs/database-foundation-and-security.md). Steps and TC references follow the [plan](../_plans/database-foundation-and-security.md). C = fifth [CI run](https://github.com/goranppmk/ai-use-case-tracker/actions/runs/49605699566), H = hosted API or administrative observation, M = owner or manual evidence, L = local checks. See the [test ledger](TEST_REPORT.md) by TC and execution date, [hosted procedure](HOSTED_VERIFICATION.md) and [security guide](SECURITY.md). Database coverage excludes application screens.

| ID | Plan | Tests | PASS evidence |
|---|---|---|---|
| FR-01 | Step 1, Step 6 | TC-01, TC-12 | HM Free Nano, email signup, auto-confirm and public API checked |
| FR-02 | Step 2 | TC-01, TC-02, TC-10 | CH 18 columns, keys, nullability and references across three tables |
| FR-03 | Step 2 | TC-01, TC-03, TC-12 | CH Five UUID/name pairs matched registration-departments.json after rebuild and cleanup |
| FR-04 | Step 2, Step 3 | TC-01, TC-03, TC-04 | CH Profile PK equals Auth UUID, department, time and default role verified |
| FR-05 | Step 3 | TC-03, TC-04 | CHM Three employees created, eight rejects without orphans, owner promoted one |
| FR-06 | Step 2, Step 3 | TC-01, TC-03, TC-05 | LCH Offline JSON supplies choices, stale IDs fail signup, anonymous SELECT denied. UI pending |
| FR-07 | Step 2 | TC-01, TC-02, TC-06, TC-10 | CH Eleven case columns, two references, Idea default and nullable comment |
| FR-08 | Step 2 | TC-02, TC-09 | CH Five tools, four statuses, zero, fractions and multiline text accepted. Invalid inputs rejected |
| FR-09 | Step 2, Step 4 | TC-06, TC-10 | CH Creation, edit and review clocks verified. Client overrides rejected |
| FR-10 | Step 4, Step 5 | TC-06, TC-07, TC-08, TC-09 | CH Employees and manager exercised own CRUD, ordering, editable fields and feedback visibility |
| FR-11 | Step 4, Step 5 | TC-05, TC-09 | CH Four filter combinations, author projection and status/comment reviews |
| FR-12 | Step 2, Step 4, Step 5 | TC-01, TC-12 | CH One foundation, two equivalent rebuilds, 60 hosted statements matched |
| FR-13 | Step 7 | TC-11, TC-12 | LM Setup, operator procedures, PR #1 and post-merge evidence recorded |
| SEC-01 | Step 4 | TC-01, TC-05 | CH Three RLS tables, anonymous operations denied including departments |
| SEC-02 | Step 4 | TC-04, TC-05, TC-09 | CH Read-only departments, own profile and limited manager author projection |
| SEC-03 | Step 3, Step 4 | TC-03, TC-04, TC-05 | CHM Forged metadata, three metadata changes and profile writes left roles protected |
| SEC-04 | Step 4 | TC-06, TC-07, TC-08, TC-09, TC-10 | CH ID, count, join and filter probes isolated employees. Author and identity changes denied |
| SEC-05 | Step 4 | TC-06, TC-08 | CH Initial Idea without feedback, review injection, clearing and mixed writes checked |
| SEC-06 | Step 4 | TC-08, TC-09, TC-10 | CH Manager owner CRUD passed. Only reviews permitted on foreign cases, mixed writes atomic |
| SEC-07 | Step 4, Step 5 | TC-03, TC-04, TC-05, TC-06, TC-07, TC-08, TC-09, TC-10, TC-12 | CH Invalid sessions and private routes denied. Missing and malformed subjects simulated in CI |
| SEC-08 | Step 1, Step 5, Step 7 | TC-11, TC-12 | LC Blank template, Git exclusions and source, output and evidence scans |
| EC-01 | Step 3 | TC-03, TC-04 | CH Forged role ignored. Blank, missing and stale details rejected without orphan profiles |
| EC-02 | Step 4, Step 5 | TC-05, TC-07, TC-09 | CH Same name and department, distinct UUIDs and independent access |
| EC-03 | Step 4, Step 5 | TC-06, TC-08, TC-09 | CH Owner edits preserved reviews. Forbidden combined writes left rows intact |
| EC-04 | Step 5 | TC-05, TC-07, TC-09 | CH Empty author list and known IDs checked. Eleven empty HTTP 200 denials confirmed by reread |
| EC-05 | Step 2, Step 3, Step 4 | TC-02, TC-03, TC-08, TC-09, TC-10 | CH Null, whitespace, FK, case, numeric and forged time violations rejected |
| EC-06 | Step 2, Step 5 | TC-01, TC-12 | CH Clean seeds and permissions before registration, empty fixture state restored |
| AC-01 | Step 1, Step 5, Step 6 | TC-01, TC-12 | MCH Free project verified and clean catalogs, limits and outcomes compared |
| AC-02 | Step 2, Step 3, Step 4 | TC-02, TC-06, TC-10 | CH Schema, positive and negative boundaries and timestamp checks passed |
| AC-03 | Step 3, Step 4, Step 6 | TC-03, TC-04 | CHM Employee-only signup, invalid registration rejection and one Dashboard promotion |
| AC-04 | Step 2, Step 3, Step 4, Step 6 | TC-01, TC-03, TC-05 | LCH Offline choices match seeds. Anonymous and unauthorized profile operations denied |
| AC-05 | Step 4, Step 5, Step 6 | TC-06, TC-07, TC-08 | CH Independent lifecycle and bidirectional isolation including protected updates |
| AC-06 | Step 4, Step 5, Step 6 | TC-08, TC-09, TC-10 | CH Manager reviews and filters succeeded while foreign business edits and deletes failed |
| AC-07 | Step 5, Step 6, Step 7 | TC-03, TC-04, TC-05, TC-06, TC-07, TC-08, TC-09, TC-10, TC-11, TC-12 | CH 330 CI and 165 hosted independent snapshots unchanged. Real sessions and cleanup confirmed |
| AC-08 | Step 7 | TC-11, TC-12 | LM Credential-free regression, setup review and main evidence reconciled |

## Scenario reconciliation

CI passed both copies. Counts below apply to one distinct contract set. Other passes include 79 operator checks, two manual promotion checks and 12 local checks. Exclusions passed in CI. No applicable failures, blocks or omissions.

| Scenario | Hosted automated | Other | CI only | PASS scope |
|---|---:|---:|---:|---|
| TC-01 | 0 | 47 | 10 | Catalog, configuration and seed equivalence |
| TC-02 | 396 | 1 | 4 | Value constraints and boundaries |
| TC-03 | 74 | 17 | 5 | Signup, spoofing and rejected metadata |
| TC-04 | 504 | 5 | 5 | Profile protection and promotion |
| TC-05 | 577 | 0 | 0 | Anonymous, invalid and authenticated visibility |
| TC-06 | 82 | 0 | 0 | Owner lifecycle and ordering |
| TC-07 | 525 | 0 | 0 | Employee isolation and related reads |
| TC-08 | 972 | 0 | 0 | Protected fields, mixed writes and upserts |
| TC-09 | 616 | 0 | 0 | Manager author RPC, filters and review limits |
| TC-10 | 424 | 0 | 0 | Immutable identity and server timestamps |
| TC-11 | 0 | 12 | 0 | Local regression and secret hygiene |
| TC-12 | 25 | 11 | 5 | Rebuild comparison and cleanup |
| Total | 4,195 | 93 | 29 | 4,317 distinct contracts |

## CI-only assertion register

From the Step 6 crosswalk. Hosted verification used its fixed HTTPS origin and real sessions. No disposable infrastructure, simulated subject, rollback fixture or second hosted project was required.

| Exact ID | Reason |
|---|---|
| TC-01.database.operator.gateway.local-key | CI startup or local runtime |
| TC-01.database.operator.local.status | CI startup or local runtime |
| TC-01.database.operator.project.local | CI startup or local runtime |
| TC-01.database.operator.rpc.invalid | Disposable SQL identity simulation |
| TC-01.database.operator.rpc.missing | Disposable SQL identity simulation |
| TC-01.database.operator.rpc.subject | Disposable SQL identity simulation |
| TC-01.database.operator.runner.github | CI startup or local runtime |
| TC-01.gate.operator.isolation | CI startup or local runtime |
| TC-01.gate.operator.migration | CI startup or local runtime |
| TC-01.gate.operator.start | CI startup or local runtime |
| TC-02.database.operator.duplicate.departments | Rollback-only constraint transaction |
| TC-02.database.operator.duplicate.profiles | Rollback-only constraint transaction |
| TC-02.database.operator.duplicate.use_cases | Rollback-only constraint transaction |
| TC-02.database.operator.rollback.empty | Rollback-only constraint transaction |
| TC-03.setup.operator.configuration.loopback | Local runner configuration |
| TC-03.setup.operator.configuration.port | Local runner configuration |
| TC-03.setup.operator.configuration.read | Local runner configuration |
| TC-03.setup.operator.configuration.token-format | Local runner configuration |
| TC-03.setup.operator.configuration.unlinked | Local runner configuration |
| TC-04.verify.operator.configuration.loopback | Local runner configuration |
| TC-04.verify.operator.configuration.port | Local runner configuration |
| TC-04.verify.operator.configuration.read | Local runner configuration |
| TC-04.verify.operator.configuration.token-format | Local runner configuration |
| TC-04.verify.operator.configuration.unlinked | Local runner configuration |
| TC-12.gate.operator.compare.catalog | Two-stack comparison |
| TC-12.gate.operator.compare.rates | Two-stack comparison |
| TC-12.gate.operator.compare.setup | Two-stack comparison |
| TC-12.gate.operator.compare.verify | Two-stack comparison |
| TC-12.gate.operator.teardown | Disposable stack removal |

## Definition of Done

| Gate | Result and evidence |
|---|---|
| Plan 1 and 2 | PASS. All 13 FR, eight SEC, six EC, eight AC and 12 TC above |
| Plan 3 | PASS. Two disposable CI stacks plus independent hosted verification and cleanup |
| Plan 4 | PASS. PR #1 evidence and fresh regression in Step 7, linked documents reviewed |
| Plan 5 | PASS within scan scope. No detected credentials or unresolved security failures |
| Plan 6 | Ready for owner review. Publication requires separate authorization |
| AGENTS section 20, specification and plan | Both approved. Steps 5 through 7 accepted |
| Mandatory functionality, security and acceptance | Verified for this backend scope in the matrix above |
| Tests, build and unrelated behavior | Passed within tested scope. Existing frontend unchanged and regression passed |
| Documentation | Updated in working tree including review packet and verification ledger |
| Review and approval | Technical review recorded. Implementation accepted by owner. Merge approval pending |
| PR merge and main verification | Pending. Phase 03 remains open |
| Deployment where applicable | Hosted database verified. Frontend deployment deferred |
