# Spec for Manager Review

Branch: feature/manager-review

## Summary

Phase 07 lets verified managers review AI use cases across the organization and communicate decisions to authors. Managers retain their personal workspace. Employees see the latest review of their own work without gaining access to other authors or review controls.

Phase 06 handoff for the next authorized project documentation update — the owner confirmed formal closure on 2026-12-16. PR #5 merged at `2f7086ba173c09c8884557c35a140758fb50fdcd`. Production Netlify publication displayed 21:36, timezone unverified. Owner smoke checks passed 5/5. Local main was clean and synchronized at 0 ahead and 0 behind. The earlier open-form check used an authenticated SQL simulation of the manager identity. Phase 07 must cover the outstanding real Manager API interaction.

## Functional Requirements

- FR-01: A verified manager can reach Manager Review from My account and directly at `/manager`, including on refresh. Preserve My account, My use cases, logout and the shared GitHub footer. My use cases remains owner-only for both roles, with read-only review fields.
- FR-02: With no filters, managers can reach every persisted use case exactly once in a stable dataset, including their own and those of other managers. Show newest first, with a consistent order for equal creation times. Do not silently truncate cases or author names at a response limit. Editing or reviewing a case does not change its creation order.
- FR-03: Show each case with its correct author full name, title, case department name, AI tool, exact weekly hours estimate and current textual status. Make the full problem and current manager comment readable before editing. Clearly indicate an absent comment. Distinguish records even when titles or author names coincide.
- FR-04: Offer independent department and status filters, each initially unrestricted. Use current department choices and the four allowed statuses. Department refers to the case, even when the author's profile department differs. Apply both filters as an intersection across the complete collection. Clearing one retains the other. Clearing both restores the full list. Distinguish no cases from no matches.
- FR-05: Managers can change any case to any of Idea, Testing, In use or Rejected. They can add or edit a short optional manager comment independently of status, or save both together. Allow removal of an existing comment by clearing it. Treat whitespace-only feedback as absent. Preserve meaningful line breaks. A status change requires no comment. Do not silently truncate feedback or impose an undocumented length limit.
- FR-06: Start with the selected case's current review. Cancel writes nothing. An explicit save affects only that case and the intended review fields. Preserve ownership, creation time, all business fields including precise hours, and any concurrently changed field the reviewer did not edit. Respect automatic update timestamps. If the same review field changed elsewhere, surface the conflict and require review of the current value before overwriting it.
- FR-07: Confirm success only after verifying the persisted outcome for the selected case. Refresh the results under the active filters. A case that no longer matches leaves those results and remains discoverable under its new status. After refresh or reopening, the author sees the latest status and comment in My use cases. Employee edits made from an already open form must preserve the intervening review.
- FR-08: Distinguish loading, complete results, empty states, validation errors, unavailable lookups, failed reads, denied or missing records and unconfirmed saves. Never present partial results as complete. Provide safe read recovery and prevent repeated submissions. Preserve the distinction between confirmed writes and failed subsequent refreshes. After an ambiguous result, require fresh authorized reconciliation before another write. Never replay a mutation.
- FR-09: Use the existing English visual and navigation conventions. Support keyboard-only and mobile use, labeled filters and controls, visible focus, announced outcomes, readable status without color and long or multiline plain text. Keep focus predictable after cancellation, errors or disappearance of a filtered case.

## Out of Scope

- Dashboard, metrics, custom dashboard skill, sample data, public demo credentials, attachments, AI categorization and bulk review.
- Employee content editing or deletion from Manager Review, profile administration, role assignment, notifications and review history.
- Changes to the database, RLS, grants, functions, triggers, dependencies, authentication settings or deployment configuration.

## Dependencies

- [Official assignment](../docs/PROJECT_SPEC.md), [database foundation](database-foundation-and-security.md), [authentication](authentication.md) and [employee use cases](employee-use-cases.md).
- Existing verified session and manager access, personal workspace, current departments and the [foundation migration](../supabase/migrations/20261213000100_foundation.sql), including the restricted case-author names available through `case_authors`. Preserve existing database permissions and exact decimal behavior. Report incompatibilities for review.
- [Security and isolation requirements](../docs/SECURITY.md) and [Phase 06 owner evidence](../docs/HOSTED_VERIFICATION.md#phase-06-owner-verification). Real verification requires isolated fictional data, distinct authorized sessions and confirmed zero additional cost. Historical approvals do not authorize new hosted activity.

## Security Requirements

- SEC-01: Require a current verified manager profile for review access. Signed-out visitors reach login. Employees opening the route receive access denied without review data. During unresolved, expired or revoked access, withhold private results and writes. Never infer authorization from a route, hidden button or editable metadata.
- SEC-02: Preserve database enforcement. Employees can access only their own cases and cannot supply or modify protected review fields. Managers may read all cases and review any case, but cannot edit another author's business fields, transfer ownership, override system fields or delete another author's case. A forbidden mixed change must leave the record unchanged.
- SEC-03: Restrict author information to the names and identifiers needed for case review. Do not expose unrelated profiles, emails, credentials, tokens or raw provider diagnostics. Render all user and manager text as inert content. Use only the existing approved public client configuration.
- SEC-04: Keep requests, results and drafts bound to verified access. Prevent stale responses or pending actions from crossing identities or restoring private content through browser history. Clear sensitive state on logout, account replacement or role loss. Preserve unresolved write protection through visibility changes and same-session re-verification. Never dispatch a prior user's intent under a new session.
- SEC-05: Validate review values and filter choices. Missing or inaccessible records must not disclose unauthorized details, cause recreation or produce false success. Do not confuse a manager demotion with an empty or personal-only manager list.

## Possible Edge Cases

- EC-01: Empty dataset, zero matches, multiple capped result sets, tied timestamps, duplicate titles or names, and authors with several cases.
- EC-02: A different case and profile department, failed or incomplete name lookup, stale department selection or filter changes while earlier results are pending.
- EC-03: Zero or highly precise hours, long unbroken strings, markup, multiline or absent comments, invalid status, unchanged or canceled review.
- EC-04: A saved status removes the last visible match. The case is deleted elsewhere, the author edits during review or two managers change the same field.
- EC-05: Double activation, timeout, delayed commit, zero affected rows, response loss or failed refresh after confirmation.
- EC-06: Direct URL entry, expiry, demotion, logout, identity change, hidden tab or browser history restoration during loading, editing or saving.

## Acceptance Criteria

- [ ] AC-01: Only verified managers reach review data and actions. Signed-out, employee and revoked access follow SEC-01 and SEC-05. Personal navigation and isolation remain intact (FR-01, TC-01, TC-08).
- [ ] AC-02: For a known multi-author dataset exceeding one response, the unfiltered case identities, order, author associations and displayed values match independent records without omissions or duplicates (FR-02–03, TC-02).
- [ ] AC-03: Each filter alone, both together and each clearing action yield exactly the expected records, including zero matches and differing case/profile departments (FR-04, TC-03).
- [ ] AC-04: All four statuses and independent, combined, edited and cleared comments persist on the intended case. Cancellation and invalid input leave stored values unchanged. Refresh preserves filters and shows correct membership and employee feedback (FR-05–07, TC-04).
- [ ] AC-05: Real authenticated Employee and Manager API sessions demonstrate that an intervening manager review survives an employee save from an open form. Independent reads confirm both changes, unchanged identity and exact hours. SQL impersonation or mocks alone cannot satisfy this criterion (FR-06–07, TC-05).
- [ ] AC-06: Current authorized evidence and explicitly mapped historical database checks demonstrate employee isolation, protected review fields, limited author disclosure and manager boundaries. Directly verify uncovered assertions and unchanged rows after denials (SEC-01–03, SEC-05, TC-06).
- [ ] AC-07: Concurrent edits, missing cases, stale responses, failed lookups, ambiguous writes and session changes produce no silent overwrite, false success, replay or private data leakage (FR-06–08, SEC-04–05, TC-07–08).
- [ ] AC-08: Keyboard workflows at 360 and 1280 CSS pixels are usable without horizontal page overflow. Feedback, focus, labels and inert text pass review. Preserve the 166-test baseline and pass applicable new tests, types, lint and build (FR-09, SEC-03, TC-09).

## Open Questions

None blocking specification review. The environment and authorization for future real API verification remain pending. Record a verification gap if unavailable.

## Testing Guidelines

During implementation, place automated checks under `tests/`. Distinguish offline fixtures, browser observations, historical authorization evidence and new real API results. Record only sanitized evidence and reconcile temporary data after authorized verification.

- TC-01: Exercise direct entry, refresh, account navigation and logout as anonymous, employee and manager. Verify denial, personal-only views and manager access.
- TC-02: Compare the full list against known IDs and author names across short and capped case and author responses. Include manager-owned cases, duplicate names and titles, tied times, zero and long decimals. Fail a later read and a name lookup (EC-01–03).
- TC-03: Check every status, multiple departments, intersections, reset in both orders, empty results, stale choices and delayed responses after rapid filter changes (EC-01–02).
- TC-04: Change statuses, add, edit and clear feedback, cancel, submit invalid values and refresh both workspaces. Check untouched fields, updated time and the last matching case leaving a filter (EC-03–04).
- TC-05: With separately authenticated real sessions, open an employee's existing case for editing and keep the form open. Have a verified manager submit Testing and a distinctive comment through the real Manager API. Confirm that review independently before saving an employee title change from the still-open form. Reread as both users and refresh both workspaces. Compare identity, owner, creation order, precise hours, changed title, status and comment against the before and intermediate records. Record the session roles and sequence without credentials (EC-04).
- TC-06: Map [Phase 03 evidence](../docs/PHASE_03_TRACEABILITY.md) to unchanged controls. Cover anonymous access, two employees, manager reads, limited author lookup, forged employee review changes, manager foreign business edits, mixed writes and deletion. Use real direct API contexts and independent rereads for gaps. Keep these results distinct from TC-05.
- TC-07: Exercise an intervening employee change, conflicting reviews, deletion elsewhere, duplicate activation, lost or delayed confirmation, zero rows and failed read recovery. Verify one dispatch per intent, protected fields and no blind resubmission (EC-04–05).
- TC-08: Change role or account during reads and writes. Exercise expiry, Back, tab hiding and same-session renewal during unresolved recovery. Verify concealment, fresh authorization and no cross-session actions (EC-06).
- TC-09: Complete filtering and review by keyboard at both widths with long text and harmless markup. Verify focus after a row disappears, announcements, shared navigation, footer and existing regression coverage.
