# Spec for Final Validation & Submission

Branch: feature/final-validation-submission

## Summary

Establish whether the deployed AI Use-Case Tracker meets every mandatory item in docs/PROJECT_SPEC.md before 17 December 2026, 20:30 Europe/Skopje (owner's revised deadline). Deliver a readiness decision and one submission URL. Preserve the live demonstration.

## Functional Requirements

- FR-01: Identify the exact release. Owner approved Phase 10 independent review and reported Netlify Live deployment 6b2419093b610ee6ad71ef94 at https://ai-use-case-tracker-gp.netlify.app. PR #8 merge 965f650 matches fetched main and the reviewed tip d9922c4 has the same tree. Distinguish owner evidence, independently verified publication and actual browser results.
- FR-02: Account for every original requirement, including overview, roles, features, each schema field and constraint, security, development workflow, hosting and all eleven evaluation checks. Record source, date, applicable version, result and gaps. Distinguish optional charts, both stretch goals and suggested sequencing from grading requirements.
- FR-03: Require one complete private-window production walkthrough. Cover HTTPS, error-free login, visible working manager email and password, immediate employee registration with name and department, email/password login, logout, protected redirects and direct refresh of every route.
- FR-04: Verify newest-first own lists with title, tool, weekly hours and status. Cover required title and multiline problem, ChatGPT, Claude, Copilot, Gemini and Other, database departments and nonnegative numeric hours. Verify Idea on creation, persistence, editing, cancellation and confirmed deletion, and read-only review feedback.
- FR-05: Verify manager personal capabilities, all authors and cases including the new employee's, separate and combined department/status filters, Idea, Testing, In use and Rejected, comment creation and editing, and employee visibility after re-login.
- FR-06: Reconcile the full current population independently. Count all rows by status and tool, including zero hours. Rank tools by count with the documented tie order. Sum only In use hours overall, by case department and by tool. Verify at least ten fictional samples across three departments and preserve all twelve documented samples and four permanent accounts.
- FR-07: Cover desktop and mobile, keyboard access, readable feedback, labels, focus, navigation, form and table usability and footer destination https://github.com/goranppmk/ai-use-case-tracker.
- FR-08: Verify free hosting, automatic GitHub main publishing, both public environment variable names, SPA fallback, Supabase Site URL, disabled confirmation and active service through grading. Identify future availability as an ongoing owner obligation. Prepare only the production URL for submission after all checks pass.

## Out of Scope

No features, dependencies, fixes, migrations, provisioning, optional extensions, billing changes or automatic retries. Approval of this document alone grants no execution, production writes, cleanup, commits, pushes, workflows, deployments or submission.

## Dependencies

- Reuse docs/TEST_REPORT.md (254 Phase 10 checks, types, lint and build with existing Vite warning), docs/HOSTED_VERIFICATION.md, docs/SECURITY.md, docs/SAMPLE_DATA.md, docs/DEPLOYMENT.md and prior traceability where scope and version still match. Historical checks cannot establish current availability.
- Evaluate AGENTS.md Codex equivalents and the recorded Phase 08 owner decision accepting three tracked workflow skills. Disclose differences from literal Claude paths and the application-specific skill wording.
- Require confirmed included capacity and enforced zero additional cost before each run, including any triggered Actions, Netlify or Supabase usage. If uncertain, restrict work to offline evidence and mark live checks blocked.

## Security Requirements

- SEC-01: Require real authenticated direct API evidence for every database rule. Include RLS on all three tables, anonymous denial, authenticated department reads, employee defaults, administrative promotion only, denied self-role changes, foreign reads and writes, ownership transfer, protected inserts and status/comment updates even on own cases. Verify manager review rights and denial of foreign content edits and deletion. UI checks alone are insufficient.
- SEC-02: Verify publishable/anon-only frontend configuration, ignored private files, empty example values and absence of privileged keys from frontend, repository, Netlify and evidence. Use fictional inputs and redacted reporting.
- SEC-03: Require separate explicit authorization for live writes and cleanup. Preserve a private record of pre-existing identities and rows and exact new IDs, owners and outcomes. Permit removal only of confirmed run-created cases by their owner after review, then separately authorized administrative removal of the new validation identity after checking dependencies. Verify no residual test profile or cases and unchanged permanent records. Never delete by label, date or email alone. Never remove grader data. Report unresolved residue privately.

## Possible Edge Cases

- EC-01: Release drift, unknown quota, expired session, throttling or an ambiguous save blocks affected checks until reconciled.
- EC-02: Other visitors, changed sample reviews, empty filters, zero values or tied tools can invalidate static expectations. The historical 11 hours is a baseline only.
- EC-03: An uncertain owner, unexpected dependent row or concurrent edit blocks cleanup. Preserve evidence without destructive recovery.

## Acceptance Criteria

- [ ] AC-01: Every homework item has an evidence reference or explicit gap. Release identity, workflow, schema and hosting are accounted for.
- [ ] AC-02: All eleven private-window checks pass on the identified release, including both roles and the full review round trip.
- [ ] AC-03: Sample inventory and every dashboard count and sum reconcile with the same live population.
- [ ] AC-04: Every database permission has real evidence and no secret exposure is found.
- [ ] AC-05: All routes refresh without 404 and remain usable at 360 and 1280 CSS pixels with working footer and keyboard controls.
- [ ] AC-06: Zero extra cost, verified cleanup and permanent data preservation are documented. Any failed, blocked or unverified mandatory check prevents a ready verdict. Only the live URL is offered for approved submission.

## Open Questions

None for scope. Execution permissions and current capacity remain pending.

## Testing Guidelines

- TC-01 (AC-01, AC-06): Compare release, repository history, skill usage, migration definitions, hosted settings and capacity against the original assignment. Reuse unchanged evidence once.
- TC-02 (AC-02, AC-05): Exercise signed-out redirects, registration, invalid login, both sessions, logout, refresh and navigation at both widths.
- TC-03 (AC-02): Check blank required fields, negative and zero hours, own creation and editing, isolation, both filters, status and comment changes, employee readback and confirmed deletion.
- TC-04 (AC-03): Compare independent totals before and after temporary data, including inactive estimates. Reuse existing isolated empty and tie checks.
- TC-05 (AC-04): Match each allowed and denied operation to real API outcomes and persisted state, including foreign read and own status denial. Flag missing evidence.
- TC-06 (AC-06): Reconcile exact temporary records and permanent inventory after cleanup. Check interruption and uncertain ownership as desk scenarios. Record blockers and time before the submission decision.
