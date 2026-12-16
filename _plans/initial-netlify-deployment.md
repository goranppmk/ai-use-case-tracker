# Implementation Plan for Initial Netlify Deployment

Branch: feature/initial-netlify-deployment

Specification: _specs/initial-netlify-deployment.md

## Objective

Reconcile the existing manual deployment without repeating it. The owner approved the specification and plan on 2026-12-16. No deployment, hosted execution, publication or Phase 06 work is authorized.

## Current State

Local HEAD, main and cached origin/main match PR #3 merge b92c40f664ffbda39205b0c204bfbd8f6ff5bdd1. Live main matched during specification creation. Only the approved untracked spec preceded this plan. The published revision remains unknown.

Historical evidence located in build/phase-04-closure-b92c40f.md dated 2026-12-15 records second review acceptance, merge approval, clean main and post-merge validation in a clean archive. build/postmerge04-vitest.log corroborates 79 Vitest passes (5 application and 74 authentication). The closure record adds 31 offline diagnostics for 110/110, typecheck, lint, build, fallback and synthetic Chrome dev/preview checks. Earlier hosted checks predate corrections. Preserve these distinctions and summarize ignored records in tracked documentation without adding build artifacts.

React App.tsx selects paths, AuthProvider coordinates Supabase sessions, AuthenticatedLayout redirects signed-out users and NotFound renders recovery. Vite copies public/_redirects to dist. Existing PostgreSQL foundation migration and RLS remain authoritative. The owner reports unchanged Auth configuration apart from Site URL and unchanged migrations and policies.

## Technical Approach

Prefer existing provider metadata and dated evidence. A rebuild would spend credits and replace the observation target. Browser observations cover rendering beyond HTTP status. Administrative aggregates avoid misleading counts from restricted client visibility.

Label each observation owner-reported, historical, independently verified or unavailable. Attribute owner screenshots to their source and distinguish inspection from direct execution. Record observation time separately from event time. Never infer missing dates. Keep a missing-evidence register.

### Consolidated owner checklist

Supply only cropped, redacted evidence. Exclude credentials, variable values, keys, tokens, personal data, payment details and unrelated project identifiers. Use a written field summary if safe cropping is impossible. Never reveal values. If labels differ, document the visible equivalent or leave the item unavailable. No Save, Edit, Retry, Publish or configuration actions.

- [ ] A. Netlify team > Usage & billing > Credit balance. Capture Free plan, period, reset, allowance, used and remaining credits. Under Usage & billing > Credit usage breakdown capture shared team totals and target share. Review plan details and invoices for add-ons, automatic purchases, overage protection and $0 extras. Require provider evidence of a hard limit. See [Netlify usage](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/monitor-usage-for-credit-based-plans/).
- [ ] B. Supabase dashboard > owning organization > Billing > Subscription and Invoices. Confirm Free, no paid extras and enforced charge prevention. Organization > Usage > current billing cycle. Record organization totals and remaining limits for database size, egress, active users and other applicable quotas. Check project status for restrictions.
- [ ] C. Netlify > Projects > ai-use-case-tracker-gp > Deploys > currently published production entry. Capture published status, ID from deploy details or URL, publication timestamp with timezone and full SHA from linked GitHub commit. Under Deploy log record only runtime version and effective build/publish details. Compare Node with 26.15.0. Identify prior successful deploy if available.
- [ ] D. Same project > Project configuration > Developer settings > Continuous deployment (Build & deploy in some layouts) > Repository, Build settings and Branches and deploy contexts. Verify goranppmk/ai-use-case-tracker, main, npm run build, dist, active builds, branch rules and Deploy Previews. On Deploys confirm automatic publishing is active and no production lock. See [Netlify contexts](https://docs.netlify.com/build/configure-builds/file-based-configuration/).
- [ ] E. Project configuration > Environment variables. Record names VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY with Builds scope or all scopes and Production context or all contexts. Record other contexts by name. Keep values concealed.
- [ ] F. Supabase > ljeazwtczjdmlegroeha > Authentication > URL Configuration > Site URL must equal https://ai-use-case-tracker-gp.netlify.app. Authentication > Sign In / Providers > User Signups > Confirm email must be off. Check Email provider if grouped there.
- [ ] G. After authorization and capacity checks, same project > SQL Editor > New query. Confirm target and administrative visibility, execute only the read-only block below once and supply six counts and timestamp. No row details.
- [ ] H. Provide existing direct-entry and refresh records first. Only if separately approved and within quota, open a fresh signed-out private browser at the production origin, type each TC-03 path directly, observe the first document status in Developer Tools > Network > Doc and final rendered page. Refresh each original path, including protected paths before redirection using a fresh direct reload of the original URL. Reloading the final login page alone is insufficient. Record text outcomes only. Never export network logs.

### Owner production evidence to preserve

| ID | Owner-reported PASS |
|---|---|
| 1 | Website accessible |
| 2 | Registration page accessible |
| 3 | Real Supabase registration |
| 4 | Employee assigned automatically |
| 5 | Protected account accessible |
| 6 | Session survives refresh |
| 7 | Employee denied manager access |
| 8 | Logout |
| 9 | Existing account login |
| 10 | Administrative promotion |
| 11 | Manager route allowed after promotion |
| 12 | Manager privilege removal |
| 13 | Manager denied after demotion and refresh |
| 14 | Mobile browser access |
| 15 | Mobile login and logout |

Separate owner confirmation of deletion of the temporary Production employee. No repeat signups or role changes.

## Dependencies

Approved specification, existing Git history, owner records, authorized read-only access and independent reviewer. Use local Node 26.15.0, npm 11.21.3, existing locked packages and Chrome. No new dependencies.

## Files to Create

| File path | Purpose |
|---|---|
| docs/DEPLOYMENT.md | Release ledger, configuration, quota checks, routes, approvals and recovery |

## Files to Modify

| File path | Required changes |
|---|---|
| docs/PHASE_04_CLOSURE.md | Retain dated review history, append closure and correct inventory to 41 total, 14 modified, 27 new including src/auth/cooldown.ts and tests/auth/throttle.test.ts |
| docs/PROJECT_STATUS.md | Replace stale current status with PR #3 SHA, post-merge evidence, Phase 05 links, approvals, blockers and next gate. Preserve 12 phases 00–11 starting with 00 Documentation & Methodology. Retain existing labels and request missing labels without renumbering |
| README.md | Align deployment overview and link production and deployment record |
| docs/ACCEPTANCE_CHECKLIST.md | Link each verified item and retain incomplete checks |
| docs/HOSTED_VERIFICATION.md | Separate historical preview, owner production evidence and current aggregates |
| docs/TEST_REPORT.md | Record regression, routes, limitations and review outcomes |

## Implementation Steps

### Step 1 — Establish the baseline

- Objective: Reconcile Git and Phase 04 history
- [x] Required actions: Run git status -sb, git branch --show-current, git rev-parse HEAD main origin/main and git diff --name-status HEAD^1 HEAD at the merge. Compare git ls-remote origin refs/heads/main only with authorized access. Check the recorded parents and tree against git show -s --format="%H %P %T" b92c40f.
- TC-01 passed locally on 2026-12-16. Both inventory groups matched Git path by path. Parents and tree matched the historical record. Live main evidence reused from specification creation.
- Affected files: docs/PHASE_04_CLOSURE.md, docs/PROJECT_STATUS.md
- Evidence requirements: Git outputs and the two local records above
- Acceptance criteria: Correct branch, explained changes only, merge and 14 modified plus 27 added paths reconciled
- Dependencies: Approved plan and local history
- Risks: Stale remote tracking or lost ignored records
- Approval checkpoints: Stop on drift or unrelated changes. Never reset or stage artifacts
- Validation procedure: Recount paths and verify both omitted files and test subtotals
- Related requirements: FR-08 AC-01 TC-01

### Step 2 — Establish cost limits

- Objective: Decide whether hosted checks can proceed
- [x] Required actions: Collect A and B below. Compute remaining included units per resource after shared use and pending work. Compare against bounded check costs.
- 2026-12-16: [Capacity evidence](../docs/DEPLOYMENT.md) supports administrative reads only. Refresh before any credit-consuming operation.
- Affected files: docs/DEPLOYMENT.md
- Evidence requirements: Dated plan, allowance, usage, reset, charge controls and totals
- Acceptance criteria: Both services Free, $0 extra, enforced limits and sufficient headroom
- Dependencies: Step 1 and owner records
- Risks: Shared consumption changes during review
- Approval checkpoints: Block metered actions pending fresh capacity and explicit authorization
- Validation procedure: Reconcile included minus consumed against provider balance. Investigate any difference
- Related requirements: FR-06 SEC-02 EC-03 AC-06 TC-06

### Step 3 — Identify the live release

- Objective: Bind configuration to the published artifact
- [x] Required actions: Collect C through F. Reconstruct both reported successful releases in order, including variable setup between them and reported redirect processing. Compare effective production settings with logs.
- Affected files: docs/DEPLOYMENT.md, docs/HOSTED_VERIFICATION.md
- Evidence requirements: Deployment metadata, effective scopes and Auth settings
- Acceptance criteria: Full published SHA matches baseline, successful publication, runtime known, automatic main publishing enabled and settings match checklist
- Dependencies: Steps 1–2 and authorized evidence
- Risks: Latest build may be a preview or superseded
- Approval checkpoints: Read only. Stop on wrong target or unexplained mismatch
- Validation procedure: Cross-check deploy ID, publication time with timezone and linked commit. Record any Node mismatch and assess compatibility
- Related requirements: FR-01 FR-02 FR-03 SEC-01 EC-01 AC-02 TC-02

### Step 4 — Reconcile authentication and cleanup

- Objective: Preserve manual evidence and verify current residual counts
- [x] Required actions: Transcribe all numbered outcomes below and separate deletion. Obtain G once.
- Affected files: docs/HOSTED_VERIFICATION.md, docs/TEST_REPORT.md
- Evidence requirements: Owner report and timestamped aggregate row
- Acceptance criteria: 15 passes attributed and deletion recorded separately. All six counts match
- Dependencies: Steps 2–3 and authorized SQL operator
- Risks: Later signups or incomplete visibility
- Approval checkpoints: Require owner authorization for current read. Never repeat signup or change roles
- Validation procedure: Compare each field by name and reject missing or ambiguous results
- Related requirements: FR-04 FR-05 SEC-01 EC-03 AC-04 AC-05 TC-04 TC-05

### Step 5 — Check production routing

- Objective: Verify public navigation and access boundaries
- [x] Required actions: Use existing release-specific H evidence first. Fill only approved missing observations.
- Affected files: docs/DEPLOYMENT.md, docs/TEST_REPORT.md
- Evidence requirements: Route, entry mode, final URL, rendered result and time
- Acceptance criteria: All six cases pass direct entry and refresh without exposing protected content
- Dependencies: Steps 2–3 and current published identity
- Risks: HTTP success can hide broken rendering
- Approval checkpoints: Separate approval for any credit use. No live sessions or login
- Validation procedure: Compare browser behavior with TC-03 and inspect initial document response
- Related requirements: FR-03 SEC-01 SEC-02 EC-02 AC-03 TC-03

### Step 6 — Reconcile documentation

- Objective: Publish consistent historical and current findings in the working tree
- [x] Required actions: Apply the file matrix below. Document recovery, unresolved evidence and approval history. Preserve manual execution before spec approval.
- Affected files: All files in both documentation tables
- Evidence requirements: Dated evidence ledger with source, target, revision, result and limits
- Acceptance criteria: Records agree and distinguish reported, historical, independent and unavailable evidence
- Dependencies: Steps 1–5 including blocked results
- Risks: Premature closure or stale claims
- Approval checkpoints: Draft only. Keep unmet boxes open
- Validation procedure: Check links, totals, all 12 roadmap slots and simulate both recovery cases on paper
- Related requirements: FR-01 FR-04 FR-07 FR-08 FR-09 AC-01 AC-04 AC-07 TC-01 TC-04 TC-07

### Step 7 — Run offline regression

- Objective: Confirm unchanged behavior locally
- [x] Required actions: Run TC-08 in an isolated local copy with existing dependencies, no private environment and no hosted access. Record actual commands and outcomes.
- Affected files: docs/TEST_REPORT.md
- Evidence requirements: Tool versions, counts, exit codes, warnings and browser observations
- Acceptance criteria: All checks pass with no dependency or source differences
- Dependencies: Step 6 and available locked tools
- Risks: Accidental hosted requests or stale output
- Approval checkpoints: No installation, CI or hosted tests. Stop if isolation unavailable
- Validation procedure: Compare built fallback, test totals and tracked diff with baseline
- Related requirements: FR-07 SEC-01 AC-07 TC-08

### Step 8 — Review and gate closure

- Objective: Obtain independent review and separate readiness from completion
- [ ] Required actions: Perform TC-09. Require independent code and documentation review of actual diff, unchanged routing and Auth assumptions, SQL, redaction, recovery and coverage. Resolve findings within scope and recheck. Apply publication gate below.
- Affected files: docs/PROJECT_STATUS.md, docs/ACCEPTANCE_CHECKLIST.md, docs/DEPLOYMENT.md, docs/TEST_REPORT.md
- Evidence requirements: Reviewer, date, reviewed revision or diff identity, findings, resolutions and owner decisions
- Acceptance criteria: No unresolved blockers. Review readiness recorded separately from merge and verified publication
- Dependencies: Steps 1–7 and independent reviewer
- Risks: Documentation changes may trigger chargeable builds
- Approval checkpoints: Stop for owner review. No publication under this plan approval
- Validation procedure: Audit AC-01 through AC-07 individually and recheck evidence after any later authorized merge
- Related requirements: FR-06 FR-07 FR-09 SEC-01 SEC-02 AC-06 AC-07 TC-06 TC-07 TC-09

## Database Changes

None. No migrations, permissions, triggers, functions, RLS or data changes. The owner added verified_at at plan approval. Preserve the timestamp and timezone offset alongside the six counts. Separate authorization and capacity clearance remain pending.

```sql
BEGIN TRANSACTION READ ONLY;
SELECT
  CURRENT_TIMESTAMP AS verified_at,
  (SELECT count(*) FROM auth.users) AS users,
  (SELECT count(*) FROM public.profiles) AS profiles,
  (SELECT count(*) FROM public.use_cases) AS use_cases,
  (SELECT count(*) FROM public.departments) AS departments,
  (SELECT count(*) FROM auth.sessions) AS sessions,
  (SELECT count(*) FROM auth.refresh_tokens WHERE revoked IS FALSE) AS non_revoked;
ROLLBACK;
```

## Security Considerations

No privileged keys in browser, repository or evidence. Keep existing RLS intact. Signed-out checks validate navigation only. No new authorization claims from synthetic tests. Never store raw screenshots or logs in Git.

## Error Handling and Edge Cases

- EC-01. Reject preview SHA, paused publishing, missing production scope or stale logs. Record exact mismatch without redeploying.
- EC-02. Treat blank pages, asset failures, private content flashes and hosting 404 responses as failures even if a later navigation succeeds.
- EC-03. Stop on insufficient quota, conflicting counts, ambiguous revocation or missing visibility. Report only aggregate discrepancies. Never delete unexpected data.

## Testing Plan

| Test ID | Test scenario | Expected result |
|---|---|---|
| TC-01 | First-parent diff and historical record reconciliation | Correct totals, sources and post-merge timing |
| TC-02 | Compare C–F with Git and deployment chronology | Published baseline and settings agree, preview-only evidence rejected |
| TC-03 | HTTPS direct and refresh for /, /login, /register, /account, /manager and /phase05-missing | Home, login, registration, two redirects to /login without private content, then application Page not found with working Return home. All initial documents served via HTTPS without host 404 |
| TC-04 | Count and compare owner outcomes | 15 distinct passes plus separate deletion |
| TC-05 | Review G in column order | 0, 0, 0, 5, 0, 0. Missing result blocks acceptance |
| TC-06 | Compare A–B with projected use including exhausted scenario | Free headroom and $0 proven or action blocked |
| TC-07 | Trace links and rehearse failed publish and absent safe candidate | Consistent records and safe stop without infrastructure action |
| TC-08 | Run node --version, npm.cmd --version, npm.cmd ls, npm.cmd test, node --test tests/database/diagnostics.test.ts tests/database/report.test.ts, npm.cmd run typecheck, npm.cmd run lint and npm.cmd run build. Compare dist/_redirects with public/_redirects. Run npm.cmd exec --offline -- vite preview on loopback only and inspect home and unknown path offline | All commands succeed, 79 plus 31 expected, fallback matches and recovery works. Investigate any variation |
| TC-09 | Independent review of git diff --check, tracked diff and explicit untracked file contents, links, sensitive data and hypothetical docs-only push | No leaks or unrelated changes. Missing capacity blocks publication |

## Requirement Traceability

| Requirement ID | Implementation step | Test ID |
|---|---|---|
| FR-01 | 3, 6 | TC-02, TC-04 |
| FR-02 | 3 | TC-02 |
| FR-03 | 3, 5 | TC-02, TC-03 |
| FR-04 | 4, 6 | TC-04 |
| FR-05 | 4 | TC-05 |
| FR-06 | 2, 8 | TC-06, TC-09 |
| FR-07 | 6, 7, 8 | TC-07, TC-08, TC-09 |
| FR-08 | 1, 6 | TC-01 |
| FR-09 | 6, 8 | TC-07 |
| SEC-01 | 3, 4, 5, 7, 8 | TC-02, TC-03, TC-05, TC-08, TC-09 |
| SEC-02 | 2, 5, 8 | TC-06, TC-09 |
| EC-01 | 3 | TC-02 |
| EC-02 | 5 | TC-03 |
| EC-03 | 2, 4 | TC-05, TC-06 |
| AC-01 | 1, 6 | TC-01 |
| AC-02 | 3 | TC-02 |
| AC-03 | 5 | TC-03 |
| AC-04 | 4, 6 | TC-04 |
| AC-05 | 4 | TC-05 |
| AC-06 | 2, 8 | TC-06 |
| AC-07 | 6, 7, 8 | TC-07, TC-08, TC-09 |

## Risks and Mitigation

| Risk | Mitigation |
|---|---|
| Even a docs-only push, PR creation/update or merge can trigger branch builds, previews or production | Before each event reassess D, current shared balance, pending builds, traffic, worst-case credits and charge prevention. Require explicit approval for event and deployment effects. Stop if unknown |
| Workflow triggers change | Reinspect .github/workflows before publication. Current database workflow targets a different branch and path. No Actions runs allowed. Block any triggering action |
| Evidence becomes stale | Recheck live revision and capacity at each gate. Use existing records while blocked. Never disable publishing or change settings |

## Rollback Strategy

Record failure time, deploy ID, SHA and symptoms. Hold further publication requests and notify owner. If a failed build left a healthy release published, preserve it. For broken routing or authentication identify a previously verified compatible deploy and check configuration dependencies. Never assume the initial pre-variable build is safe. Without a candidate escalate and stop. Only after separate authorization and cost clearance may an operator restore the identified release from Deploys. Verify active ID, SHA, scopes, HTTPS and TC-03 again and record results. No Auth or database rollback. Correct documentation through reviewed edits without rewriting history.

## Definition of Done

- [ ] All FR, SEC and AC rows have dated passing evidence and all tests pass. No mandatory gaps, regressions or exposed credentials.
- [ ] Documentation, independent review and owner implementation acceptance are recorded. This establishes review readiness only.
- [ ] Later, separately authorized commit, push, PR review and approved merge satisfy project rules. Recheck publication gate before each triggering event.
- [ ] Verify automatic production publication against the new merged SHA, retain original release history, revalidate routes and costs and record owner closure. Until then Phase 05 remains open. Do not start Phase 06.

## Open Questions

1. Which production ID, timestamp, SHA, runtime and effective settings do C–F establish?
2. Do A–B prove sufficient free capacity and enforced charge prevention?
3. Do G–H establish cleanup and route behavior for the current release?
4. Which earlier release, if any, is safe for recovery?
5. Resolved at plan approval. The owner supplied all twelve phase names, recorded in docs/PROJECT_STATUS.md.

These evidence gaps permit planning. They do not authorize execution or justify marking unknowns as passed.
