# Phase 03 technical closure review | 2026-12-15

**Implementation and Step 7 accepted by the owner. Phase remains open.** The [matrix](PHASE_03_TRACEABILITY.md) covers all mandatory technical criteria. The [ledger](TEST_REPORT.md) records individual attempts and the [hosted record](HOSTED_VERIFICATION.md) separates administrative work from real-session tests.

## Branch review

Compared feature/database-foundation-and-security at b206c1622897a64bf3925687187f0aad9d8fd18b plus pending documentation against main at c262180dbd4b32e7e833eb63943596641a848660. Both heads matched origin. Six commits comprise the foundation and five controlled verification revisions.

- One transactional migration supplies reference data, three RLS tables, constraints, indexes, signup and update triggers, restricted helpers and case_authors. Local Supabase configuration and offline registration choices accompany it.
- Locked CLI 3.6.0 and supabase-js 2.120.0 development dependencies, database TypeScript project, diagnostics, redacted reporting, catalog checks and real-session tests. Library declaration checking is relaxed only in the database project.
- Workflow gates include branch, workflow path, actor, commit message and approved SHA. Approval variable absent after execution. Keep all gates in place. No new workflow run.
- Operator guidance, approvals, acceptance status and evidence updated. No change to the official assignment, src, public, existing application tests or empty environment template. No blocking defect identified in review.

[PR #1](https://github.com/goranppmk/ai-use-case-tracker/pull/1) merged on December 13. The main tree matches the earlier detached feature tree at 0faa104. The separate post-merge record build/phase-02-closure-c262180.md confirms clean install, dependency checks, 5/5 tests, lint, types, build, Chrome development and preview navigation, reload, fallback, footer and credential checks. Step 7 freshly tested the Phase 03 feature revision. Verification of main after a future Phase 03 merge remains mandatory.

## Investigation and recovery

1. Run 49404361121 exposed seven authenticated case_authors GET failures in A across TC-05, TC-07 and TC-09 (403/42501). Counts and row comparisons were blocked. The B diagnostic failure did not identify its inner cause and did not recur. The reconstruction of 12 extra historical records (eight JWT check events and four shell events) remains unconfirmed because their IDs were lost. The revised reporter separates shell events and checks both key formats.
2. Run 49603351919 isolated the same fault in both environments. Nine authenticated requests per copy failed with permission denied on schema auth. The rpc.auth predicate failed despite uid execution permission. tracker_lookup lacked effective schema USAGE. A grant statement in the original draft did not establish that privilege.
3. The migration role postgres could use auth but lacked grant option. Following the [Supabase private helper approach](https://supabase.com/kb/troubleshooting/permission-errors-when-granting-custom-roles-access-to-the-auth-schema-9e32e7), the pre-deployment correction placed auth.uid() in tracker_private.current_user_id(), a zero-argument postgres-owned SECURITY DEFINER with empty search path. Only tracker_lookup besides the owner may execute it. Direct auth access stays prohibited. The restricted lookup checks the caller profile and existing authors. The public invoker accepts no identity. No widening of profile visibility or edits to applied history.
4. [Run 49605699566](https://github.com/goranppmk/ai-use-case-tracker/actions/runs/49605699566) passed 22 RPC checks per copy and 20 authenticated author reads overall. Forged arguments, private routes and missing or malformed identities failed closed. Two sets of 4,313 plus four comparisons gave 8,630 passes and 330 unchanged denial snapshots.
5. Hosted verification included ten successful author reads. The owner manually promoted Review Sample in Dashboard after three employee registrations. Administrative reads confirmed only that candidate became manager. Independent sessions verified actual rights. All 4,195 automated outcomes matched both CI baselines. Including 93 reviewed checks gives 4,288 applicable passes, zero failures, blocks or omissions and 165/165 unchanged snapshots. The 29 CI-only IDs are listed separately in the matrix.
6. Two administrative cleanup attempts stopped before mutation because the Windows command shim truncated multiline SQL. A two-column read isolated the issue. After reconciliation, guarded single-line operations demoted one manager and removed three matched accounts. Owners removed five cases and six sessions signed out. Step 7 confirmed zero users, profiles, cases and sessions and five original departments. No cleanup remains.

## Residual items and financial record

Security Advisor returned zero findings. Defer repeated Auth evaluation warnings for departments_read, profile_read, active_profile, case_read, case_insert, case_delete and case_update pending workload measurements. Four earlier unused-index notices (profiles_department, cases_by_author, cases_department, cases_status) were absent on final inspection. Retain policies and indexes. Raw local evidence and the hosted operator harness are ignored files. Reproduction of live tests needs separate approval.

Additional cost $0. The five controlled runs reserved an estimated 12 included Linux minutes cumulatively. Step 7 used zero new Actions minutes. Supabase remains on the owner-confirmed Free Nano configuration. No billing changes or deployment.

## Proposed publication

**Commit** `docs: reconcile Phase 03 database verification and closure evidence`

**PR title** Verify the Supabase database foundation and role-based access controls

**Proposed PR description**

> Adds the reproducible database foundation, registration choices, restricted author lookup and controlled security tests. Includes the verified migration already applied once on the dedicated Free project. Do not replay it.
>
> Verification passed in two disposable CI stacks and on the hosted project with manual Dashboard promotion. All fixtures were removed. Local tests, type checking, lint, build and Chrome regression passed. Review the matrix, private helper boundary and deferred performance findings. Frontend authentication and deployment remain out of scope.

The owner authorized the documentation commit, feature push and PR creation only. Require approved review and merge, synchronize main, repeat applicable regression and record the result before formal closure.

## Phase 04 dependencies

The backend is ready for future authentication planning. Phase 04 requires separate authorization, specification and plan. Before frontend use, review moving supabase-js to runtime dependencies. Use only VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (public publishable or anon key) in ignored .env.local. Keep .env.example empty. Never put privileged keys, passwords or management tokens in Vite or logs. Use synchronized department choices, reject stale selections, send full_name and department_id and derive role from the database. Plan session restoration, logout, protected routes, error handling and tests. Dashboard promotion remains administrative. Defer demo data, public demo credentials, Netlify and Auth redirects.
