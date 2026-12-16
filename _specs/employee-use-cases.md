# Spec for Employee Use Cases

Branch: feature/employee-use-cases

## Summary

Phase 06 gives signed-in employees and managers a personal workspace named **My use cases**. They can document AI use, maintain their own estimates of weekly time saved and read review outcomes. Estimates are independent of actual savings reported later for records marked In use.

The owner accepted Phase 05 closure on 2026-12-16. The next authorized documentation update must carry the local closure record `build/phase-05-closure-1fc4cc8.md` into project status, including PR #4, merge `1fc4cc808357ff174df91db20850c87961d4da40`, deployment `6b22e15c6e95b375f10b0ad8`, the unavailable publication timezone and six owner smoke passes. Preserve the earlier release-specific exception separately. This specification awaits approval.

## Functional Requirements

- FR-01: Both roles can reach My use cases from the existing authenticated area. List all and only the current user's cases, including when the user is a manager. No silent truncation. Order by `created_at` descending, then `id` descending for ties. Editing does not change creation order.
- FR-02: Each entry shows title, AI tool, hours saved per week and status. Make its full problem, department name and current manager comment readable without entering edit mode. Label absent comments clearly. Refreshing the list reflects persisted changes, including reviews.
- FR-03: Create and edit use the same five required business fields from `public.use_cases`. Explain errors in English beside the relevant field. Preserve valid input when correcting errors.

| English label | Field and type | Valid input |
|---|---|---|
| Title | `title` text | Single-line text containing a non-whitespace character |
| Problem it solves | `problem` text | Multiline text containing a non-whitespace character. Preserve line breaks |
| AI tool | `ai_tool` text | Dropdown with exactly ChatGPT, Claude, Copilot, Gemini, Other |
| Department | `department_id` UUID | Dropdown of current database department names. Selection references an existing `departments.id`. Any valid department is eligible |
| Hours saved per week | `hours_saved_per_week` numeric | Finite, non-negative estimate. Accept zero and fractions. Reject blank, malformed, negative and non-finite input. Never silently round, truncate or convert blanks to zero |

- FR-04: Creating a valid case produces one persistent record for the authenticated author with status Idea and a null manager comment. Show the saved entry in creation order. No user-supplied ownership, review fields or timestamps.
- FR-05: Editing starts with the selected case's current values. Owners may change only the five business fields at any status. Preserve identity, ownership, creation time and the latest review, including a review made during editing. Respect automatic `updated_at`. Cancelling create or edit leaves stored data unchanged.
- FR-06: Display Idea, Testing, In use and Rejected exactly as stored. Status and manager comment are read-only throughout this workspace for both roles. Display user and manager text as plain content.
- FR-07: Request explicit confirmation identifying the selected case by title before deletion. Cancel or dismiss keeps it. Confirm removes only that case. Deleting the last item restores the empty state.
- FR-08: Distinguish loading, empty, success and failure. Offer a create action when the list is empty. Explain missing departments and offer reload. Prevent saving with an unresolved selection. Give operation-specific feedback and prevent repeated activation while a request is pending. Confirm success only for a verified outcome. Reconcile uncertain results before another write.
- FR-09: Use English throughout and match the existing layout, navigation, forms, buttons, status indicators and repository footer. Support narrow and wide screens, wrapping long content. Provide keyboard access, visible focus, associated labels and errors, accessible feedback and predictable focus after dialogs or removal. Status must be understandable without color.

## Out of Scope

- Phase 07 review of other users' cases, author lists, management filters, status or comment editing, dashboards and aggregation.
- Sample data, permanent demo accounts, automated categorization, AI integrations, attachments and unrelated enhancements.
- Changes to database schema, permissions, authentication configuration, dependencies or deployment. Report any incompatible constraint for review.

## Dependencies

- [Official assignment](../docs/PROJECT_SPEC.md), [database specification](database-foundation-and-security.md), [authentication specification](authentication.md) and [security rules](../docs/SECURITY.md).
- [Existing foundation migration](../supabase/migrations/20261213000100_foundation.sql), authenticated Supabase client, current profile, department lookup, session recovery and shared application layout.
- Preserve the historical 110-test baseline. Any later hosted verification requires separate approval, safe isolation and confirmed zero added cost. Treat previews as sharing production Supabase settings.

## Security Requirements

- SEC-01: Reuse existing authentication and protected navigation. Signed-out users reach login. While identity is unresolved or access is unavailable, withhold private content and writes. On logout, session expiry or account change remove previous data and drafts, ignore stale responses and never replay a write under another identity.
- SEC-02: Derive ownership exclusively from the authenticated identity. Retain the database default for `user_id`. Enforce ownership on creation and on every personal read, edit and deletion, including forged IDs. Prevent reassignment and changes to system fields.
- SEC-03: Preserve existing Row Level Security, active-profile checks, grants, constraints and triggers. Employees cannot read, edit or delete another author's cases or supply or change protected review values. UI restrictions alone are insufficient.
- SEC-04: Preserve managers' existing database rights to read all cases and update review fields. Their personal workspace must exclude other authors even when database reads would permit access. Managers cannot change other authors' business fields or delete their cases.
- SEC-05: Use only the existing public client configuration. Never expose privileged credentials, tokens, raw database diagnostics or another person's content in messages, logs or evidence. Render untrusted text without executing markup. Handle access denial without revealing whether another user's record exists.

## Possible Edge Cases

- EC-01: Empty account, deletion of last case, identical timestamps, duplicate titles and result sets larger than one response.
- EC-02: Whitespace-only text, long or multiline values, markup, zero, fractional estimates, invalid numbers and unknown tools.
- EC-03: Departments still loading, unavailable, empty or removed after selection. A case may use a department different from the author's profile.
- EC-04: Review changes during editing, record deleted elsewhere, denied operation or zero affected rows. Avoid false success and accidental recreation.
- EC-05: Rapid submissions, delayed responses or lost confirmation after a successful write. Avoid automatic retries and duplicate records.
- EC-06: Expiry, logout, changed identity, revoked access or browser history restoration while a form or confirmation is open.

## Acceptance Criteria

- [ ] AC-01: Each role sees exclusively its own complete list with the required values, stable newest-first order and appropriate empty state (FR-01–02, SEC-04, TC-01, TC-07).
- [ ] AC-02: Both roles can create exactly one valid case per submission. Reload confirms the correct author, five values, Idea and null comment (FR-03–04, SEC-02, TC-02, TC-09).
- [ ] AC-03: Both forms enforce the field table and use live department choices. Invalid inputs cannot be persisted through the forms (FR-03, FR-08, TC-03–04).
- [ ] AC-04: Owner edits at all four statuses persist only permitted changes. Cancellation writes nothing. Review fields remain readable, current and protected (FR-02, FR-05–06, SEC-03, TC-05, TC-08).
- [ ] AC-05: Deletion requires confirmation, targets the correct ID, survives refresh and handles cancellation or failure safely (FR-07, TC-06, TC-09).
- [ ] AC-06: Real authenticated database checks demonstrate employee isolation, protected fields, immutable ownership and preserved manager boundaries. Anonymous access is denied (SEC-01–04, TC-07–08).
- [ ] AC-07: Session changes, stale results, denied access and ambiguous writes expose no previous identity's content, duplicate writes or false success (FR-08, SEC-01, SEC-05, TC-09–10).
- [ ] AC-08: Both viewport sizes and keyboard-only use support the entire personal workflow with accessible English feedback and consistent styling. Untrusted text remains inert (FR-06, FR-09, SEC-05, TC-11).
- [ ] AC-09: Existing regression coverage remains intact. New offline checks, type checking, lint and production build pass. Record separate security evidence and any outstanding limitations before closure (TC-12).

## Open Questions

None blocking specification review. The environment and authorization for any additional real database verification remain implementation-stage decisions.

## Testing Guidelines

Prefer offline automated tests under `tests/` during implementation. Distinguish simulated UI failures from database security evidence. Reuse relevant verified results with their dates and limitations. No hosted tests are authorized by this specification.

- TC-01: Check an empty account, mixed authors, tied dates, duplicate titles and multiple result batches. Verify visible fields and ordering after editing an older item (EC-01).
- TC-02: Create as employee and manager, vary all five tools, select a different valid department and try zero and fractional hours. Reload and compare the saved values and defaults. Cancel a draft (EC-02–03).
- TC-03: On both forms try missing fields, whitespace, malformed or negative numbers, non-finite values and invalid choices. Verify specific errors, retained valid input and no submission. Correct and resubmit (EC-02).
- TC-04: Delay or fail department loading, return no choices and invalidate a selected department before save. Verify safe recovery, no fabricated choices and no incorrect association (EC-03).
- TC-05: Edit each business field on owned rows in every status. Check cancellation, unchanged creation order, automatic update time, absent and populated comments and a concurrent manager review. Refresh to verify persistence (EC-04).
- TC-06: Cancel, dismiss and confirm deletion of identically titled cases. Verify only the chosen ID disappears, including after reload. Test a missing row, denial and final deletion (EC-01, EC-04).
- TC-07: With two real employee contexts, a manager and an anonymous request, verify own CRUD and direct cross-owner reads, updates and deletes. Confirm forbidden changes leave rows intact. Verify manager-wide database reads coexist with a personal-only list and prohibited cross-owner business edits and deletes (EC-04).
- TC-08: Directly attempt forged ownership, protected insert values, reassignment, employee review changes, invalid tools, unknown departments and negative hours. Verify database rejection or isolation and unchanged records. Confirm existing permitted manager review rights separately from the personal UI (EC-02–04).
- TC-09: Simulate list, create, update and delete failures, zero-row results, rapid activation and response loss after persistence. Verify pending controls, safe messages, reconciliation, retry behavior and no duplicate writes (EC-04–05).
- TC-10: Test direct signed-out entry, session expiry, revoked profile access, logout, history restoration and account switching during reads, edits and confirmation. Verify old content and delayed responses cannot cross sessions (EC-06).
- TC-11: Exercise keyboard-only create, edit and deletion at mobile and desktop widths. Check focus, labels, error announcements, visible status, multiline text, long strings and harmless markup in titles, problems and comments (EC-02).
- TC-12: Preserve 5 application, 74 authentication and 31 offline diagnostic checks. Verify new coverage separately alongside types, lint, build, existing navigation, session recovery and protected routes. Record actual outcomes and distinguish offline results from authorized direct database tests.
