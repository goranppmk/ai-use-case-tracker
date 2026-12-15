# Implementation Plan for Database Foundation and Security

**Step 7 review, 2026-12-15.** Checkmarks record technical verification within Phase 03. See the [evidence matrix](../docs/PHASE_03_TRACEABILITY.md) and [closure gates](../docs/PHASE_03_CLOSURE.md). The approved scope is unchanged. Earlier execution instructions are historical. Frontend workflows and formal closure remain pending.

Branch: feature/database-foundation-and-security

Specification: _specs/database-foundation-and-security.md

## Objective

### Mandatory zero-cost policy for every current and future phase

The entire AI Use-Case Tracker must incur zero additional financial cost. Use only free service plans and open-source tools. Use Supabase Free and Netlify Free exclusively for their respective services. GitHub Actions may consume only the included free allowance. Never add payment methods, start paid subscriptions or trials requiring payment details, enable paid usage or overage billing, purchase software, licenses or computing resources, or upgrade Windows for this project.

Stop before any potentially chargeable action. If free resources are unavailable, exhausted or uncertain, stop and propose a free alternative. The same constraint is recorded in AGENTS.md.

Rebuild Phase 03 from versioned migrations and prove database enforcement with real Supabase sessions locally and on one dedicated Free project. Keep the frontend unchanged. Exclude deployment, permanent demo accounts, business samples and optional features.

## Current State

Planning baseline before implementation. See the review record above for current results.

PR #1 is merged. The specification, original plan and amended CI preparation are approved as of 2026-12-13. Phase 03 migration and test files are local candidates. The frontend remains credential-free. No stack has run.

## Technical Approach

### Approved GitHub Actions amendment for Steps 1 and 5 (2026-12-13)

The current Windows host remains unsupported after restart. Propose running the local Supabase stack on a disposable standard Linux runner with Docker in the existing private repository. This replaces only the local execution environment. Keep Step 6 separate and blocked. A fallback is an existing compatible Linux machine available at no charge with owner approval.

**Before any run, including reruns**, obtain authorized evidence of the repository owner's free plan, remaining included Actions minutes and storage, pending consumption across repositories, runner eligibility and enforced blocking of paid usage and overages. Check current billing rules and allow for rounding, setup, cleanup and concurrent consumption. Reserve enough free capacity for the full bounded job. A budget alert alone is insufficient. Record the date, calculation and decision without billing identifiers. Unknown cost or insufficient capacity blocks execution. No trial run to measure cost.

**Approval sequence.** Local preparation only is approved. The workflow is absent from main, so use a filtered feature push instead of workflow_dispatch. First obtain explicit commit approval. Include the workflow change in the reviewed push with exact head message `ci: authorize Phase 03 database verification`. Check the diff against the remote base, other automation, runner availability and cost before a push. Never modify billing or main to enable CI.

After quota confirmation and separate authorization for repository variable access, set PHASE03_APPROVED_SHA to the exact reviewed commit hash. Require explicit approval for both the push and one execution before pushing. Clear the variable after the event with owner authorization. No secrets belong in this variable. Reject forced pushes, deletions, other actors and reruns. A matching event can still create a skipped run. Budget approval is a human prerequisite, never inferred from a variable. Any further run requires fresh review, a new qualifying change and authorization.

Compare controls before choosing them.

| Control | Benefit | Limitation or risk |
|---|---|---|
| Row Level Security (RLS) | Filters visible and target rows and checks resulting rows | Cannot reliably identify targeted columns. Self-querying profile policies can recurse. |
| Triggers | Inspect old and new rows and reject a statement atomically | Value comparisons miss same-value assignments. Trigger order and signup failures need tests. |
| Database functions | Encapsulate narrow reads or privileged writes | Definer rights can leak data. A write function alone leaves direct table writes to secure. |
| Column privileges | Reject supplied fields before mutation | Broad table grants override restrictions. Both app roles share authenticated. |

Use RLS for rows, explicit grants for immutable and insert fields, column-specific triggers for conditional edits and small functions for signup and author names. Keep ordinary case writes on the table API. Resolve manager status through the caller's own readable profile.

For registration, a public lookup function could track live choices but adds anonymous database access requiring separate approval. Choose a static JSON list of IDs and labels outside the frontend. Match it exactly to migration rows in tests. Publish changes together in future registration work. Authenticated forms will read departments directly.

Official references checked 2026-12-13 for design only.

- Access controls and signup — [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security), [Column grants](https://supabase.com/docs/guides/database/postgres/column-level-security), [Functions](https://supabase.com/docs/guides/database/functions), [User management](https://supabase.com/docs/guides/auth/managing-user-data), [API exposure](https://supabase.com/docs/guides/api/securing-your-api), [Triggers](https://www.postgresql.org/docs/current/sql-createtrigger.html), [Function security](https://www.postgresql.org/docs/current/sql-createfunction.html).
- Environment and validation — [Free plan](https://supabase.com/docs/guides/platform/billing-on-supabase), [Local CLI](https://supabase.com/docs/guides/local-development/cli/getting-started), [Migrations](https://supabase.com/docs/guides/deployment/database-migrations), [API keys](https://supabase.com/docs/guides/api/api-keys), [Password Auth](https://supabase.com/docs/guides/auth/passwords), [Rate limits](https://supabase.com/docs/guides/auth/rate-limits), [Numeric types](https://www.postgresql.org/docs/current/datatype-numeric.html).

## Dependencies

Use Git, Node 26.15.0 and npm 11.21.3. Pin compatible stable Supabase CLI and @supabase/supabase-js development versions and lock dependencies during implementation. Use Node's TypeScript support and assertions. The selected local workflow requires the CLI and a free Docker-compatible runtime such as Podman with virtualization, image access, disk space and available ports. Docker Desktop itself is optional. Hosted Dashboard operations require neither. No separate PostgreSQL server or paid service.

Local setup needs no cloud login. Bind services to loopback or isolate them by firewall. Enable email/password signup, disable confirmations, anonymous sign-ins and extra seed loading. Match hosted PostgreSQL major version and API exposure. Record versions and settings.

For hosted work obtain explicit account and project authorization. Require a Free organization with available quota and an operator permitted to create projects, configure Auth and Data API, migrate, inspect users and promote profiles. Confirm tier, region and dedicated empty target. Generate a unique database password. Enable email/password signup, disable Confirm Email and anonymous sign-ins, enable Data API for public application objects, exclude private helpers and avoid extra redirect allowlists. Defer Netlify Site URL until deployment. Record settings separately. Stop on cost or permission issues.

## Files to Create

Create `.github/workflows/database-verification.yml`, `tests/database/ci.sh` and `tests/database/ci.ts`. Type-check the helper and stop on the first CI rate limit. Preserve the full security suite.

| File path | Purpose |
|---|---|
| supabase/config.toml | Reproducible local settings |
| supabase/migrations/<timestamp>_foundation.sql | One transactional migration including grants, seed, policies and triggers |
| docs/registration-departments.json | Public choices only |
| tests/database/security.ts | Explicit Node integration runner with setup and verification stages |
| tests/database/catalog.sql | Read-only schema and privilege inventory |
| docs/SECURITY.md, docs/TEST_REPORT.md | Access model, operator procedure and redacted evidence |

## Files to Modify

| File path | Required changes |
|---|---|
| package.json, package-lock.json | Locked development tools and separate test:db command |
| .gitignore | Exclude supabase/.temp/ and supabase/.branches/ |
| AGENTS.md, README.md | Keep setup, architecture and commands synchronized |
| docs/PROJECT_STATUS.md, docs/ACCEPTANCE_CHECKLIST.md | Record evidence and phase boundaries |

## Implementation Steps

Progress on 2026-12-13 is recorded in the [test report](../docs/TEST_REPORT.md). Original step and Definition of Done boxes remain open until their full outcomes are verified.

- [x] Confirm approvals, branch and Phase 02 closure. Pin and reinstall tools. Verify the CLI reads the configuration.
- [x] Compare migration department literals with the offline JSON.
- [x] Repeat credential-free frontend regression checks and record results.
- [x] Prepare the isolated CI configurations and administrative verification locally.
- [x] Confirm free capacity and execution approval before validating Steps 2–4 against PostgreSQL.
- [x] Run Step 5 twice and compare local results. Stop before Step 6.

### Step 1 — Prepare isolated environments

- [x] Check branch, approvals, baseline and exclusions. Verify versions, lock tools, configure local services and confirm hosted prerequisites.
- Related requirements: FR-01, SEC-08.
- Expected outcome — Reproducible tooling with separate local and hosted targets.

### Step 2 — Define the model

- [x] Draft the transaction, keys, checks, indexes, defaults, department rows and matching JSON. Keep access closed until Step 4.
- Related requirements: FR-02, FR-03, FR-04, FR-06, FR-07, FR-08, FR-09, FR-12.
- Expected outcome — Deterministic data model and registration contract.

### Step 3 — Bind registration to profiles

- [x] Add transactional profile creation, validate metadata and document administrative promotion.
- Related requirements: FR-04, FR-05, FR-06, SEC-03.
- Expected outcome — Each successful signup has one employee profile.

### Step 4 — Enforce access

- [x] Complete the same migration with grants, policies, author lookup, write guards and timestamp maintenance. Review every exposed path before application.
- Related requirements: FR-09, FR-10, FR-11, FR-12, SEC-01 through SEC-07.
- Expected outcome — Only permitted rows and fields can change.

### Step 5 — Prove two local builds

- [x] Create the runner and catalog checks. Execute the local protocol twice and compare results before hosted application.
- Related requirements: FR-10 through FR-12, SEC-01 through SEC-08.
- Expected outcome — Two equivalent clean builds with repeatable authorization evidence.

### Step 6 — Verify the hosted project

- [x] After authorization create and configure the dedicated project, verify target and review pending migration. Obtain explicit live migration approval, apply once and repeat API checks with fresh identities.
- Related requirements: FR-01, FR-05, FR-11, FR-12, SEC-01 through SEC-08.
- Expected outcome — Separate hosted evidence and confirmed fixture cleanup.

### Step 7 — Verify regression and document closure

- [x] Run credential-free regression checks. Record Phase 02 PR #1, full merge hash above, synchronized main and successful post-merge checks with verified evidence. Distinguish earlier detached tests and new reruns. Report missing evidence explicitly. Record Phase 03 branch, spec, plan, approvals, commands, results, gaps and next action.
- Related requirements: FR-13, SEC-08.
- Expected outcome — Accurate review package with no deployment or UI claims.

## Database Changes

Use public tables. All columns are NOT NULL except manager_comment. No extra columns. Primary keys are unique. Foreign keys use NO ACTION on update and delete except profile deletion cascades from auth.users. Only listed defaults apply.

| Table | Columns and constraints |
|---|---|
| departments | id uuid PK, name text unique nonblank |
| profiles | id uuid PK referencing auth.users.id, full_name text nonblank, department_id uuid referencing departments.id, role text employee or manager default employee, created_at timestamptz default now() |
| use_cases | id uuid PK default gen_random_uuid(), user_id uuid referencing profiles.id default auth.uid(), title and problem text nonblank, ai_tool text, department_id uuid referencing departments.id, hours_saved_per_week numeric, status text default Idea, manager_comment text nullable default null, created_at and updated_at timestamptz default now() |

Require a non-whitespace character in required text, preserving multiline problems. Check exact tools ChatGPT, Claude, Copilot, Gemini, Other and statuses Idea, Testing, In use, Rejected. Require hours >= 0 and strictly below numeric positive infinity, excluding both infinities and PostgreSQL NaN while retaining fractions. No rounding or arbitrary cap.

Add B-tree indexes on profiles(department_id), use_cases(user_id, created_at DESC, id DESC), use_cases(department_id) and use_cases(status) alongside PK and unique indexes. Request descending creation time then descending ID for stable lists. Apply department and status equality filters independently or together.

Use fixed UUID prefix 00000000-0000-4000-8000- followed by 000000000001 through 000000000005 respectively for Production, Quality, Logistics, Finance and HR. Insert once without silently ignoring conflicts. No users or cases in migrations. Append future corrections as new migrations.

After auth.users insertion, a private definer trigger requires JSON strings full_name and department_id in raw_user_meta_data. Reject missing, blank or malformed fields, parse the UUID and require a current department backed by the FK. Insert the Auth ID, trimmed name and validated department with employee default. Ignore supplied roles, IDs and times. Propagate failures to roll back signup. Later metadata changes never synchronize privileges. Promote only the verified profile UUID manually in Studio or hosted Dashboard and sign in afresh.

## Security Considerations

Revoke inherited or default broad application grants from PUBLIC, anon and authenticated on new objects. Enable RLS on all three tables in the same transaction. Grant only authenticated access below. Use a non-null auth.uid() and authenticated policies. Keep anonymous Auth disabled.

- Departments allow SELECT only. Profiles allow SELECT only where id equals auth.uid(). No client profile mutations. Check manager membership by matching that self-visible profile and role, never metadata. No profile policy consults profiles.
- Cases allow SELECT for owner or manager, DELETE for owner only, INSERT with owner check and UPDATE with owner-or-manager checks on both old and resulting rows. Require an existing caller profile for case access. Grant INSERT only on title, problem, ai_tool, department_id and hours_saved_per_week. Grant UPDATE on those five plus status and manager_comment. Deny explicit insert review fields, IDs, ownership and server times even when values match defaults.
- Use invoker BEFORE UPDATE OF triggers on the five business columns requiring ownership and on both review columns requiring manager membership. Managers can do both on their own rows. Raise on any forbidden target including same-value assignments. Run a final BEFORE UPDATE trigger to reject identity, ownership or creation-time differences and set updated_at from the server clock. Never silently strip forbidden changes. A raised error cancels the entire statement. RLS can separately filter invisible rows.
- Provide one authenticated invoker RPC (remote procedure call) returning only author ID and full_name via a private definer helper. Inside the helper require the current manager profile and return only distinct authors with cases. Join by UUID in the caller. Accept no caller identity arguments. Use a trusted non-client owner with only necessary access, explicit owner-specific read policies where needed and profile insert permission for signup. Fix an empty search_path, qualify objects, avoid dynamic SQL, deny client schema creation and revoke default function execution. Grant authenticated only the wrapper and necessary private lookup execution and schema usage. Keep trigger functions inaccessible through API. Audit exposed schemas, views, functions, GraphQL if enabled and upsert paths for bypasses.
- Use VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY only for public settings. Preserve blank .env.example. Inject test URL, public key and temporary passwords into a separate process privately. Validate target and key type before requests. Keep admin login, database password and CLI token in an operator password manager or secure credential store. Use interactive login and password prompts, never command arguments. No service-role key needed. Suppress raw CLI startup output, request bodies, headers, tokens, environment dumps and raw errors. Use allowlisted result fields only. Rotate exposed secrets and halt on leakage.

## Error Handling and Edge Cases

- EC-01 — Reject stale departments transactionally. Refresh choices and reselect before retrying. Never substitute another department or expose Auth internals.
- EC-02 — Identify authors by UUID even with matching names and departments.
- EC-03 — Keep feedback through owner edits and compare the entire row after mixed requests.
- EC-04 — Pair empty results with known fixtures and positive controls. Treat transport failures as inconclusive.
- EC-05 — Exercise malformed, null and whitespace inputs, invalid references, case errors, special numbers and forged server fields directly.
- EC-06 — Inspect each empty build before creating identities. Fail on missing choices or unexpected fixtures.

## Testing Plan

### Owner-authorized feature push procedure

1. Limit push events to feature/database-foundation-and-security and changes to the workflow path. Require goranppmk on the original repository, approved SHA and exact commit message. Use one standard ubuntu-24.04 job with a 45-minute maximum only if full free capacity is confirmed. End verification at minute 38 from the first step and reserve up to five minutes for cleanup with remaining margin. No parallel builds, automatic reruns, larger runners, uploaded caches or artifacts. Pin actions by SHA, grant contents read only and never persist checkout credentials.
2. Verify tool versions and Docker isolation. Follow the two-copy protocol below sequentially on the same revision. Generate fresh private inputs per copy, restrict endpoints to loopback, suppress CLI credentials and never print environment values, tokens, identities or raw database output.
3. For this runner only, replace interactive Studio operations with equivalent local administrative assertions subject to approval. Check settings and catalog, run setup, reconcile all accepted and rejected registrations, verify the exact three employee profiles and zero cases, then run rollback-only duplicate checks. Match fixture 2 by UUID and inventory, promote exactly one employee and verify the complete profile delta. Run verify with fresh real Auth sessions. Keep administrative access separate from API tests. Stop on ambiguity, skipped checks or failure.
4. Reconcile fixtures and stop each isolated stack even on failure where possible. Report incomplete cleanup as unresolved. Compare sanitized schema, seeds and scenario results across both copies. Record revision, versions, outcomes and actual allowance consumed. Apply existing TC-01 through TC-12 and AC-01 through AC-08 mappings without claiming hosted coverage. Timeout or incomplete evidence leaves Step 5 open. Recheck cost and approval before any retry.

### Existing verification protocol

Use two new unlinked working copies with distinct local project IDs, ports and empty volumes. Verify identical migration hashes and no remote link. Run npm ci and npm exec -- supabase start once per copy to apply migrations on first initialization. Verify migration history and catalog before fixtures. Run TC-01 through TC-10 in each, then compare under TC-12. Never reset a hosted database. Stop local stacks after verification and remove only approved disposable resources.

In a separate authorized hosted checkout use npm exec -- supabase login, npm exec -- supabase link --project-ref <verified-ref>, npm exec -- supabase migration list and npm exec -- supabase db push --dry-run. Check the target again and apply npm exec -- supabase db push only after approval. Repeat TC-01 through TC-10 and compare with local evidence. Use Dashboard or Studio for catalog checks, Auth inventory and promotion only as administrative evidence.

Run npm run test:db -- setup then npm run test:db -- verify after manual promotion. Require explicit target selection and isolated nonpersistent supabase-js clients for employee A, employee B, manager and anonymous. Register three unique fictional accounts with random passwords and a run identifier. Keep the private run inventory outside Git. Use only public keys and real user sessions, including direct REST probes. Serialize signup, reuse sessions, check actual Auth limits, honor Retry-After or bounded backoff on 429 and reconcile uncertain signup results before retrying. Report exhausted limits as blocked.

For every denial establish a readable target or baseline count, capture sanitized status, error category, returned rows and exact count where available. Request mutation representations. Require a relevant error or demonstrably filtered zero rows. Independently reread with a separate authorized owner or manager session and compare every field, timestamp and record count. For invalid signup also check Auth inventory and missing profile administratively. Never count an unrelated error as a pass.

With explicit cleanup authorization, delete only recorded run cases through their owners, demote the temporary manager, sign out and delete only verified run Auth IDs administratively. Check profile cascade and absence of leftovers. On interruption reconcile IDs before cleanup, retain a private recovery list and report outstanding counts. Never bulk-delete by name or department.

| Test ID | Test scenario | Expected result |
|---|---|---|
| TC-01 | Inspect settings, tier, catalog, types, keys, defaults, indexes, checks, grants, triggers, functions, RLS and choices. | Exact design and five matching pairs before fixtures. |
| TC-02 | Exercise every tool, multiline input, zero, fractions, bad spelling, nulls, blanks, missing fields, bad FKs, negative hours and literal NaN and infinity strings. Probe duplicate PKs in isolated rollback-only local constraint checks. | Valid data round-trips. Invalid writes fail without changes. |
| TC-03 | Read JSON offline. Register with forged role and valid details, then missing, non-string, malformed, blank and stale data. | Exactly one correctly timed employee profile per success. No orphan account. |
| TC-04 | Try metadata escalation, profile insert, replacement, self and foreign role edits and deletion as both roles. Compare before and after manual promotion. | Only administrative promotion grants review access. |
| TC-05 | Anonymous CRUD on each table, invalid tokens, authenticated department reads and writes, self and foreign profiles, RPC and embeds. Include unrelated profile before its first case. | Only allowed reads. No unrelated profile fields or author enumeration by employees. |
| TC-06 | A and B each create multiple cases, list, read, edit every business field after review and delete own fixtures. | Correct defaults, newest first, feedback preserved, deletion confirmed. |
| TC-07 | Target B as A and reverse with shared name and department. Probe ID, lists, counts, filters, joins, edit, delete, forged author and transfers. | No disclosure or mutation. Positive owner reads succeed. |
| TC-08 | Both roles supply review fields on insert. Employees change, clear or resubmit review fields with edits. Probe PUT, upsert, batch writes, direct helper calls and alternate exposed APIs. | No bypass, partial mixed edit or extra row. |
| TC-09 | Manager checks UUID/name pairs, single, combined and empty filters, all statuses, invalid status, comment creation and edits, own CRUD and review. Attempt foreign business edits, mixed edits, transfer and delete. | Only permitted changes persist and authors see reviews. |
| TC-10 | Compare creation, delayed owner edit and delayed review. Forge IDs and times on insert and update. | Initial times match, updated_at advances, identity and creation stay fixed. |
| TC-11 | Check Git exclusions, tracked and candidate files, logs, reports and dist. Without credentials run npm ci, npm ls, npm test, npm run lint, npm run typecheck and npm run build. Repeat Phase 02 dev and preview navigation, footer and fallback checks. | Five original tests pass unchanged, all checks succeed, no secret findings or backend requests. |
| TC-12 | Rehearse README, compare both clean runs and separate hosted evidence. Normalize generated identities, timestamps and object IDs. Check security guide, merge history, post-merge results and cleanup. | Equivalent schema, seed, grants, policies, functions, triggers and authorization outcomes. Accurate redacted records. |

Interleave TC-06 through TC-10 so known rows survive through review and denial checks. Fail the runner on missing configuration, skipped assertions or mismatches. Record dates, versions, sanitized commands, expected and actual outcomes and limitations per environment.

## Requirement Traceability

See [current verification by requirement](../docs/TEST_REPORT.md#traceability) for evidence and gaps. The mapping below identifies planned coverage.

| Requirement ID | Implementation step | Test ID |
|---|---|---|
| FR-01 | Step 1, Step 6 | TC-01, TC-12 |
| FR-02 | Step 2 | TC-01, TC-02, TC-10 |
| FR-03 | Step 2 | TC-01, TC-03, TC-12 |
| FR-04 | Step 2, Step 3 | TC-01, TC-03, TC-04 |
| FR-05 | Step 3 | TC-03, TC-04 |
| FR-06 | Step 2, Step 3 | TC-01, TC-03, TC-05 |
| FR-07 | Step 2 | TC-01, TC-02, TC-06, TC-10 |
| FR-08 | Step 2 | TC-02, TC-09 |
| FR-09 | Step 2, Step 4 | TC-06, TC-10 |
| FR-10 | Step 4, Step 5 | TC-06, TC-07, TC-08, TC-09 |
| FR-11 | Step 4, Step 5 | TC-05, TC-09 |
| FR-12 | Step 2, Step 4, Step 5 | TC-01, TC-12 |
| FR-13 | Step 7 | TC-11, TC-12 |
| SEC-01 | Step 4 | TC-01, TC-05 |
| SEC-02 | Step 4 | TC-04, TC-05, TC-09 |
| SEC-03 | Step 3, Step 4 | TC-03, TC-04, TC-05 |
| SEC-04 | Step 4 | TC-06, TC-07, TC-08, TC-09, TC-10 |
| SEC-05 | Step 4 | TC-06, TC-08 |
| SEC-06 | Step 4 | TC-08, TC-09, TC-10 |
| SEC-07 | Step 4, Step 5 | TC-03, TC-04, TC-05, TC-06, TC-07, TC-08, TC-09, TC-10, TC-12 |
| SEC-08 | Step 1, Step 5, Step 7 | TC-11, TC-12 |
| EC-01 | Step 3 | TC-03, TC-04 |
| EC-02 | Step 4, Step 5 | TC-05, TC-07, TC-09 |
| EC-03 | Step 4, Step 5 | TC-06, TC-08, TC-09 |
| EC-04 | Step 5 | TC-05, TC-07, TC-09 |
| EC-05 | Step 2, Step 3, Step 4 | TC-02, TC-03, TC-08, TC-09, TC-10 |
| EC-06 | Step 2, Step 5 | TC-01, TC-12 |
| AC-01 | Step 1, Step 5, Step 6 | TC-01, TC-12 |
| AC-02 | Step 2, Step 3, Step 4 | TC-02, TC-06, TC-10 |
| AC-03 | Step 3, Step 4, Step 6 | TC-03, TC-04 |
| AC-04 | Step 2, Step 3, Step 4, Step 6 | TC-01, TC-03, TC-05 |
| AC-05 | Step 4, Step 5, Step 6 | TC-06, TC-07, TC-08 |
| AC-06 | Step 4, Step 5, Step 6 | TC-08, TC-09, TC-10 |
| AC-07 | Step 5, Step 6, Step 7 | TC-03, TC-04, TC-05, TC-06, TC-07, TC-08, TC-09, TC-10, TC-11, TC-12 |
| AC-08 | Step 7 | TC-11, TC-12 |

## Risks and Mitigation

| Risk | Mitigation |
|---|---|
| Local runtime unavailable or hosted drift | Check resources and versions first. Report blocked verification without weakening the two-run requirement. |
| Broken signup or excessive privileges | Verify rollback, function ownership, grants and negative probes locally before hosted application. |
| Rate limits or interrupted cleanup | Pace requests, preserve private fixture inventory and reconcile before retry. |
| Wrong target or leaked credentials | Verify project reference and pending history, isolate secrets and redact at capture. |

## Rollback Strategy

Stop on discrepancies. Correct unapplied work on the branch and repeat both clean runs. On hosted failure verify migration history and transaction state. With approval restrict affected access, preserve data and apply a reviewed forward correction through a new migration. Restore recorded settings only with authorization. Never reset hosted data, edit applied history or disable RLS to recover. Rerun affected checks and document residual risk.

## Definition of Done

- [x] FR-01 through FR-13 and SEC-01 through SEC-08 verified.
- [x] AC-01 through AC-08 supported by passing TC-01 through TC-12 including all edge cases.
- [x] Two clean local runs and independent hosted verification documented, fixtures removed.
- [x] Phase 02 functionality and tests preserved, closure recorded and documentation synchronized.
- [x] No exposed secrets or unresolved security failures.
- [x] Ready for owner implementation review. Commit, push, pull request and merge remain separate approval steps.

## Open Questions

Historical approval questions at planning time. The owner subsequently approved controlled executions and hosted steps individually. Those permissions have been consumed.

1. Can the owner confirm sufficient free capacity, effective spending blocks and no chargeable downstream triggers?
2. Will the owner separately authorize commit, temporary repository variable management, push and one execution?

No execution or account changes are approved. Hosted work, implementation acceptance and Phase 04 remain outside scope.
