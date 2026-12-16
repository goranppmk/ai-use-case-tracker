# Implementation Plan for Manager Review

Branch: feature/manager-review

Specification: _specs/manager-review.md

## Objective

Deliver the approved Phase 07 review workflow at /manager. A verified manager can inspect every case with its author, narrow the list and change only the intended review fields. Employees retain their private workspace and see the latest review. The owner reported independent specification approval without changes. The owner confirmed independent approval. Local implementation awaits independent review. Checkmarks reflect [offline evidence](../docs/TEST_REPORT.md#phase-07-local-review) only. [Real checks](../tests/managerReview/verification.md) remain separately gated.

## Current State

At 2f7086b, App and AuthenticatedLayout already route and gate /manager. Account links verified managers to the Manager access placeholder. AuthProvider uses a generation-specific Access object. The controller invalidates on auth, storage, expiry and visibility events and retains the Phase 06 mutation barrier across verified generations for the same account and session tag. The checked client binds use_cases and departments requests to the actual outgoing bearer. The author RPC is outside that path check today.

MyUseCases deliberately filters every personal query by owner. Its decoder enforces ownership, preserves decimal text and validates cursor fields. Its repository supports ordered batches, but has no organization-wide list or review mutation. The database already supplies manager reads, restricted author names and column-specific review enforcement. The previous open-form review used SQL simulation. See [owner evidence](../docs/HOSTED_VERIFICATION.md#phase-06-owner-verification).

## Technical Approach

- Keep the existing route and separate manager operations from the personal repository. Share pure field validation and cursor handling without adding a caller-controlled bypass to personal queries.
- Use ordered keyset pagination for each independent dataset. Offsets can skip entries after concurrent changes. For this assignment, filter the complete validated collection locally to make both filters consistent and distinguish an empty dataset from zero matches. Do not expose partial pages.
- Use a single conditional update comparing the original values of the fields being changed. A read followed by an unconditional write has a race. A timestamp alone conflicts with unrelated author edits and disjoint reviews. Field comparisons inside the write allow both to survive.
- Keep recovery in memory under the verified session. Never store credentials, drafts or queued writes in browser storage. Reuse existing security controls without introducing a privileged client.

## Dependencies

- [Official requirements](../docs/PROJECT_SPEC.md), [approved specification](../_specs/manager-review.md), [authentication](authentication.md), [employee workspace](employee-use-cases.md), [security procedures](../docs/SECURITY.md) and [foundation migration](../supabase/migrations/20261213000100_foundation.sql).
- Locked React, TypeScript, Tailwind, Vite, supabase-js, Vitest, jsdom, Testing Library and Node diagnostics. Use existing offline browser facilities. No new dependency, configuration, service, migration or paid resource.
- Real verification requires separate authorization, isolated fictional data and confirmed zero additional cost. Existing preview settings can reach production. No prior authorization carries forward.

## Files to Create

| File path | Purpose |
|---|---|
| src/managerReview/model.ts | Author and review types, filter validation, field differences and nullable comparisons |
| src/managerReview/repository.ts | Manager list, restricted author lookup, single-case reads and conditional review writes |
| src/managerReview/useManagerReview.ts | Loading, filtering, editing, conflicts, reconciliation and focus transitions |
| src/managerReview/ReviewForm.tsx | Accessible status and comment editor |
| tests/managerReview/model.test.ts | Filters, exact changes and draft normalization |
| tests/managerReview/repository.test.ts | SDK request contracts, pagination, comparison predicates and returned rows |
| tests/managerReview/workspace.test.tsx | Role gates, filters, review interaction, demotion and races |
| tests/managerReview/verification.md | Separately authorized real-session procedure and evidence checklist for TC-05 and TC-06 |

## Files to Modify

| File path | Required changes |
|---|---|
| src/auth/state.ts, src/auth/controller.ts | Manager-only capability, fresh role checks and separate session-bound review barrier |
| src/auth/client.ts | Reuse checked transport and extend dispatch binding to case_authors and manager role checks |
| src/useCases/model.ts, src/useCases/repository.ts | Extract common validated row decoding, case cursor and ordered department reads. Preserve mandatory personal owner checks |
| src/pages/Manager.tsx, src/styles.css | Retain access denial and navigation, replace verified placeholder content with responsive review UI |
| tests/auth/routes.test.tsx, tests/auth/session.test.tsx, tests/auth/throttle.test.ts, tests/auth/client.test.ts, tests/useCases/workspace.test.tsx | Extend fixtures and assertions for manager access, bearer binding and lifecycle without weakening existing coverage |
| vite.config.ts | Include tests/managerReview/**/*.test.ts alongside all existing test patterns |
| README.md, docs/PROJECT_STATUS.md, docs/ACCEPTANCE_CHECKLIST.md, docs/TEST_REPORT.md, docs/HOSTED_VERIFICATION.md, docs/DEPLOYMENT.md | Reconcile Phase 06 closure, document route, evidence, limits and approvals. Record new live outcomes only when actually observed |
| _plans/manager-review.md | Mark verified tasks and remaining gaps during implementation |

## Implementation Steps

### Step 1 — Reconcile the baseline and Phase 06 closure

- [x] At the next authorized documentation update, record owner-confirmed closure on 2026-12-16, PR #5 merged at `2f7086ba173c09c8884557c35a140758fb50fdcd`, Netlify production publication displayed 21:36 with unverified timezone, owner smoke checks 5/5 and clean synchronized main at 0 ahead and 0 behind. Replace stale current commit-pending statements, retain historical records and identify Phase 07 as current. Keep the SQL simulation distinct from TC-05.
- [x] Before source edits verify the approved branch, files and baseline under implement-plan. Record the existing 135 Vitest and 31 diagnostic checks and build outcome. Preserve all assertions and document any prior warning separately.
- Related requirements: FR-01, FR-07, AC-05, AC-08.
- Expected outcome: Reviewers can distinguish released Phase 06 evidence from new work.

### Step 2 — Bind review access to a verified manager

- [x] Retain the existing signed-out redirect, employee Access denied view, manager navigation and generation key. Mount review hooks only inside the verified manager view. Issue a separate manager capability after the server user, current self-profile role, current session and logout marker agree. Leave personal access owner-scoped for both roles.
- [x] Bind every manager request, including the author RPC, departmental reads, role rechecks, case reads and writes, to the verified session and abort scope. Check the actual outbound bearer immediately before fetch. Preserve initial authentication and logout behavior. Reject missing, stale or mismatched bindings before transmission.
- [x] Check the live self-profile before loading, before editing or saving, and after collection, detail and recovery reads before publishing results. Recheck before accepting a write outcome and on denial, missing results or lookup inconsistencies. Reuse the controller's user/session safeguards. A successful HTTP result, nonempty names or personal rows never establish manager access.
- [x] On demotion, missing profile or unverified access, immediately conceal results, invalidate the generation, abort work and discard rows, lookups, drafts and selections. Confirmed role loss clears manager recovery data and leads to denial after fresh verification. Transient verification failure withholds access and preserves only the unresolved same-session barrier. On visibility restoration, expiry, auth change or history return require fresh verification and a complete reload. Include pending reviews in the existing persisted-page restoration decision.
- Related requirements: FR-01, FR-08, SEC-01, SEC-03–05, EC-06.
- Expected outcome: A demoted manager's valid owner-only response, including an empty one, cannot be published as the complete manager list.

### Step 3 — Load complete cases, authors and departments

- [x] Split common validation from the personal owner assertion. Validate case ID, author UUID, department UUID, timestamp, tool, exact status, nullable comment, title, problem and hours. Keep personal owner filtering and decoding mandatory. Read hours_saved_per_week::text and reuse decimal string normalization for display, including zero. Reject numeric JSON fallback. Never convert the estimate to floating point.
- [x] Read all manager-visible cases without the personal owner filter. Request bounded batches of 50 ordered by created_at descending then id descending. Continue strictly before the last timestamp or at that timestamp with a smaller UUID. Keep the full validated timestamp including microseconds and offset. Deduplicate by case ID and reject repeated or nonadvancing cursors.
- [x] Independently page the existing set-returning case_authors RPC by ascending id with a strictly greater UUID continuation and explicit ordering and limit on every call. Page departments by ascending id in the same way. Request only id and full_name for authors and id and name for departments. Validate unique IDs, nonblank names and forward progress. On all three streams continue past short pages until an empty batch. Restart from the top on refresh.
- [x] Assemble maps by ID, never by name or row position. Require a resolved author and department for every displayed case. Reject conflicting duplicates, malformed pages and incomplete joins. Stage all results privately until all streams and the final role check pass for the current generation and request sequence. Discard stale completions including errors and finally handlers.
- Related requirements: FR-02–03, FR-08, SEC-01–05, EC-01–03.
- Expected outcome: Each stable case appears once with correct attribution, precision and ordering across response caps.

### Step 4 — Present the review list and filters

- [x] Preserve the Manager access heading and account link. Add a clearly named Manager Review region. Show author, title, case department, tool, weekly estimate, textual status, full problem and current feedback or an explicit absence label before editing. Use stable case identity for actions and a visible case reference to disambiguate identical entries. Never show profile emails or unrelated data.
- [x] Default both labeled selects to All. Validate selected department IDs against current choices and statuses against Idea, Testing, In use and Rejected. Intersect predicates on case department_id and status over the full list. Clearing one leaves the other intact. Preserve the latest choices across reads and saves. Explain a removed department and require explicit clearing or reselection before presenting a replacement result.
- [x] Distinguish loading, no cases, no matches, incomplete reads and retry. Render plain text with preserved line breaks and wrapping. Provide keyboard controls, visible focus, announced changes and mobile layout. On cancel restore focus to the invoking action. If a row leaves the filter, move to the next available action or filter and announce the change.
- Related requirements: FR-01–04, FR-07–09, SEC-03, SEC-05, EC-01–04.
- Expected outcome: Results and messages match the active filters and remain usable at both target widths.

### Step 5 — Save only intended fields with atomic conflict detection

- [x] Re-read the selected ID under verified manager access when opening the editor. Capture immutable identity and the exact original status and nullable manager_comment. Keep the original raw comment separate from the editable display. Cancel or no effective change issues no request. Validate the four statuses. Map cleared or whitespace-only feedback to database null and preserve meaningful text and line breaks without truncation. Do not normalize an untouched stored comment into an unintended change.
- [x] Lock synchronously before any await. After fresh authorization, construct an allowlisted patch from changed fields only. Never submit owner, business data, timestamps or a whole row, including for a manager's own case. Send one update with retries disabled. Require ID and original equality predicates for every changed field in the same database statement. For status compare the original status. For a null original comment use the database IS NULL predicate. For non-null use exact text equality, including empty string, literal “null”, punctuation and multiline text. Use typed SDK filters with transport encoding, never interpolation into a logical expression. Both predicates must match for a combined save. Do not constrain untouched fields or use updated_at alone.
- [x] Require exactly one matching returned identity and intended values, including a real null after clearing. Check unchanged author and creation time. Allow unrelated concurrent business or review changes. Read the current case independently and verify the intended outcome before claiming persisted success. Never resend stale values. If a subsequent review has already superseded a returned change, show the current state separately.
- [x] For a definite zero-row conditional update recheck access and reread by ID outside the active filters. If an intended field differs, show the current review and identify the conflict. Require explicit review and a new save based on a fresh original. Never silently rebase or replay. A deleted or inaccessible case stays unavailable. An unexplained zero is unconfirmed. A combined conflict must change neither field.
- Related requirements: FR-05–08, SEC-02–05, EC-03–05.
- Expected outcome: Concurrent changes to the same field cannot be silently overwritten. Disjoint updates and employee edits survive.

### Step 6 — Reconcile uncertain outcomes without replay

- [x] Before dispatch, retain only the selected case identity, intended field comparisons and in-flight state in a controller-owned review barrier separate from Phase 06 personal writes. Scope it to verified account and session tag, independent of token renewal and render generation. Guard mutation entry as well as controls. Keep it across hidden tabs, aborted requests, persisted history restoration and same-session re-verification. A detached completion may settle only its own in-flight marker and cannot unlock a later generation.
- [x] Treat timeout, loss after dispatch, ambiguous server errors and malformed or multiple confirmations as uncertain. Prevent all further review writes. On restored manager access or manual read retry, reread the selected ID independently of filters and refresh the complete list. Compare only intended fields with exact nullable semantics. An observed match does not prove this request caused it. Require a settled request, fresh successful reconciliation and explicit reviewer acknowledgement before a new independent action. Keep the barrier if execution might still be pending, reads fail or the outcome remains unresolved. Never retry a mutation automatically.
- [x] Separate definitive rejection, conflict, unconfirmed write and confirmed write with failed list refresh. For the last case allow read retry only until current results are available. Preserve filters and re-evaluate membership after refresh. On logout, session replacement, confirmed demotion or teardown clear sensitive state. No old draft, success notice or queued action may cross identities.
- Related requirements: FR-06–09, SEC-01, SEC-04–05, EC-04–06.
- Expected outcome: Recovery cannot produce duplicate dispatches, false success or exposure of another session's data.

### Step 7 — Verify, reconcile evidence and stop for review

- [ ] Implement the nine scenarios below using the listed test files. Run applicable offline, browser and quality checks. Compare baseline and new totals separately. Inspect changes and sanitize evidence.
- [ ] Map unchanged database controls to prior direct checks. Execute TC-05 and uncovered TC-06 probes only with separate explicit authorization and safe isolation. Record any unverified criterion as pending. Update project status, evidence, acceptance checklist and plan without editing the approved specification.
- [x] Present actual results for independent implementation review. No automatic commit, publication or next phase.
- Related requirements: AC-01–08, TC-01–09.
- Expected outcome: Every criterion has evidence or an explicit gap and the owner can review the implementation independently.

## Database Changes

None. Static inspection of 20261213000100_foundation.sql found no permission incompatibility with the proposed operations. Authenticated SELECT covers cases and departments. The active_profile restriction and case_read policy permit manager-wide reads while profile_read limits direct profiles to self. A general profile join would be incomplete. The existing public.case_authors() function exposes only current case authors' IDs and names for managers. Its result is unordered by default.

The authenticated UPDATE grant includes status and manager_comment and SELECT allows predicates and returned rows. case_update and b_review enforce active manager rights. a_business rejects foreign business edits. Owner-only deletion, immutable identity and z_timestamp remain intact. No new function, policy, grant or trigger is required. This is repository evidence only. If the deployed API cannot page the RPC, compare exact nullable values or return the required representation, stop and report the incompatibility. Never broaden permissions or fall back to an unconditional update.

## Security Considerations

Use only the approved public configuration. Existing database rules enforce row access and column protection independently of UI checks. Do not query unrelated profiles, export session identifiers or log requests, filter URLs, comment text, raw responses or provider errors. A non-null comparison passes existing comment text in a PostgREST filter URL. Use HTTPS, synthetic data and sanitized evidence. Check URL encoding and request size limits. If transport cannot safely express the exact predicate, fail closed and report it. Never drop the predicate or truncate the comment.

A role change can produce a valid response containing only owned rows. Check authorization independently of row count and RPC contents, including when all cases happen to be owned by the manager. Reject stale generations before publishing. Server enforcement applies on each request. No continuous detection of an idle administrative change is assumed.

## Error Handling and Edge Cases

- EC-01–02: Incomplete reads, missing lookups or cursor loops invalidate the collection. Retry from the beginning under verified access. Do not display fallback authors or stale filter labels as valid data.
- EC-03–04: Reject invalid statuses and choices locally. Preserve valid input on correctable errors. Distinguish absent feedback from literal text. On conflict or deletion never reinterpret a filtered-out row as proof of deletion.
- EC-05–06: Use the Step 6 barrier and operation-specific English feedback. A verification failure hides private content. A fresh session starts from fresh reads without carrying old intent.

## Testing Plan

| Test ID | Test scenario | Expected result |
|---|---|---|
| TC-01 | Direct /manager, reload, account links, logout, signed-out, employee and manager sessions | Correct redirect or denial, manager-only requests, footer and personal owner isolation intact |
| TC-02 | Independently known case, author and department sets larger than the batch size, short batches, duplicate names and titles, tied microseconds, multiple cases per author, manager authors, zero and long fractions, missing name, stuck cursor and later failure | Exact IDs, names, order and decimal text. Incomplete data never appears complete |
| TC-03 | All statuses, multiple departments, profile mismatch, intersections, clearing each order, no records, no matches, removed department and rapid changes during load | Exact expected IDs under latest valid choices |
| TC-04 | All statuses, status-only, comment-only, combined, add, edit, clear, whitespace, literal null text, invalid, unchanged and cancel. Refresh both workspaces and remove last match | Only intended values persist, timestamp advances on change, employee sees current feedback and filters remain active |
| TC-05 | Separately authorized real open-form sequence below | Independent employee and manager reads confirm both changes, stable identity, order and exact hours |
| TC-06 | Map historical evidence below and directly verify uncovered anonymous, two-employee and manager probes | No role escalation, foreign disclosure to employees, forbidden review, mixed update, reassignment or foreign business edit/delete. Denied records unchanged |
| TC-07 | Interleave same-field and disjoint writes after opening. Cover null-to-text, text-to-null, text-to-text, punctuation, Unicode, combined conflict, employee edits, deletion, zero rows, repeated activation, delayed commit, lost response and refresh failure | Inspect one conditional PATCH and its exact body. No partial conflict write, stale overwrite, replay or false success. Recovery requires reads |
| TC-08 | Demote before and between pages, after names load, before save and during recovery. Return HTTP success with owned rows or empty data. Exercise bearer mismatch, expiry, account change, Back, hidden tab, same-session token renewal and delayed completion | No partial manager view, old content or redirected write. Matching bound requests reach mocked fetch once, mismatches never do. Unresolved same-session writes stay blocked |
| TC-09 | Keyboard-only filtering, review, cancellation, disappearance, focus, markup, long multiline text, status and announcements at 360 and 1280 CSS pixels. Run regression and quality checks | No horizontal page overflow or executable markup. Existing 166 checks retained and new checks reported separately |

After approval use npm test, node --test tests/database/diagnostics.test.ts tests/database/report.test.ts, npm run typecheck, npm run lint and npm run build. Reuse verified unchanged results where applicable. Exercise real SDK request construction with mocked fetch and isolated browser fixtures. Never count simulated authorization as real database evidence.

**TC-05 real API procedure.** Obtain separate owner approval for the exact environment, accounts, operations and cleanup under docs/SECURITY.md. Confirm free capacity, charge prevention and isolation first. Use separate authenticated browser contexts with distinct employee and administratively assigned manager identities. Record sanitized baseline reads of a fictional employee case and a newer comparison case. Keep the employee edit form open. Through Manager Review issue a real authenticated Manager API update to Testing with a distinctive fictional comment. Confirm the intermediate persisted review independently before submitting a title-only change from the still-open employee form. Reread by ID as both users and refresh both workspaces. Compare ID, owner, creation timestamp, ordering, exact decimal hours, other business fields, changed title, review and advancing update timestamps at each stage. Record outcomes by role, reconcile fixture cleanup and sign out. SQL impersonation, historical checks and mocks cannot close AC-05.

**TC-06 security evidence.** Map [Phase 03 FR-07–11 and SEC-01–07](../docs/PHASE_03_TRACEABILITY.md) and [hosted evidence](../docs/HOSTED_VERIFICATION.md) to anonymous denials, employee A/B isolation, restricted author projection, manager reads and reviews, protected inserts and updates, mixed writes, ownership and deletion. Distinguish those controls from new UI access, paged RPC behavior and conditional review requests. For uncovered assertions only, use authorized real contexts and independent before/after snapshots. Include real competing conditional writes where needed to verify database conflict behavior. Keep direct tests, offline results and owner observations separate.

## Requirement Traceability

| Requirement ID | Implementation step | Test ID |
|---|---|---|
| AC-01, FR-01, SEC-01, SEC-05, EC-06 | 1, 2, 4, 7 | TC-01, TC-08 |
| AC-02, FR-02–03, SEC-03, EC-01–03 | 2–4, 7 | TC-02 |
| AC-03, FR-04, SEC-05, EC-01–02 | 3–4, 7 | TC-03 |
| AC-04, FR-05–07, EC-03–04 | 4–6, 7 | TC-04, TC-07 |
| AC-05, FR-06–07, EC-04 | 1, 5–7 | TC-05 |
| AC-06, SEC-01–03, SEC-05 | 2–3, 5, 7 | TC-06 |
| AC-07, FR-06–08, SEC-04–05, EC-02, EC-04–06 | 2–7 | TC-02, TC-07, TC-08 |
| AC-08, FR-09, SEC-03, EC-03 | 1, 4, 6–7 | TC-09 |

## Risks and Mitigation

| Risk | Mitigation |
|---|---|
| Separate pages can observe different snapshots | Guarantee completeness for stable data, reject inconsistent joins and refresh from the top |
| Large collections or long comment predicates | Bound individual reads, validate progress and report transport limits without weakening comparisons |
| Session invalidation after dispatch | Cancellation cannot reverse a commit. Require fresh authorized reads. No exactly-once guarantee across independent tabs or full document reloads |
| Real environment unavailable | Leave affected checks open. Never substitute SQL simulation or incur charges |

## Rollback Strategy

Withdraw only the Phase 07 changes through separately authorized version control. Restore the previous manager placeholder and auth behavior while retaining personal functionality, Phase 06 closure evidence and all persisted reviews. No database rollback. Any publication recovery requires separate authorization.

## Definition of Done

- [x] FR-01–09 and SEC-01–05 implemented with unchanged database, RLS and dependencies.
- [ ] AC-01–08 verified and TC-01–09 documented, including the separately authorized real Manager API sequence and outstanding direct security checks.
- [x] All 166 baseline tests, new tests, browser checks, types, lint and build pass. Personal functionality and access controls remain intact.
- [x] Documentation reconciles Phase 06 closure and reports actual Phase 07 outcomes, limitations and approvals without sensitive data.
- [ ] Independent review and owner acceptance precede separately authorized commit, push and PR. Formal closure requires approved merge and verified deployment.

## Open Questions

None blocking plan review. Real verification remains subject to separate authorization and environment checks.
