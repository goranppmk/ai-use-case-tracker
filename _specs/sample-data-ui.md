# Spec for Sample Data & UI

Branch: feature/sample-data-ui

## Summary

Phase 10 prepares the existing English application for assessment with realistic sample records, a permanent public demo manager and targeted usability fixes. Deadline is 17 December 2026 at 19:00 Europe/Skopje.

## Functional Requirements

- FR-01: Provide at least ten distinct, clearly labeled fictional sample cases from fictional employee authors across at least three existing departments. Each has a descriptive title, concrete problem, tool, department and plausible non-negative weekly hours. Examples include drafting Production shift handovers, summarizing Quality inspection notes and comparing Logistics delivery schedules.
- FR-02: Cover Idea, Testing, In use and Rejected, and ChatGPT, Claude, Copilot, Gemini and Other. Include zero and fractional hours, positive In use savings in at least three departments and positive estimates outside In use. Include specific manager feedback on Testing, In use and Rejected examples and an uncommented Idea.
- FR-03: Document a repeatable operator procedure identifying intended accounts and cases, checking existing records, reconciling partial runs and verifying counts and expected dashboard figures. Reuse verified matches, add only missing items and stop on ambiguous ownership, conflicting records or uncertain outcomes. Preserve unrelated data and subsequent reviews.
- FR-04: Keep one dedicated permanent fictional demo manager available throughout grading. Show its public email and password in readable text on /login. Explain how to sign in as manager, sign out and register separately as an employee. Warn that the demo is shared and only fictional data belongs there.
- FR-05: Preserve existing navigation and workflows. Correct only observed inconsistencies in English labels, spacing, forms, buttons, tables, statuses, feedback and manager comments. Keep the repository footer link on every page, readable contrast, keyboard navigation, visible focus, accessible labels and text equivalents for color cues.

## Out of Scope

- Redesign, new features, charts, categorization, attachments, new dependencies, schema or authorization changes, paid services and automated resets. Final submission remains separate.

## Dependencies

- Existing Supabase Free application, departments, authentication, protected routes, employee records, manager review, dashboard and Netlify Free hosting. Verify free capacity and charge prevention before external work. Require separate owner authorization for account operations, hosted writes, verification, publication and deployment. Additional cost must remain $0.

## Security Requirements

- SEC-01: Only the dedicated public demo login is shareable. Use a unique demo-only password and no personal information, private credentials, administrative access, service keys or access to unrelated services. Anyone using this login can read all cases and change reviews.
- SEC-02: New accounts start as employees. Only an administrator may promote the verified demo identity in Supabase. Never promote an unverified existing account based on email alone. Cases begin as Idea and only managers set review fields.
- SEC-03: Preserve database enforcement, ownership, employee isolation, protected fields and signed-out restrictions. Managers retain personal CRUD and may only review other authors' records. Never bypass safeguards to provision samples.

## Possible Edge Cases

- EC-01: Interrupted provisioning, repeated runs, similar titles, changed reviews, missing departments or identity collisions.
- EC-02: Zero savings, fractional estimates, extra evaluator records, empty filters, long comments and narrow screens.
- EC-03: Unavailable demo login, stale sessions, denied access or exhausted free capacity. Report blockers without publishing alternative credentials.

## Acceptance Criteria

- [ ] AC-01: Manager review shows the complete FR-01 and FR-02 distribution with author names, sample labels, working filters and meaningful comments. Employees see only their own cases and reviews.
- [ ] AC-02: A second complete run adds zero accounts and cases. A partial run recovers only verified missing items. Conflicts leave disputed and unrelated records untouched.
- [ ] AC-03: The displayed demo login works in a private window and reaches review and dashboard. Separate employee registration, login, logout and protected-route redirects work without privilege escalation.
- [ ] AC-04: Independent totals match live data. Count every case by status and tool, credit only In use hours overall, by case department and by tool, including any evaluator records.
- [ ] AC-05: At 360 and 1280 CSS pixels all existing pages remain usable without clipping or page-wide horizontal scrolling. Keyboard users can reach and operate controls, read feedback and follow the correct GitHub footer link. Every route refreshes without a 404.
- [ ] AC-06: Preserve all 252 existing automated checks without weakening or skipping any. All pass alongside applicable new checks, type checking, lint and production build. Existing role restrictions remain verified.

## Open Questions

None.

## Testing Guidelines

- TC-01 (AC-01, AC-04): Compare the documented sample inventory and independently calculated totals with filtered review lists and the dashboard, including inactive estimates and extra records.
- TC-02 (AC-02): Exercise initial, repeated, interrupted and conflicting provisioning in an authorized isolated context. Compare identities, counts, ownership and review values before and after.
- TC-03 (AC-03, AC-06): After authorization, run the assignment checklist over HTTPS in a private browser. Create an employee case, confirm Idea, edit it, review it with both manager filters, change status and comment, verify the employee sees both and delete only the test case with confirmation. Verify manager personal actions and logout.
- TC-04 (AC-03, AC-06): With authorized real API contexts verify signed-out denial, blocked cross-employee access, protected inserts and updates, ownership and role protections and manager limits. Keep private inputs out of evidence.
- TC-05 (AC-05): Inspect both widths, keyboard focus, labels, contrast, long content, validation, loading, empty, success and error states, footer destination and direct refreshes.
- TC-06 (AC-06): During implementation place applicable new tests under ./tests. Record regression and build results separately from live evidence. Confirm the site and demo remain available for grading before submitting the single live Netlify URL.
