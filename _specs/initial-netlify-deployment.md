# Spec for Initial Netlify Deployment

Branch: feature/initial-netlify-deployment

## Summary

Phase 05 reconciles a manual release made before specification approval. Preserve that chronology and all approval gates. Establish which revision is live, whether authentication and routing work, whether test data is gone and whether continued operation meets the $0 requirement.

On 2026-12-16 local main and live GitHub main matched PR #3 merge b92c40f664ffbda39205b0c204bfbd8f6ff5bdd1. The initial checkout was clean. The repository contains the required SPA fallback. Production identity, capacity and database counts remain unverified.

## Functional Requirements

- FR-01: Record the owner's initial successful deployment and subsequent successful deployment after configuring both variables. The reported target is ai-use-case-tracker-gp at https://ai-use-case-tracker-gp.netlify.app with HTTPS and processed redirects.
- FR-02: Establish the published production deploy ID, timestamp, status, full SHA, actual Node.js version, linked goranppmk/ai-use-case-tracker repository, automatic publishing from main, npm run build and dist. Confirm VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY apply to production builds and document other contexts by name only.
- FR-03: Verify direct access and refresh behavior. Confirm Supabase ljeazwtczjdmlegroeha uses the production origin as Site URL with email confirmation disabled. Record the owner's report that existing authentication, migrations and RLS were retained.
- FR-04: Preserve these owner-reported production passes separately from previous local and hosted checks.
  - Website and registration page opened. Real signup assigned employee access. Account access survived refresh.
  - Employee manager access was denied. Logout and existing-account login succeeded.
  - Manual promotion allowed manager access. Removal of privileges followed by refresh denied access.
  - Mobile access, login and logout succeeded. The owner confirmed deletion of the temporary Production employee.
- FR-05: Establish post-test cleanup using dated read-only SQL aggregates. Preserve discrepancies for review.
- FR-06: Record current Free plans, billing period, included and remaining Netlify credits, shared usage, Supabase headroom, charge prevention, add-ons and actual additional costs.
- FR-07: Require docs/DEPLOYMENT.md to capture configuration, evidence sources, dates, limitations and recovery. Align README, acceptance checklist, hosted verification and test report with verified outcomes.
- FR-08: Correct docs/PHASE_04_CLOSURE.md to 41 paths, 14 modified and 27 added including src/auth/cooldown.ts and tests/auth/throttle.test.ts. Update docs/PROJECT_STATUS.md with PR #3, merge SHA, Phase 05 branch and approval state. Preserve earlier review history. Attribute the reported completed independent review, clean merge and 110/110 tests, types, lint, build and browser passes. Separate pre-merge records from any dated post-merge evidence.
- FR-09: Define recovery for failed publishing, broken routes or incorrect authentication. Record affected revision, suspend further releases pending owner review, identify a compatible known-good published version and require explicit approval and free capacity before restoration. Verify revision, configuration, HTTPS and access controls after recovery. Escalate if no safe version exists. Frontend restoration leaves database and Auth settings untouched.

## Out of Scope

- Application changes, new accounts, repeated role tests, database writes, unrelated projects, new keys, dependencies, billing changes and Phase 06. No release, rollback, workflow or Git publication is authorized by this specification.

## Dependencies

- Official assignment, approved authentication work, current provider records, existing authorized access and owner evidence. Prior hosted cleanup predates this release.

## Security Requirements

- SEC-01: Keep variable values, credentials, private records and tokens out of evidence. Maintain RLS and protected routes. Never expose privileged keys.
- SEC-02: Restrict checks to the named targets. Require confirmed free capacity and enforced charge prevention before metered checks. Stop if uncertain. Use existing redacted records instead. Require separate approval for infrastructure changes or credit consumption.

## Possible Edge Cases

- EC-01: Latest build differs from published production, publishing is paused or variables apply only to previews.
- EC-02: HTTP success masks an empty page, missing assets or a protected content flash.
- EC-03: New registrations change counts, token revocation is ambiguous or shared usage exhausts credits.

## Acceptance Criteria

- [ ] AC-01: Git evidence and corrected inventories agree on the merge and all 41 paths. Each validation has a source and timing or an explicit timing gap.
- [ ] AC-02: Published SHA matches the verified release baseline. Provider evidence confirms all FR-02 settings and FR-03 Auth settings.
- [ ] AC-03: HTTPS direct loads and refreshes pass TC-03 without 404 or protected content disclosure.
- [ ] AC-04: Every FR-04 outcome and cleanup statement is attributed to the owner with no implied rerun.
- [ ] AC-05: One current snapshot confirms zero auth.users, public.profiles, public.use_cases, auth.sessions and non-revoked auth.refresh_tokens, with exactly five public.departments.
- [ ] AC-06: Dated capacity and billing evidence confirms Free operation, sufficient remaining quota, no paid extras or overages and $0 additional cost.
- [ ] AC-07: Deployment and related records agree, include recovery and disclose unresolved issues. Missing mandatory evidence blocks closure.

## Open Questions

- Which revision and runtime are published, and what are the effective build scopes and automatic publishing settings?
- Can dated provider records confirm capacity, cost controls, Site URL, route behavior and cleanup? Which earlier release, if any, is safe to restore?
- Which validations have separately dated post-merge records?

## Testing Guidelines

- TC-01: Compare first-parent merge changes with both inventories and distinguish regression dates from merge dates (AC-01).
- TC-02: Compare production metadata, build log and masked settings with FR-02 and FR-03. Flag preview-only evidence or a stale SHA (AC-02).
- TC-03: Check existing evidence for /, /login, /register, /account and /manager on direct entry and refresh. Expect public pages or signed-out redirection to login. Check an unknown path for application-level recovery (AC-03).
- TC-04: Match each desktop, role transition and mobile result to the owner's record (AC-04).
- TC-05: Compare all six aggregate counts to AC-05. Treat unavailable counts as unknown and report unexpected rows without deleting them.
- TC-06: Reconcile period usage with remaining allowance and charge controls. Reject exhausted or unconfirmed capacity (AC-06).
- TC-07: Review documentation against a failed release and a missing recovery candidate without executing rollback (AC-07).
