# Implementation Plan for Final Validation & Submission

Branch: feature/final-validation-submission

Specification: _specs/final-validation-submission.md

## Objective

Determine whether the exact public release meets [the assignment](../docs/PROJECT_SPEC.md) by 17 December 2026, 20:30 Europe/Skopje. Share one private-browser walkthrough between Phase 10 closure and Phase 11. Produce a redacted decision and, if ready, one link for the owner. This plan authorizes no execution.

## Current State

- Clean synchronized main at 965f65035f8fa74899a14576d37299a7aa7d9acc merged PR #8. Its tree matches d9922c4. The owner approved Phase 10 review and the Phase 11 specification. Netlify Live ID 6b2419093b610ee6ad71ef94 is owner-reported. Independent publication and browser verification remain pending.
- src/App.tsx selects seven routes. src/components/AuthenticatedLayout.tsx coordinates access with src/auth and src/pages. The shared layout supplies the footer. The stack is React, Vite, TypeScript, Tailwind, supabase-js and PostgreSQL with Supabase Auth.
- [Phase 10 report](../docs/TEST_REPORT.md) records 223 Vitest and 31 offline Node passes, typecheck, lint and build with an existing Vite warning, plus local checks at both widths. [Hosted evidence](../docs/HOSTED_VERIFICATION.md) covers the backend through the local build, including four permanent accounts and twelve cases. Neither establishes the production frontend result.
- [Project status](../docs/PROJECT_STATUS.md) predates the merge in its Phase 10 section. Its earlier deadline is superseded. Phase 08 records owner acceptance of the three existing workflow skills. Literal Claude paths and a separate application-specific skill are absent. Disclose this distinction in the assessment.

## Technical Approach

Reuse dated results only when target, relevant files, configuration and behavior still match. A full replay would create avoidable writes and consume quota. Static review alone cannot establish current availability. Combine repository and hosted evidence with one bounded live session using the public origin and isolated private browser contexts. Compare dashboard figures against complete manager records independently of the dashboard code. Use the original evaluation order except for deferring deletion until employee readback.

## Dependencies

- Existing repository, [sample inventory](../docs/SAMPLE_DATA.md), private operator ledger, authorized read-only provider evidence, private browser with viewport controls and an authorized administrator for temporary Auth cleanup. No new packages, runners or services.
- Before each run verify included capacity, pending consumption, rate limits and enforced prevention of charges for affected services. Include Netlify credits and bandwidth, Supabase database, Auth, egress and storage, and GitHub included usage if applicable. No Actions runs planned. Old quota snapshots expire as evidence for a new run.
- Obtain explicit scope for external access, registration, temporary writes, deletion and administrative cleanup before creating anything. Confirm cleanup authority covers interruption. Plan approval alone does not authorize them. If unavailable, complete offline review only.

## Files to Create

| File path | Purpose |
|---|---|
| None | Existing reports hold the evidence. Keep temporary identifiers private and outside Git. |

## Files to Modify

| File path | Required changes |
|---|---|
| docs/ACCEPTANCE_CHECKLIST.md | Record one result per assignment item, including E01–E11 below. |
| docs/TEST_REPORT.md | Separate reused checks from fresh observations and record actual commands, times and limitations. |
| docs/HOSTED_VERIFICATION.md | Record sanitized role, inventory, calculation and cleanup results. |
| docs/DEPLOYMENT.md | Record release linkage, settings evidence, refresh results and remaining availability obligations. |
| docs/PROJECT_STATUS.md | Update approval, branch, deadline, evidence links, blockers and decision. Keep submission status separate. |

## Implementation Steps

Audit note, 17 December 2026. Both approvals received. All six steps are accounted for in the [evidence audit](../docs/TEST_REPORT.md#phase-11-evidence-audit). Steps 2–6 use owner production evidence where browser automation stopped. The [checklist](../docs/ACCEPTANCE_CHECKLIST.md#phase-11-final-evaluation) records 11/11. Unchecked compound items include one or more unconfirmed details, not instructions to repeat writes. No new execution authority is implied.

### Step 1 — Establish evidence and authorization

- [ ] Record local time, remaining time for cleanup and handoff, approved scope and capacity. Start with offline checks. For every row below record date, target/version, source, expected and actual result, fresh or reused, and pass, fail or blocked. Record optional items separately.
- [x] Compare the merge tree and relevant changes with prior test references. Check Git history, tracked paths, environment exclusions, skill use, migration and hosted security results. Carry forward the 254 checks and build evidence only where unchanged. Do not run provisioning, local database setup or CI. Escalate gaps individually.
- Related requirements: FR-01, FR-02, FR-08, SEC-01–03, AC-01, AC-04, AC-06.
- Expected outcome: A scoped evidence register and an explicit go or stop decision for live work.

### Step 2 — Independently identify the deployment

- [ ] Inspect current Netlify production details read-only. Match published state, site, deploy ID, main SHA, repository and automatic publishing. Verify both public variable names and production scope without revealing values. Verify the intended active Supabase project, matching Site URL and confirmation disabled. Record provider evidence separately from the owner's statement.
- [ ] Open https://ai-use-case-tracker-gp.netlify.app in a fresh private window. Check HTTPS, final origin, rendered login without errors and footer destination. Refresh /, /login and /register. Open /account, /my-use-cases, /manager and /dashboard signed out and expect /login without protected content. Check the same protected routes while authorized in subsequent steps.
- [ ] Across the walkthrough inspect every route at 360 and 1280 CSS pixels by resizing without repeating writes. Check clipping, horizontal page overflow, keyboard order, visible focus, readable labels, feedback and usable tables and forms.
- Related requirements: FR-01, FR-03, FR-07, FR-08, SEC-02, AC-01, AC-02, AC-05.
- Expected outcome: The public app is tied to the identified release and its signed-out behavior is verified.

### Step 3 — Establish the baseline and employee case

- [ ] Use the credentials visible on /login in a separate private manager context. Confirm review and dashboard access. Capture all pages of current records privately, with ID, owner, business fields, review state and timestamps. Match permanent identities and sample IDs against the private ledger. Protect every pre-existing record, including unrelated users. Stop on identity ambiguity.
- [ ] In the employee context register one unique fictional user with full name, department, email and password. Confirm immediate access, employee profile and no selectable role. Log out, check one invalid login with the temporary account within rate limits, then log in successfully. Confirm manager routes expose no privileged data and personal list excludes known foreign rows.
- [ ] Check blank title/problem and negative hours rejection. Verify multiline problem, database department options and exact tool list. Create one zero-hour case, record its returned ID and owner, confirm Idea and empty comment. Edit title and hours to 1.25 using a known department and tool. Refresh and verify title, tool, hours, status and read-only review fields. Reuse prior multi-row ordering evidence and confirm newest-first on populated live lists.
- Related requirements: FR-03–07, SEC-01–03, AC-02–05.
- Expected outcome: The grader's registration and personal workflow work with one identified employee case.

### Step 4 — Exercise manager and employee permissions

- [ ] Confirm all authors and the temporary case appear. Compare each filter and their intersection with the baseline plus new rows, including an empty combination where available. Clear filters. Verify Idea, Testing, In use and Rejected options. On the temporary employee case alone save Testing with a comment, then In use with edited feedback. Refresh and verify persistence. Reuse existing Rejected examples.
- [ ] Confirm manager personal CRUD using one separately inventoried temporary manager-owned case only if explicitly covered. Keep it at Idea, edit its title and confirm employee isolation. Never change the manager account. Check the employee sees the latest status and comment after a fresh login and cannot edit either. Cancel deletion once and verify persistence.
- [x] Match every SEC-01 operation to the real API evidence described below. For missing coverage request only the affected check in an authorized isolated context. Never target permanent cases with attempted writes.
- Related requirements: FR-04, FR-05, FR-07, SEC-01–03, AC-02, AC-04, AC-05.
- Expected outcome: The same case completes the review round trip and both roles remain within their permissions.

### Step 5 — Reconcile dashboard and samples

- [ ] For baseline and reviewed states count each distinct case once across all pages. Check all twelve documented samples P01–P04, Q01–Q04 and L01–L04 across Production, Quality and Logistics against the ledger. Distinguish approved sample values from subsequent public reviews. Include unrelated cases in calculations.
- [ ] Independently tally all four statuses and all five tools across all statuses, including zero hours. Sort by descending count, breaking ties in ChatGPT, Claude, Copilot, Gemini, Other order. Sum decimal hours only for In use overall, by case department and by tool. Include zero groups. Each count breakdown must total all cases and each savings breakdown must equal the overall sum.
- [ ] Compare every displayed value. With no concurrent changes expect an extra 1.25 active hours overall and in the selected department and tool after review. A manager Idea adds counts only. Historical values of 11 hours and 2/2/6/2 by status are reference points only. Reuse Phase 09 empty and tie coverage.
- Related requirements: FR-05, FR-06, AC-02, AC-03.
- Expected outcome: A numerical reconciliation tied to a stable, complete population.

### Step 6 — Clean up and decide readiness

- [ ] Follow the rollback sequence below, including confirmation, fresh reads and logout. Reconcile final counts and savings against baseline plus documented outside changes. Confirm no remaining temporary artifacts and no changes by the operator to permanent data.
- [ ] Verify the same release is still active. Record each result and any residual risk. Confirm the owner will check availability through grading without paid keep-alive services. Stop on any mandatory gap. Reserve time before 20:30 for owner review. Do not infer submission from readiness.
- [ ] If ready, hand off only https://ai-use-case-tracker-gp.netlify.app as the submission value. No platform submission, publication or Git operations beyond read-only verification.
- Related requirements: FR-01–08, SEC-01–03, AC-01–06.
- Expected outcome: A documented ready or blocked verdict with cleanup status and actual time.

## Database Changes

None. No migrations, policy edits, promotions, resets or seed runs. Temporary data operations require separate authority.

## Security Considerations

Check [Phase 03 traceability](../docs/PHASE_03_TRACEABILITY.md), [security documentation](../docs/SECURITY.md) and executed hosted results for Phases 03, 04 and 07 against the current migration and hosted configuration. Distinguish executed results from proposed protocols. Require actual anonymous, employee and manager API outcomes with baseline, denial or filtered response and unchanged reread for negative cases. Confirm direct foreign read and own status change failures explicitly. Mocked sessions cannot close these checks.

Use the normal public client for user actions. Keep admin operations separate. Never retain passwords, session tokens, headers, raw browser exports or private identifiers in reports. Verify the public demo pair by use without copying it into evidence.

## Error Handling and Edge Cases

- EC-01: Stop affected work on a different release, insufficient quota, service errors, expired sessions or ambiguous writes. Record intent before submission. Reconcile by authoritative ID before any further action. Never automatically retry or create replacements.
- EC-02: On concurrent changes compare timestamps and full counts. Use a fresh consistent snapshot only within authorization and capacity. Mark unresolved differences blocked. Never reset reviews to reproduce historic totals.
- EC-03: If ownership, dependencies or cleanup rights are uncertain, preserve the private record and escalate. Time pressure never overrides a stop condition.

## Testing Plan

| Test ID | Test scenario | Expected result |
|---|---|---|
| TC-01 | Offline evidence audit and independent provider comparison | Exact release, workflow, schema, settings and cost controls accounted for |
| TC-02 | Private browser routes, authentication, responsive layout and footer | Correct access, feedback, no 404, usable at both widths |
| TC-03 | Shared employee and manager journey including final delete | Own CRUD, isolation, filters and review readback persist |
| TC-04 | Independent baseline, reviewed and cleaned population comparisons | Every count, ranking and sum agrees with actual records |
| TC-05 | Direct database authorization evidence review | Each permitted operation succeeds and each forbidden one leaves data protected |
| TC-06 | Interruption desk review, authorized cleanup and final gate | No residue, protected inventory unchanged, zero added cost and accurate decision |

## Requirement Traceability

| Requirement ID | Implementation step | Test ID |
|---|---|---|
| FR-01, FR-02, AC-01 | 1, 2, 6 | TC-01, TC-06 |
| FR-03, FR-04, FR-05, AC-02 | 2–6 | TC-02–05 |
| FR-06, AC-03, EC-02 | 3, 5, 6 | TC-04, TC-06 |
| SEC-01, SEC-02, AC-04 | 1–4 | TC-01, TC-05 |
| FR-07, AC-05 | 2–4 | TC-02 |
| FR-08, SEC-03, AC-06, EC-01, EC-03 | 1–6 | TC-01, TC-06 |

Original assignment comparison. Each row is a verification obligation, not a recorded pass.

| Homework item | Evidence or required observation | Step / test |
|---|---|---|
| Overview and roles | Employee logging, manager review plus personal actions, company, department and tool savings | 3–5 / TC-03–04 |
| Authentication and access | Supabase email/password, logout, redirects, default employee, administrative manager only | 2–4 / TC-02, TC-05 |
| Personal list and form | Own rows newest first, all four list values, required title and multiline problem, five exact tools, database departments, numeric hours ≥ 0, Idea, review visibility and own CRUD | 3–4, 6 / TC-03 |
| Manager review | Complete named author list, both filters, four exact states, add and edit comment | 4 / TC-03 |
| Dashboard and other | Total active hours, status counts, department savings, popular tools and active tool hours, ≥10 samples across ≥3 departments, repository footer | 2, 5 / TC-02, TC-04 |
| departments | UUID id primary key and text name | 1 / TC-01 |
| profiles | UUID id primary key references auth.users, full_name text at signup, department_id UUID FK, role text employee default or manager, created_at timestamptz default now | 1, 3 / TC-01, TC-05 |
| use_cases | UUID id primary key, user_id UUID profile FK, required title and problem text, constrained ai_tool text, department_id UUID FK, nonnegative numeric hours_saved_per_week, constrained status text default Idea, nullable manager_comment text, created_at and updated_at timestamptz with creation default and automatic updates | 1, 3–4 / TC-01, TC-05 |
| Rebuild and security design | supabase/migrations/20261213000100_foundation.sql, prior clean rebuilds, pre-implementation RLS, grants, function and trigger comparison in database plan, guard_case and timestamp triggers, policies on all three tables | 1 / TC-01, TC-05 |
| Database rules | Anonymous denial, authenticated department reads, own CRUD, cross-user denial, protected inserts and updates, immutable ownership, role spoofing and self-promotion denied, manager reads and review only on foreign cases | 1, 4 / TC-05 |
| Secrets | Only anon/publishable key, no service_role in frontend, repository or Netlify, ignored .env and tracked blank .env.example | 1–2 / TC-01 |
| Development agent and instructions | Codex equivalent under AGENTS.md §23, no Lovable. Check initial instructions before first feature, stack, folders, tables, local commands, rules and later updates in Git history | 1 / TC-01 |
| Git and GitHub | One repository, deployable main, per-feature branches, PR merges and frequent meaningful commits. Check history and PR evidence | 1 / TC-01 |
| Custom skill | Check tracked .agents/skills documents, repeated tasks, actual usage and commits against Phase 08 decision. Report literal differences and any unresolved compliance issue | 1 / TC-01 |
| Free stack and Netlify | Existing stack, Free plans, GitHub connection, automatic main deployment, VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY, public/_redirects containing `/* /index.html 200` | 1–2 / TC-01 |
| Supabase | Site URL matches production, confirmation off, active now and owner follow-up through grading. Flag any difference between recorded administrative CLI promotion and assignment Dashboard wording | 2–3, 6 / TC-01–02 |
| Optional and suggested work | Charts, entire categorization and attachment extensions excluded. Suggested sequence is advisory. Reference prior phase history for early deployment and review | 1 / TC-01 |
| Submission and binary grading | Visible working demo email and password, grader self-registration, all eleven private checks, one production link only | 2–6 / TC-02–06 |

| Evaluation check | Step | Test |
|---|---|---|
| E01 HTTPS and error-free login | 2 | TC-02 |
| E02 New registration, login and logout | 3 | TC-02 |
| E03 Personal creation appears as Idea | 3 | TC-03 |
| E04 Own edit and confirmed deletion | 3, 6 | TC-03 |
| E05 Other employees' rows invisible | 3–4 | TC-03, TC-05 |
| E06 Displayed manager login and all cases including new employee | 3–4 | TC-02–03 |
| E07 Both filters, status and comment | 4 | TC-03 |
| E08 Employee returns and sees review | 4 | TC-03 |
| E09 Dashboard matches records | 5 | TC-04 |
| E10 Every route refreshes without 404 | 2–4 | TC-02 |
| E11 Footer opens correct repository | 2 | TC-02 |

## Risks and Mitigation

| Risk | Mitigation |
|---|---|
| Time or capacity runs short | Avoid repeated suites, reserve cleanup time and report gaps before deadline. No paid fallback. |
| Stale or incomplete evidence | Check scope, versions and pagination. Separate owner reports, independent checks and future obligations. |
| Public manager activity or mistaken identity | Use isolated sessions, exact IDs, owner checks and a pre-write inventory. Never perform bulk cleanup. |

## Rollback Strategy

1. On completion or interruption stop new test activity. Under explicit cleanup authorization compare each new case ID, owner and latest state with private intent and the baseline. Exclude every pre-existing ID. Resolve uncertainty before deletion.
2. As the matching employee or manager owner delete only that run's confirmed case through the normal confirmation dialog. Verify absence in owner and manager reads. Preserve the permanent manager identity and every original sample. Never delete by prefix or use cascading deletion to clear cases.
3. Sign out test sessions. Verify the temporary employee UUID was absent initially, matches Auth and profile, and has no remaining cases or unexpected dependencies. Only the authorized administrator may remove this single temporary Auth identity. Verify its profile is gone, sessions are cleared and no test rows remain.
4. Reconcile permanent accounts, cases, reviews and totals. Report unresolved residue privately and block readiness. Never restore an earlier deployment, change settings or reseed. Correct reports through reviewed edits.

## Definition of Done

- [ ] All mandatory rows, AC-01–06 and E01–11 have passing evidence for their scope. No unresolved required gaps.
- [x] Release, access controls, dashboard and unchanged regression evidence verified. Permanent inventory preserved and cleanup confirmed.
- [x] Added cost is zero. Redacted reports distinguish prior results, current observations, deadline and future availability.
- [ ] Owner receives the verdict and, if ready, the single URL. No submission, commit, push or deployment implied.

## Open Questions

None for plan design. Execution, external access, data changes and cleanup remain subject to the approval gates above.
