# Implementation Plan for Sample Data & UI

Branch: feature/sample-data-ui

Specification: _specs/sample-data-ui.md

## Objective

Deliver the approved Phase 10 assessment dataset, public manager login and only necessary English UI fixes by 17 December 2026, 19:00 Europe/Skopje. This plan authorizes no operations.

## Current State

Main at 6cb4811 includes the Phase 09 dashboard. Login and Register share AuthForm, which lacks demo guidance. Existing employee forms, manager review and dashboard already handle the required data. The department catalog includes Production, Quality and Logistics. Hosted records and available capacity require fresh confirmation before provisioning. The regression baseline is 221 Vitest and 31 offline Node checks.

## Technical Approach

Use the existing application manually for twelve rows. A privileged seed script or migration would add credential handling and bypass normal workflows. Use one fictional employee per department, a separate manager and a private operator record of verified IDs. Prefix each title with its literal sample label below. The problem column supplies the employee's problem text. A dash means no comment.

| Department / fictional author | Title | Problem | Tool | Hours/week | Final status | Manager comment |
|---|---|---|---|---:|---|---|
| Production / Mira Vale | [Sample P01] Shift handover | Supervisors rewrite downtime notes into a handover each shift. | ChatGPT | 2.5 | In use | Shift leads verified the draft against machine logs. |
| Production / Mira Vale | [Sample P02] Scrap workbook | Planners rebuild scrap-rate formulas for each batch. | Copilot | 1.5 | In use | Keep the weekly formula spot check. |
| Production / Mira Vale | [Sample P03] Changeover checklist | Operators search several manuals for setup steps. | Claude | 2 | Testing | Compare drafts with both approved line checklists. |
| Production / Mira Vale | [Sample P04] Maintenance brief | Technicians group repeated fault notes by hand. | Gemini | 1 | Idea | — |
| Quality / Tomas Reed | [Sample Q01] Inspection summary | Inspectors consolidate defect notes across three shifts. | Claude | 3 | In use | Inspectors confirmed the defect totals. |
| Quality / Tomas Reed | [Sample Q02] Audit index | Auditors manually tag evidence by control number. | Gemini | 0.75 | In use | Retain links to the source documents. |
| Quality / Tomas Reed | [Sample Q03] Complaint themes | Analysts reread complaint summaries to identify recurring defects. | ChatGPT | 1.25 | Testing | Check missed defects against last week's review. |
| Quality / Tomas Reed | [Sample Q04] Label inspection | A vision tool must distinguish smudged date codes. | Other | 0 | Rejected | The trial missed faint print on glossy labels. |
| Logistics / Lena Brook | [Sample L01] Delivery schedules | Dispatchers compare carrier schedules to find conflicting slots. | Copilot | 2.25 | In use | Dispatch confirmed conflicts against booking records. |
| Logistics / Lena Brook | [Sample L02] Delay notices | Coordinators rewrite the same delay explanation for each route. | ChatGPT | 1 | In use | Confirm revised arrival times before sending. |
| Logistics / Lena Brook | [Sample L03] Pallet reconciliation | Clerks manually flag mismatched pallet references. | Copilot | 1.5 | Idea | — |
| Logistics / Lena Brook | [Sample L04] Freight estimates | Dispatchers look up surcharges across changing rate sheets. | ChatGPT | 2 | Rejected | Drafts used expired rates on two routes. |

**Independent sample-only expectations.** Count all twelve records for frequency. Idea 2, Testing 2, In use 6, Rejected 2. Only P01, P02, Q01, Q02, L01 and L02 contribute hours.

| Department | Weekly hours | Tool in frequency order | All cases | Active weekly hours |
|---|---:|---|---:|---:|
| Production | 2.5 + 1.5 = 4 | ChatGPT | 4 | 2.5 + 1 = 3.5 |
| Quality | 3 + 0.75 = 3.75 | Copilot | 3 | 1.5 + 2.25 = 3.75 |
| Logistics | 2.25 + 1 = 3.25 | Claude | 2 | 3 |
| Finance | 0 | Gemini | 2 | 0.75 |
| HR | 0 | Other | 1 | 0 |
| Total | 11 | All | 12 | 11 |

Department and tool columns are independent breakdowns. Reconcile other records and changed reviews separately using the same rules. Never hardcode figures or alter records to match this baseline.

## Dependencies

Existing React, Tailwind, Supabase Auth, database protections, Netlify Free and installed test tooling. No new packages, services or environment variables. Require separate owner authorization for external access, writes, administrative actions, public release and verification. Confirm free capacity and charge prevention before each applicable run. Stop if uncertain.

## Files to Create

| File path | Purpose |
|---|---|
| docs/SAMPLE_DATA.md | Approved inventory, manual procedure, recovery and independent totals without private identifiers |
| tests/auth/demo.test.tsx | Login-only content, warning and unchanged form behavior |

## Files to Modify

| File path | Required changes |
|---|---|
| src/components/AuthForm.tsx | Login-only guidance using existing panel styles |
| src/styles.css | Only if measured wrapping, focus or contrast issues require a scoped fix |
| README.md | Link to the procedure and explain the shared demo |
| docs/PROJECT_STATUS.md, docs/TEST_REPORT.md, docs/ACCEPTANCE_CHECKLIST.md, docs/HOSTED_VERIFICATION.md | Record actual approvals, results, reused evidence and outstanding Phase 11 checks as applicable |

## Implementation Steps

### Step 1 — Prepare and rehearse the inventory

- [x] Document the table, totals and procedure. Walk through empty, partial, complete and conflicting inventories using isolated fictional records offline. Verify the current access-control files against prior evidence.
- Related requirements: FR-01, FR-02, FR-03, SEC-02, SEC-03.
- Expected outcome: A reviewed list of intended actions and a repeatable no-change path.

### Step 2 — Verify identities before publication

- [x] After authorization, use one operator and a quiet window. Confirm target, free limits, departments and suitability for public manager access. Inspect existing identities and cases privately. Stop on sensitive data or unverified matches. Keep an owner-controlled private ledger of account IDs, case IDs, sample codes, pending actions and confirmed outcomes, separate from passwords and Git.
- [x] Register only missing verified-new identities through normal signup with distinct, dedicated addresses and passwords. Use the three authors above and one permanent fictional manager, Alex Vale in Production. Confirm new employee roles and identity ownership. Have the authorized administrator manually promote only the verified manager ID in Supabase. Confirm fresh manager login and ordinary employee access in separate sessions. Retain the account through grading.
- Related requirements: FR-03, FR-04, SEC-01, SEC-02, SEC-03.
- Expected outcome: Four known demo identities with exactly one designated public manager.

### Step 3 — Populate and reconcile

- [x] Before each action, compare the full inventory by verified owner ID, sample code and recorded row ID. Check title, problem, department, tool and hours. Skip verified matches. Reject duplicate codes, wrong owners, unexpected edits and missing previously confirmed IDs. Record intent before submitting once. Each employee creates only never-created rows in My use cases. Confirm Idea and blank comment, then record the returned or independently verified ID.
- [x] Use manager review only for pending initial reviews on verified untouched rows. Recheck current values before saving and verify after refresh. Preserve completed reviews even if later changed. Resume only unambiguous pending work. Repeat the inventory pass with zero writes and compare both dashboard breakdowns and filters.
- Related requirements: FR-01, FR-02, FR-03, SEC-02, SEC-03.
- Expected outcome: Twelve identifiable samples with verified authors and no duplicate accounts or cases.

### Step 4 — Add minimal login guidance

- [x] In AuthForm below the heading, only on login, render a labeled block with the verified public demo email and password as selectable, wrapping text. Explain manual sign-in, sign-out and Sign up for a separate employee account. State “Shared demo. Anyone using this manager login can read all cases and change reviews. Enter fictional data only.” Leave inputs empty, preserve validation and cooldown, and avoid auto-login. Use synthetic placeholders only in isolated tests before public values are approved.
- [x] Check existing pages at both widths. Fix only reproduced issues, preserving navigation, footer, status text and feedback. Document any wider defect before expanding scope.
- Related requirements: FR-04, FR-05, SEC-01, SEC-03.
- Expected outcome: Clear public access instructions with no private account details or redesign.

### Step 5 — Validate and hand off

- [x] Run the local checks below, record evidence and seek implementation review. Carry forward unchanged authorization evidence. After separately approved release, share a single production checklist with Phase 11 and link its results to both phases. Keep unverified criteria pending.
- Related requirements: FR-01 through FR-05, SEC-01 through SEC-03.
- Expected outcome: Reviewable local results and one final production verification record.

## Database Changes

None. No changes to the foundation migration, schema, policies, grants, functions or triggers. Authorized sample records and administrative role assignment are operational data only.

## Security Considerations

Keep existing RLS for row visibility, grants and triggers for protected fields, and existing lookup functions. No new authorization paths. Only the intentionally public demo pair may appear in the login UI and resulting public bundle. Never put employee passwords, tokens, admin credentials or service keys in source, logs, screenshots or reports. Confirm the demo password grants no mailbox or unrelated access. Sample labels identify content only and confer no permissions.

## Error Handling and Edge Cases

- EC-01: On uncertain signup or save, stop and reconcile fresh authoritative state before any retry. Never infer ownership from a name, title or email. Escalate lost records, missing departments and ambiguous partial reviews to the owner.
- EC-02: Preserve zeros and fractions, account for extra rows, and inspect empty filters and long text at both widths.
- EC-03: On stale sessions, sign out and verify identity again. Respect rate limits. Pause on denied access, unavailable credentials or uncertain quota. Never substitute another login.

## Testing Plan

| Test ID | Test scenario | Expected result |
|---|---|---|
| TC-01 | Compare sample inventory, author visibility, both filters and independent arithmetic during provisioning | Four rows per department, all statuses and tools, 11 active hours before external adjustments |
| TC-02 | Rehearse initial, partial, repeated, changed-review and collision cases offline, then repeat authorized inventory read-only | Only missing actions proposed, conflicts stopped, no duplicate writes or review resets |
| TC-03 | Test login and signup rendering locally. Once in Phase 11 use fresh private HTTPS sessions for displayed login, manager personal actions, logout, redirects, separate employee signup, Idea creation, edit, manager filtering and review, employee confirmation and confirmed deletion of authorized test rows | Only login shows the dedicated pair and warning. Both roles work, dashboard reflects changes and samples remain intact |
| TC-04 | Compare relevant migration, auth, repository and role paths with Phase 03, 06, 07 and 09 evidence in docs/HOSTED_VERIFICATION.md and docs/PHASE_03_TRACEABILITY.md | Reuse verified signed-out denial, isolation, protected inserts, updates, ownership, roles, review limits and dashboard access. For gaps or changed controls obtain approval for targeted real API checks only |
| TC-05 | Locally inspect all routes at 360 and 1280 CSS pixels, keyboard, focus, labels, contrast, long content, loading, empty, invalid, error and success states. Include footer destination and direct refresh of every route in the shared production pass | No clipping, page overflow, inaccessible actions or refresh 404s |
| TC-06 | Run npm.cmd test, node --test tests/database/diagnostics.test.ts tests/database/report.test.ts, npm.cmd run typecheck, npm.cmd run lint and npm.cmd run build. Inspect diff and public output for unintended credentials | All original 221 + 31 checks retained and passing, new tests counted separately, no skips or private material |

## Requirement Traceability

| Requirement ID | Implementation step | Test ID |
|---|---|---|
| FR-01, FR-02, AC-01, AC-04 | 1, 3, 5 | TC-01, TC-03 |
| FR-03, EC-01, AC-02 | 1, 2, 3 | TC-02 |
| FR-04, SEC-01, EC-03, AC-03 | 2, 4, 5 | TC-03, TC-04, TC-06 |
| FR-05, EC-02, AC-05 | 4, 5 | TC-05 |
| SEC-02, SEC-03, AC-06 | 1, 2, 3, 5 | TC-03, TC-04, TC-06 |

## Risks and Mitigation

| Risk | Mitigation |
|---|---|
| Public manager access exposes all records and permits review edits | Confirm fictional-only content before release, warn users and reconcile current figures before grading |
| Concurrent edits or rate limits interrupt setup | One operator, private checkpoints, no automatic retries or resets |
| Duplicate hosted work near deadline | Reuse applicable evidence and record one shared final pass with timestamps and deployed revision |

## Rollback Strategy

Stop provisioning and preserve the ledger. Obtain explicit approval before reverting UI changes through a PR or disabling, demoting or rotating a compromised demo identity. Removing public text alone cannot revoke access. Never bulk-delete data. Only separately authorized cleanup may remove verified unchanged rows created by the failed run, using their owners. Preserve all other records and reconcile counts.

## Definition of Done

- [x] Twelve samples, identities, repeatability and current totals verified. No private information exposed.
- [ ] Local checks and all applicable security evidence accepted. Documentation and owner review complete.
- [ ] Approved PR merged and deployment verified. The shared Phase 11 pass closes outstanding AC-01 through AC-06 evidence, confirms active Supabase and live demo availability for grading, and records the single Netlify submission URL. Do not claim final closure earlier.

Local review candidate prepared on 17 December. Step 5 release checks remain deferred to the shared Phase 11 pass. See docs/ACCEPTANCE_CHECKLIST.md.

## Open Questions

None.
