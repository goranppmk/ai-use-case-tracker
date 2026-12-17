# Implementation Plan for Management Dashboard

Branch: feature/management-dashboard

Specification: _specs/management-dashboard.md

## Objective

Deliver a read-only manager dashboard with exact weekly savings, status counts, departmental savings and tool usage and savings from one complete authorized collection. The owner approved the [Phase 09 specification](../_specs/management-dashboard.md). This plan awaits approval. Delivery deadline is 17 December 2026 at 19:00 Europe/Skopje.

## Current State

- Base `e6aa0cd`. App selects paths. AuthenticatedLayout handles login redirects, session states, private content keyed by access generation and logout. Account links to personal cases and Manager Review. The existing SPA fallback covers direct navigation.
- Verified managers receive `access.review`. Its repository's `load(signal)` checks authorization before and after reading cases, author names and departments. It follows ordered cursors to exhaustion, validates records and joins, and returns the unfiltered collection. Review filters are local to the review screen.
- Case decoding validates status and tool against shared lists and normalizes the text projection of PostgreSQL numeric hours to non-negative decimal strings. The project targets ES2022 and already uses BigInt.
- The existing baseline is 232 automated checks across 201 Vitest tests and 31 offline Node diagnostics.

## Technical Approach

Reuse the manager repository unchanged. One load per dashboard read supplies every metric, including departments with no cases. This costs an existing author lookup, but avoids duplicating pagination, changing authorization or combining separate metric requests that can disagree. Use only rows and departments for calculation. Keep only the finished summary in page state. No shared cache, review editor, new service or separate API per card.

Use one pure summary function. Find the maximum fractional digit count among eligible normalized hours, defaulting to zero. For each eligible value, pad its fraction on the right to that scale and convert the concatenated whole and fractional digits to a BigInt. Add the same integer to the overall, department and tool totals. Format at the end by left-padding to at least scale plus one digits, restoring the decimal point and trimming insignificant fractional zeros. Handle scale zero directly. Never convert hour values or sums to floating point, round to a fixed scale or truncate long results. Counts and digit positions use ordinary integers. This preserves varying precision without a decimal library.

Use a labeled total card, four status cards and two semantic tables. A single tool table keeps frequency and savings visibly distinct. Use existing layout and Tailwind conventions throughout.

## Dependencies

- [Assignment](../docs/PROJECT_SPEC.md), [Manager Review](../_specs/manager-review.md), [security rules](../docs/SECURITY.md) and existing Supabase Auth and database permissions.
- Existing React, TypeScript, Tailwind, Vite, Supabase client, Vitest, Testing Library and Node diagnostics. No installs, configuration changes, new skills, paid resources or live credentials for offline work.

## Files to Create

| File path | Purpose |
|---|---|
| src/managerReview/dashboard.ts | Pure summary and private decimal formatting helpers using the existing collection types. |
| src/pages/Dashboard.tsx | Access gate, read lifecycle, summary cards, tables and feedback. |
| tests/managerReview/dashboard.test.ts | Exact arithmetic, eligibility, grouping and ranking checks. |
| tests/managerReview/dashboard.test.tsx | Route, session, data loading, recovery and presentation checks. |

## Files to Modify

| File path | Required changes |
|---|---|
| src/App.tsx | Include /dashboard among authenticated paths. |
| src/components/AuthenticatedLayout.tsx | Select Dashboard inside the existing private section and reuse the wide workspace layout. |
| src/pages/Account.tsx | Add the manager-only Management Dashboard link. |
| src/styles.css | Add only dashboard-specific wrapping or layout rules needed beyond existing utilities. |
| README.md, docs/PROJECT_STATUS.md | Record route, metric definitions, approval state and handoff during implementation. |
| docs/TEST_REPORT.md, docs/ACCEPTANCE_CHECKLIST.md | Record actual results, prior evidence and remaining gaps during implementation. |

## Implementation Steps

### Step 1 — Establish the baseline and protect navigation

- [x] Confirm approval, branch and existing changes. Record baseline tests and build. Add the account link and route under AuthenticatedLayout. Require both manager phase and current review access before mounting the data view. Reuse the existing denial and account navigation conventions.
- Related requirements: FR-01, SEC-01, SEC-02.
- Expected outcome: Direct entry and reload follow existing session handling. No dashboard load starts for employees or unverified users.

### Step 2 — Compute the summary

- [x] Initialize zero counts in shared status order and zero tool rows in shared tool order. Key departments by case department ID and preserve the current department list order. Use the validated, deduplicated collection from the repository.
- [x] Count each case once by status and once by tool across all statuses. Apply the exact arithmetic above only to In use cases. Sort tools by descending count with the original tool order as tie breaker. Check against independent fixtures.
- Related requirements: FR-02, FR-03, FR-04, FR-05, FR-06, SEC-03.
- Expected outcome: Both count distributions equal the collection size. Both savings breakdowns independently equal the exact weekly total.

### Step 3 — Load and present complete results

- [x] Start one unfiltered load on entry or explicit read retry. Combine the current access signal with page cancellation. Abort on unmount or replacement and ignore superseded completions, including errors. Publish one summary only after successful final verification. Browser refresh and re-entry start fresh reads.
- [x] Render the cards and tables with English headings, captions, scoped headers and weekly units. Explain that tool frequency counts all cases and savings include only In use cases. Use wrapping values, compact columns, visible focus, labeled retry and announced loading and errors.
- [x] Handle empty, zero and failed reads as described below. Keep the page independent of review filters, mutation barriers and write handlers.
- Related requirements: FR-01 through FR-08, SEC-01 through SEC-03.
- Expected outcome: All figures appear together on authorized success. Unauthorized, stale and partial results stay hidden.

### Step 4 — Verify and document

- [x] Execute TC-01 through TC-06 and the full regression and quality checks below. Record evidence by criterion, distinguish simulations from prior hosted results and document any gaps.
- [x] Update the implementation checklist and project documentation. Review the diff and stop for owner review before version control or release actions.
- Related requirements: FR-01 through FR-08, SEC-01 through SEC-03, AC-01 through AC-06.
- Expected outcome: Reproducible local evidence for the approved scope with all prior checks preserved.

## Database Changes

None.

## Security Considerations

- Retain session-bound requests, bearer checks, server-verified roles and existing RLS. Employee access to personal rows can produce a successful response after demotion. The repository's final role check and the current generation guard must both succeed before publication.
- Clear results on invalidation, logout, account replacement or role loss. Follow existing visibility and history re-verification. Render only category labels, counts and hours. Do not persist, log or display raw records, author names, comments, provider errors or credentials.
- Reuse [Phase 03 direct authorization evidence](../docs/PHASE_03_TRACEABILITY.md) and [Phase 07 hosted checks](../docs/HOSTED_VERIFICATION.md#phase-07-live-api-verification) for unchanged database controls, pagination and demotion. New offline tests verify dashboard behavior only. Prior authorization is spent. Any new live verification requires separate approval and confirmed free capacity.

## Error Handling and Edge Cases

- EC-01: A complete empty collection shows an explanation and all zero groups. Inactive cases and zero-hour active cases still count. Never infer emptiness from a failed read.
- EC-02: Preserve wide and fractional values as text. Wrap long values without shortening them. Keep ties deterministic and distinguish frequent tools with zero savings.
- EC-03: Consume all pages, including manager-owned cases. Repeated names and titles do not merge distinct cases. Use the case department even if the author belongs elsewhere.
- EC-04: Keep existing validation for malformed hours, tools, statuses, missing references and incomplete pages. On failure clear figures, display a safe error and offer an explicit full read retry while authorized.
- EC-05: Let existing authentication recovery take precedence on session failure. Discard old data even if an earlier request finishes after a new login.

## Testing Plan

| Test ID | Test scenario | Expected result |
|---|---|---|
| TC-01 | Test account link, direct route and reload as signed out, employee and manager. Resolve an old load after demotion, logout, account change or history restoration. | Login redirect or denial without a dashboard read for unauthorized entry. No stale or owner-only totals. Fresh manager access reloads. |
| TC-02 | Use the six specified cases with positive estimates on inactive rows. Assert independent expected values. | Total 3.75. Production 1.75, Quality 2. Status counts 1/1/3/1. Gemini 3 cases and 0 hours, ChatGPT 2 and 3.25, Claude 1 and 0.5, Copilot then Other both zero. |
| TC-03 | Empty, inactive-only and zero-hour active datasets, unused departments, tied tools, mixed scales, integer carry and long values. | Correct zero states and counts. Exact 0.1 + 0.2 = 0.3 and 9007199254740993.999999999999999999 + 0.000000000000000001 = 9007199254740994. |
| TC-04 | Reuse offline paged repository fixtures with repeated titles, manager cases, different case and profile departments and an active review filter. Change status, tool and department between loads. | One complete load per read supplies all metrics. Every case contributes once regardless of filters. Updated groups reconcile after reload. |
| TC-05 | Delay a read, fail a later page and exercise invalid hours, status, tool and missing department through the existing decoder and repository. Retry with valid input. | Loading and failure expose no partial totals. Retry replaces all figures together. No writes, raw errors or private fields appear. |
| TC-06 | Use isolated offline Chrome fixtures at 360 and 1280 CSS pixels. Check keyboard navigation, focus, table labels, announced feedback, long values, personal and review links, logout and footer. | Readable figures and units, no horizontal page overflow or individual case details. Existing navigation still works. |

During implementation run `npm.cmd test -- tests/managerReview/dashboard.test.ts tests/managerReview/dashboard.test.tsx`, then `npm.cmd test` and `node --test tests/database/diagnostics.test.ts tests/database/report.test.ts`. Confirm both new files are discovered and all 201 prior Vitest and 31 diagnostic checks remain. Run `npm.cmd run typecheck`, `npm.cmd run lint`, `npm.cmd run build` and `git diff --check`. Record actual browser checks separately. Avoid live preview credentials.

## Requirement Traceability

| Requirement ID | Implementation step | Test ID |
|---|---|---|
| FR-01, SEC-01, SEC-02, EC-05, AC-01 | 1, 3, 4 | TC-01, TC-06 |
| FR-02, FR-03, FR-04, EC-01, EC-03, AC-02 | 2, 3, 4 | TC-02, TC-03, TC-04 |
| FR-05, FR-06, EC-02, AC-03 | 2, 3, 4 | TC-02, TC-03, TC-04 |
| FR-06, AC-04 | 2, 3, 4 | TC-02, TC-03 |
| FR-07, SEC-03, EC-04, AC-05 | 2, 3, 4 | TC-03, TC-04, TC-05 |
| FR-08, SEC-03, AC-06 | 1, 3, 4 | TC-05, TC-06 |

## Risks and Mitigation

| Risk | Mitigation |
|---|---|
| Separate paged reads can overlap a concurrent edit. | Derive every figure from the same completed collection. Reject inconsistent data and reread on refresh. Existing pagination does not guarantee a transactional snapshot. |
| Author lookup failure prevents summary display. | Retain the existing complete-load guarantee and offer retry. Avoid a second repository for this scope. |
| Precision loss or mobile clipping | Test mixed scales, large integer carry and narrow-screen wrapping. |
| Regression in shared routing or access | Keep existing authentication and repository contracts unchanged. Run all prior checks and route tests. |

## Rollback Strategy

Before release, isolate dashboard files, links, routing and styles and revert only those changes with owner authorization. After release, use a separately approved revert through the normal PR process. Verify existing account, review and personal routes. No data rollback is needed.

## Definition of Done

- [x] Approved scope implemented and AC-01 through AC-06 verified with recorded evidence.
- [x] SEC-01 through SEC-03 satisfied, evidence boundaries documented and no secrets exposed.
- [x] All 232 prior checks and focused dashboard tests pass. Type checking, lint, production build and both browser widths pass.
- [x] Existing functionality preserved and documentation updated. No additional dependencies, database changes or cost.
- [ ] Owner reviews the implementation before any separately authorized commit, push or PR. Merge and deployment verification remain separate release gates.

Implementation note (17 December 2026): The UI test suite is tests/managerReview/dashboardPage.test.tsx because TypeScript omitted the same-basename .tsx file. Both suites are included. See [local results](../docs/TEST_REPORT.md#phase-09-dashboard).

## Open Questions

None.
