# Spec for Management Dashboard

Branch: feature/management-dashboard

## Summary

Phase 09 gives verified managers a read-only view of weekly hours saved across the organization. It distinguishes how often employees report a tool from the savings attributed to cases already in use. Managers can compare departments and tools without inspecting individual submissions.

## Functional Requirements

- FR-01: Provide a clearly labeled Management Dashboard link from My account for managers. Support direct access and refresh at `/dashboard`. Preserve existing navigation, personal workspaces, Manager Review and logout.
- FR-02: Use the complete current collection of persisted cases across all authors, including managers. Count each case once regardless of creation date, title or author. Manager Review filters have no effect. Reopening or refreshing reflects persisted changes.
- FR-03: Show total hours saved per week as the sum of `hours_saved_per_week` for cases with status **In use**. Apply this same eligibility rule to every savings breakdown. Preserve decimal precision and label the weekly unit.
- FR-04: Show separate case counts for Idea, Testing, In use and Rejected, including zeros. Their sum equals the number of cases in the full collection.
- FR-05: Show weekly savings for each current department, using the department assigned to the case. Include departments with zero savings. Department totals must add up to FR-03.
- FR-06: Show ChatGPT, Claude, Copilot, Gemini and Other with two clearly labeled values per tool. Count cases across **all statuses** to measure reporting frequency, one per case, including zero-hour cases. Show weekly hours saved from **In use only**. Rank by descending case count, with ties in the listed order. Include zero counts and savings. Counts must reconcile with FR-04 and savings with FR-03.
- FR-07: Distinguish loading, a complete empty collection, zero realized savings and an unsuccessful load. For empty results explain that no cases exist and show zeros. On failure offer a read retry and withhold incomplete figures.
- FR-08: Use the existing English interface and simple labeled numbers or tables. Keep values associated with headings and units, support keyboard navigation and visible focus, and announce loading and errors. Preserve readability without relying on color or horizontal page scrolling.

## Out of Scope

- Charts, time trends, additional metrics, filters, exports, editing, sample data creation and changes to existing review behavior.
- New dependencies, services, database objects, access policies or custom skills.

## Dependencies

- [Official assignment](../docs/PROJECT_SPEC.md), [project dashboard rules](../AGENTS.md) and [Manager Review](manager-review.md).
- Reuse existing components, verified manager access and complete authorized case and department reads. Retain the existing zero-cost stack.

## Security Requirements

- SEC-01: Require a verified manager session for navigation, direct access and refresh. Signed-out visitors follow the existing login flow. Employees receive access denied and cannot see organization figures. Preserve database authorization and existing employee isolation.
- SEC-02: Withhold results while authorization is uncertain. Clear dashboard data on logout, identity change or role loss. Discard stale responses and never interpret an employee's owner-only response as an organization total.
- SEC-03: Dashboard use is read-only. Display aggregate figures and category names only. Keep individual submissions, author identities, comments, credentials and raw errors out of the dashboard.

## Possible Edge Cases

- EC-01: Empty collection, cases with no In use status, zero-hour In use cases and unused departments or tools.
- EC-02: Fractional hours, very long values, tied tool counts and a popular tool with no eligible savings.
- EC-03: Multiple pages, repeated titles, several cases per author, manager-owned cases, and a case department different from the author's department.
- EC-04: Failed later page, unresolved department, invalid hours or unexpected status or tool. Incomplete or invalid data must never produce misleading totals.
- EC-05: Role change during loading, session expiry, account replacement or browser history restoration.

## Acceptance Criteria

- [ ] AC-01: Only verified managers can open and refresh the dashboard. Authorization changes conceal prior results and prevent stale or owner-only totals (FR-01, SEC-01–02, TC-01).
- [ ] AC-02: Total weekly hours and all four status counts match independent expectations across all pages. Non-active cases contribute zero hours (FR-02–04, TC-02–04).
- [ ] AC-03: Each department and tool shows the expected savings. Each breakdown independently reconciles with the total, including fractional and zero values (FR-03, FR-05–06, TC-02–04).
- [ ] AC-04: All five tool counts, labels and ranking match the stated population and tie rule. Counts sum to the full case count (FR-06, TC-02–03).
- [ ] AC-05: Empty, loading and failure states are distinguishable. A successful retry or refresh reflects current records without partial totals or writes (FR-02, FR-07, SEC-03, TC-03–05).
- [ ] AC-06: At 360 and 1280 CSS pixels all figures and labels remain readable. Keyboard access, focus, announcements and existing navigation work. No case details appear (FR-08, SEC-03, TC-06).

## Open Questions

None.

## Testing Guidelines

During implementation, add tests under `./tests` following existing conventions. Use independently calculated expectations.

- TC-01: Exercise signed-out, employee and manager navigation, direct links and refresh. Demote a manager during a read, switch users and return through history. Verify no prior figures appear. Distinguish offline checks from separately authorized real-session database checks.
- TC-02: Use six fictional cases. Production has two In use cases (ChatGPT 1.25, Claude 0.5) and Quality has one (ChatGPT 2). Give Gemini one Idea, one Testing and one Rejected case with positive estimates. Expect 3.75 hours, department totals 1.75 and 2, and status counts 1, 1, 3, 1 in FR-04 order. Gemini leads with three cases and zero savings, followed by ChatGPT (2, 3.25), Claude (1, 0.5), Copilot and Other (both zero).
- TC-03: Verify empty data and then only inactive cases. Add a zero-hour In use case, check unused groups and tied frequencies, and confirm that 0.1 plus 0.2 displays as 0.3.
- TC-04: Split cases across pages, include EC-03 variations and apply Manager Review filters. Compare the dashboard with the full inventory. Change status, department or tool through existing workflows and verify refreshed totals and counts.
- TC-05: Delay a read, fail a later page and supply invalid records in offline tests. Confirm no misleading zeros, partial results or raw errors. Retry with valid data and verify no dashboard writes.
- TC-06: At both widths check long values, headings, units, keyboard-only navigation, visible focus, accessible labels and feedback. Confirm personal and review workspaces still behave as before.
