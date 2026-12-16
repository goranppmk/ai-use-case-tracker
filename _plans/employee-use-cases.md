# Implementation Plan for Employee Use Cases

Branch: feature/employee-use-cases

Specification: _specs/employee-use-cases.md

## Objective

Give employees and managers a protected **My use cases** workspace for their own estimates and read-only review outcomes. Follow docs/PROJECT_SPEC.md. Independent specification review passed. The owner approved the plan after independent review with zero blockers. See [offline results and owner acceptance](../docs/TEST_REPORT.md#phase-06-offline-implementation).

## Current State

At 1fc4cc8, App selects paths and AuthenticatedLayout gates private pages. Account links managers to Manager. AuthProvider exposes a role phase, insufficient to distinguish two employees. The singleton client verifies users and profiles and controls transport. Registration uses offline choices. No personal case UI exists.

## Technical Approach

Add /my-use-cases under the existing guard with a link from Account. Keep one page with inline details, a shared editor and native delete dialog. Keep the database authoritative. Use cursor reads to avoid offset shifts after insertions, and returned rows to distinguish confirmed mutations from filtered requests. No optimistic writes or review controls.

## Dependencies

Reuse locked React, TypeScript, Vite, Tailwind, supabase-js, Vitest, jsdom, Testing Library and Node diagnostics. Keep existing approved public configuration, Free services and $0 limit. No package, environment, authentication setting or deployment changes. Previews share production data.

## Files to Create

| File path | Purpose |
|---|---|
| src/pages/MyUseCases.tsx | List, details, feedback and confirmation |
| src/useCases/CaseForm.tsx | Shared accessible editor |
| src/useCases/model.ts | Row decoding, validation and decimal comparison |
| src/useCases/repository.ts | Scoped queries and mutation projections |
| src/useCases/useWorkspace.ts | Request lifecycle and reconciliation |
| tests/useCases/model.test.ts | Field and precision boundaries |
| tests/useCases/repository.test.ts | Request contracts, pagination and failure responses |
| tests/useCases/workspace.test.tsx | Both roles, interaction and races |

## Files to Modify

| File path | Required changes |
|---|---|
| src/App.tsx, src/components/AuthenticatedLayout.tsx, src/pages/Account.tsx | Protected path and navigation |
| src/auth/client.ts, src/auth/controller.ts, src/auth/state.ts | Bind case access to verified sessions through existing provider state |
| src/styles.css | Responsive wrapping, focus and dialog styles |
| tests/auth/ (affected fixtures) | Extend verified state and transport coverage without weakening assertions |
| README.md, AGENTS.md, docs/PROJECT_STATUS.md, docs/TEST_REPORT.md | Document route, conventions, evidence and gaps |

## Implementation Steps

### Step 1 — Bind the workspace to verified access

- [x] Extend verified state with an opaque, generation-specific case access handle created after user and profile checks. Keep user ID and session tag inside its scope. Key the private page by generation. Preserve Manager navigation, shared footer, logout and signed-out login replacement.
- [x] Invalidate synchronously on controller invalidation, logout, pagehide or teardown. Clear rows, selections, errors, dialogs and drafts. Restore only after fresh verification. Abort obsolete reads and guard every completion including finally by scope and request sequence.
- Related requirements: FR-01, FR-09, SEC-01, SEC-05.
- Expected outcome: Even same-role switches cannot reuse a workspace.

### Step 2 — Define exact field and row contracts

- [x] Use the five specification labels and required fields. Reject blank or whitespace-only title/problem and multiline titles. Preserve problem line breaks. Allow exactly ChatGPT, Claude, Copilot, Gemini, Other and a selected UUID in the loaded department set.
- [x] Keep hours as text with decimal input hints. Validate the entire finite decimal literal, including exponent handling by decimal point movement with bounds checked before expansion. Reject blank, malformed, negative, NaN and infinity. Preserve zero and fractions. Reject values beyond exact PostgreSQL numeric capacity with a field error. Never use floating-point conversion for storage, equality or display.
- [x] Send decimal strings and select hours_saved_per_week::text on reads and returned rows. Compare normalized decimal strings without rounding. Verify projection and payload compatibility before relying on them. Stop for review on incompatible transport. SDK request and fixture response passed. [Owner SQL verification](../docs/HOSTED_VERIFICATION.md#phase-06-owner-verification) confirmed exact storage for the reported decimal.
- Related requirements: FR-02–03, FR-06, FR-08, SEC-05.
- Expected outcome: A title-only change cannot corrupt a precise estimate.

### Step 3 — Read the complete personal list

- [x] Filter every case read by verified user_id, including manager reads. Check decoded ownership before display. Order created_at DESC, id DESC using cases_by_author. Fetch bounded batches (e.g. 50), continuing strictly before the final raw timestamp or at that timestamp with smaller UUID. Preserve timestamp precision and encode only validated cursor values. Continue until empty even after short batches. Reject repeated cursors, deduplicate by ID and restart from the top on refresh.
- [x] Load live departments ordered by ID through exhaustion, map names and keep lookup failures separate. Show title, tool, exact weekly hours and textual Idea, Testing, In use or Rejected. Expose full problem, department and comment inline with a clear absent-comment label. Offer Refresh and empty-state creation. Never mark partial results complete.
- Related requirements: FR-01–02, FR-06, FR-08, SEC-02, SEC-04.
- Expected outcome: Both roles see all their cases in creation order including ties.

### Step 4 — Implement verified writes

- [x] Lock synchronously before awaiting anything, including department validation. Disable conflicting controls for Enter and clicks. Insert only the five business fields. Require one returned owned row with matching values, Idea and null comment. Capture its server ID. Never upsert.
- [x] Re-read the selected owned row before editing. Patch only changed business fields at any status. Scope update and delete by ID plus owner. Never send a stale row or condition on updated_at alone because a review changes it. Let the trigger advance updated_at. Verify one matching returned row and submitted changes, then refresh for current review and order.
- [x] Confirm deletion with the selected title and retain its ID independently. Require exactly that owned ID returned. Cancel, Escape or dismissal writes nothing. Refresh after confirmation, including final removal.
- Related requirements: FR-04–08, SEC-02–04.
- Expected outcome: Reviews survive concurrent edits and identical titles cannot redirect deletion.

### Step 5 — Handle uncertainty and accessible interaction

- [x] Implement the recovery rules below. Separate write confirmation from refresh errors. Retain valid input for correction within the same verified scope.
- [x] Reuse English form and button conventions. Associate labels and inline errors, focus the first invalid field, announce progress and outcomes, keep visible focus and keyboard dialog containment. Restore focus to the invoker or next case/create action after removal. Wrap long plain React text and preserve multiline formatting at both widths.
- Related requirements: FR-03, FR-07–09, SEC-01, SEC-05.
- Expected outcome: Failures are recoverable without blind resubmission or false success.

### Step 6 — Verify and document

- [x] Execute the offline and browser scenarios below after approval. Map existing direct evidence to unchanged controls and record any missing verification separately. Record actual commands and outcomes once. Stop for implementation review.
- Related requirements: AC-01–09.
- Expected outcome: Reviewers can distinguish UI coverage, real authorization evidence and open gaps.

## Database Changes

None. Preserve 20261213000100_foundation.sql. Row Level Security limits rows and requires an active profile. Column grants exclude system fields and protected inserts. Triggers distinguish owner business changes from manager reviews and maintain timestamps. Existing functions support identity and author lookup. No new function or migration is needed.

## Security Considerations

Use the existing checked client transport. Bind each request to the verified session at dispatch, checking the actual outgoing bearer against the captured session in memory before fetch so SDK session changes cannot redirect a pending insert. Reject mismatches before transmission. Keep tokens out of React state, logs and evidence. Recheck profile on access failures and unexpected empty results before treating them as genuine emptiness. Fail closed on lost access. Never query outside owner scope to diagnose a missing ID. Render no raw HTML or provider errors.

## Error Handling and Edge Cases

- Missing, failed or empty department lookup blocks save and offers reload. Revalidate membership before submission. Handle foreign-key rejection by refreshing choices and requiring a valid selection without substituting the profile department.
- For definite rejection, show a safe operation-specific error. Zero affected rows mean unconfirmed or unavailable. Refresh without disclosing existence or recreating a missing row.
- On timeout, response loss, malformed confirmation or uncertain server error, stop progress but retain a write barrier. Disable transport mutation retries. Reconcile by fresh owned reads under verified access. Compare update fields by ID or check deletion absence. Report observed state separately from proof of this request. A confirmed write followed by failed refresh allows read retry only.
- For uncertain creation compare a complete pre-submit owned ID baseline with refreshed IDs and exact fields. Show possible new entries for review. Identical values, even one match, cannot prove authorship of a request. An immediate empty read cannot prove failure. Never replay or offer a direct retry. Require reconciliation and explicit user review before a new independent action. Keep unresolved requests blocked if reads fail or execution may still be pending. A fresh session starts with a fresh list and no queued intent.

## Testing Plan

| Test ID | Test scenario | Expected result |
|---|---|---|
| TC-01 | Both roles, mixed owners, empty, tied microseconds, duplicate titles, short capped batches, later page failure and older edit | Exact owner order, complete details, no skipped IDs or false empty state |
| TC-02 | Both roles, all tools, other department, zero, fractions and long decimal, cancel and reload | One insert per submission, exact five values, owner and defaults, cancel sends nothing |
| TC-03 | Both forms, blanks, whitespace, invalid choices, malformed/negative/nonfinite values, exponent boundaries and correction | Inline errors, retained input, no invalid request or precision loss |
| TC-04 | Delayed, failed, empty and removed departments including save race | Save blocked or rejected safely, reload recovers |
| TC-05 | Both roles edit every field at four statuses, cancel, concurrent review, reload | Latest comment/status preserved, unchanged identity and order, automatic update clock |
| TC-06 | Duplicate titles, cancel, Escape, confirm, denial, missing and last row | Only confirmed ID removed after reload, correct focus and empty state |
| TC-07 | Real anonymous, two employees and manager, own CRUD and foreign reads/updates/deletes plus offline manager query inspection | Anonymous denied, employees isolated, manager reads all directly but only own in UI, foreign content and deletion protected |
| TC-08 | Direct forged owner, protected inserts, reassignment, employee review, invalid tool/department/hours and permitted manager review | Denied or filtered writes leave independent rereads unchanged, authorized review persists |
| TC-09 | Failed reads and mutations, zero rows, double Enter/click, lost response after commit, delayed commit and identical candidates | Single dispatch, no false success, read-only recovery before further action |
| TC-10 | Signed-out URL, expiry, revoked profile, logout, history restore and account switch during load, form, confirmation and SDK dispatch | No stale data, feedback or wrong-session write |
| TC-11 | Keyboard workflow at 360 and 1280 CSS pixels with long text, markup and multiline comments | Inert text, readable statuses, labels, announcements, focus and no horizontal overflow |
| TC-12 | Existing navigation, recovery, protected routes, new suites and quality checks | Preserve 5 application, 74 auth and 31 diagnostic checks, report new results separately |

Run npm test, node --test tests/database/diagnostics.test.ts tests/database/report.test.ts, npm run typecheck, npm run lint and npm run build once per relevant revision. Use offline fixtures for controlled failures and browser checks with isolated simulated data. Verify actual persistence and transport separately where authorized.

For TC-07/08 reuse [Phase 03 evidence dated 2026-12-15](../docs/PHASE_03_TRACEABILITY.md) FR-07–11 and SEC-02–07 with [test ledger](../docs/TEST_REPORT.md) and [hosted record](../docs/HOSTED_VERIFICATION.md). Match individual assertions to actual contexts. Historical database results do not verify new UI or decimal transport. For uncovered assertions only, use authorized isolated real API contexts per docs/SECURITY.md with before/after rereads and cleanup. Leave gaps open if unavailable. No hosted action, workflow or publication without separate owner authorization, confirmed free capacity and enforced charge prevention.

## Requirement Traceability

| Requirement ID | Implementation step | Test ID |
|---|---|---|
| AC-01 FR-01–02 SEC-04 EC-01 | 1, 3 | TC-01, TC-07 |
| AC-02 FR-03–04 SEC-02 EC-05 | 2–5 | TC-02, TC-09 |
| AC-03 FR-03, FR-08 EC-02–03 | 2–5 | TC-03–04 |
| AC-04 FR-02, FR-05–06 SEC-03 EC-04 | 2–4 | TC-05, TC-08 |
| AC-05 FR-07 EC-01, EC-04 | 4–5 | TC-06, TC-09 |
| AC-06 SEC-01–04 | 1, 3–4, 6 | TC-07–08 |
| AC-07 FR-08 SEC-01, SEC-05 EC-04–06 | 1, 3–5 | TC-09–10 |
| AC-08 FR-06, FR-09 SEC-05 EC-02 | 3–5 | TC-11 |
| AC-09 | 6 | TC-12 |

## Risks and Mitigation

| Risk | Mitigation |
|---|---|
| Concurrent inserts during pagination | Refresh from the first page. Separate reads do not guarantee a single snapshot |
| Server-generated IDs and no idempotency key | Prevent repeated dispatch per intent. Exactly-once delivery across independent tabs or reloads cannot be guaranteed |
| Session invalidated after dispatch | Cancellation cannot undo a commit. Discard stale responses and reconcile only through fresh authorized reads |

## Rollback Strategy

Withdraw the feature diff through approved version control, restoring prior routes and auth behavior. Preserve existing data and unrelated changes. No database rollback. Any release recovery requires separate approval.

## Definition of Done

- [x] AC-01–09 verified including real security evidence and exact decimal persistence. See [accepted evidence and coverage limits](../docs/ACCEPTANCE_CHECKLIST.md#phase-06-employee-use-cases).
- [x] Regression, accessibility, types, lint and build pass. Documentation records evidence and limitations without secrets.
- [ ] Owner reviews implementation before separately authorized commit, push and PR. Completion requires approved merge and applicable deployment verification. Independent P1/P2 approval and owner acceptance recorded. Commit authorization pending.

## Open Questions

None.
