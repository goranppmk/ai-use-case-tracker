# Mandatory Acceptance Checklist

## Phase 11 final evaluation

17 December 2026 · Production release 965f650 · **11/11 owner-confirmed**. Each 1 records an owner pass on the public site. The browser access interruption prevented an independent walkthrough. Earlier zeros indicated missing observations and are superseded by this report.

| Check | Score | Owner evidence |
|---|---:|---|
| E01 | 1 | HTTPS and login loaded successfully. |
| E02 | 1 | Employee registered, logged in and logged out. |
| E03 | 1 | Employee created a personal case with initial Idea status. |
| E04 | 1 | Own case editing and deletion worked. |
| E05 | 1 | Employee access was isolated from other users' cases. |
| E06 | 1 | Displayed demo manager credentials worked and review included the new employee case. |
| E07 | 1 | Status and department filters, status changes and comments worked. |
| E08 | 1 | Employee saw updated manager feedback. |
| E09 | 1 | Weekly hours were 11 initially, 12.25 after review and 11 after cleanup. |
| E10 | 1 | All routes refreshed without 404. |
| E11 | 1 | Footer pointed to https://github.com/goranppmk/ai-use-case-tracker. |

### Mandatory requirement audit

Use the [approved crosswalk](../_plans/final-validation-submission.md#requirement-traceability) for individual field names, types and checks. Evidence sources and limits follow.

| Requirement | Finding |
|---|---|
| Roles, login, personal forms and review | E01–08 plus owner-confirmed manager personal CRUD. Prior Phase 06–07 evidence covers validation, ordering, database departments, tools, protected fields, named authors and combined filters. Prior redirect tests reused. |
| Dashboard and samples | E09 and [independent sample arithmetic](TEST_REPORT.md#phase-11-evidence-audit). Twelve samples across three departments exceed the minimum. Owner confirmed preservation and responsive layouts. |
| Data model and security | Reviewed supabase/migrations/20261213000100_foundation.sql against departments, profiles and use_cases. Required UUID keys, references, text fields, defaults, numeric bound, timestamps, trigger and RLS are present. Reuse Phase 03 design comparison, rebuild and direct API results plus Phase 07 denials. No fresh hosted catalog inspection. |
| Git, environment and process | git log --first-parent --oneline -13 shows feature PRs #1–8 in one repository. Meaningful commits include feature work and corrections. git ls-tree at 59dbca6 confirms instructions and three skills before PR #1. AGENTS.md was updated later. git check-ignore .env .env.local matched both. git ls-files .env* showed only the blank two-name example. No service_role or sb_secret_ marker found in tracked src/public. Prior scans and provider evidence reused, without a fresh secret inventory. |
| Hosting and cost | [Publication audit](DEPLOYMENT.md#phase-11-release-audit), E10–11 and owner capacity confirmation. Free service availability must continue until grading. |
| Literal differences | Codex and AGENTS.md replace Claude Code and CLAUDE.md. Workflow skills under .agents/skills were committed and used, including all three for this phase. No .claude/skills copy or separate application-specific skill exists. Phase 08 records owner acceptance of the workflow skills. The permanent manager was promoted manually through the Supabase CLI rather than the specified Dashboard. These differences remain relevant to literal grading. |
| Submission | Functional checks passed under the accepted equivalents. Private browsing mode was requested but not separately confirmed. Submission and future availability are pending. Optional charts, categorization and attachments are outside mandatory scoring. Suggested sequencing is advisory. |

AC-01–06 are supported within the evidence limits above. Full independent production verification and literal conformity are not claimed. See [cleanup evidence](HOSTED_VERIFICATION.md#phase-11-owner-walkthrough).

## Phase 10 review

| Criterion | Evidence and limits |
|---|---|
| AC-01 | Twelve hosted cases, correct authors, each employee's four rows, reviews and both filters verified. |
| AC-02 | Offline recovery and conflict exercises plus fresh hosted reconciliation with zero pending writes. No live fault injection. |
| AC-03 | Four signups, fresh logins and manager access verified. Shared login instructions checked locally. Final signed-out redirects, logout and grader signup remain in Phase 11. |
| AC-04 | Dashboard matched all planned counts and hours on two reads. |
| AC-05 | Seven local routes fit at both widths with correct footer destination. Login keyboard order checked. Final production refresh and accessibility walkthrough remain pending. |
| AC-06 | [Individual evidence](TEST_REPORT.md#ac-06-individual-evidence) confirms 252 retained plus two new checks, 254 passed and none skipped. Unchanged protections use prior real API evidence. |

After authorized release, record one private HTTPS run for both phases. Check shared login, logout, redirects, separate fictional signup, employee create/edit, manager personal actions, filters and review, employee visibility, dashboard changes and confirmed deletion only of authorized temporary cases. Verify keyboard focus, labels, contrast, footer, refreshed routes, grading availability and the single live URL. Preserve every permanent identity and sample.

## Phase 09 Management Dashboard

All six criteria passed [local verification](TEST_REPORT.md#phase-09-dashboard). Independent review was approved with zero material defects. All seven [focused real API checks](HOSTED_VERIFICATION.md#phase-09-focused-dashboard-verification) passed. Final owner acceptance remains open.

| Criterion | Evidence |
|---|---|
| AC-01 | TC-01 verified access gating, signed-out redirect, denial, stale results, account changes, logout and history with offline sessions. Existing manager authorization and data access are unchanged. |
| AC-02 | TC-02 through TC-04 verified exact totals, all four statuses and complete short-page reads independent of review filters. |
| AC-03 | TC-02 through TC-04 checked department and tool totals, zero groups, long fractions, carry and case department assignment. |
| AC-04 | TC-02 and TC-03 checked all five tool counts, inactive cases, ranking, ties and zero usage. |
| AC-05 | TC-03 through TC-05 distinguished empty and zero savings, loading and failures. Retry and reload reflected updated data with no case writes. |
| AC-06 | TC-06 passed Chrome at 360 and 1280 CSS pixels with keyboard focus, table headers, long values, navigation and aggregate-only content. |

Live evidence supplements AC-01 through AC-05 with verified role access, empty results, exact TC-02 totals, status counts, departments, ranked tool counts and savings, and a refreshed conditional change. AC-06 retains the two-width offline Chrome evidence. The [Phase 03 database evidence](PHASE_03_TRACEABILITY.md) and [Phase 07 live manager checks](HOSTED_VERIFICATION.md#phase-07-live-api-verification) cover existing controls.

## Phase 07 integrated verification

The owner approved independent code review. See [hosted evidence](HOSTED_VERIFICATION.md#phase-07-live-api-verification), [local evidence](TEST_REPORT.md#phase-07-local-review) and [verification procedure](../tests/managerReview/verification.md). Final implementation acceptance and release remain separate.

| Criterion | Evidence |
|---|---|
| AC-01 | Live employee denial, verified manager access, personal isolation for all four sessions and role change during collection. Signed-out routing also covered offline. |
| AC-02 | Live limit-two author, case and department pagination matched the independent inventory and both browser views. Offline coverage exceeds the UI page size. |
| AC-03 | Live department and status intersections, empty results, clearing, department mismatch and removal after save. |
| AC-04 | Live four statuses, independent and combined saves, comment add/edit/clear, cancel and employee visibility. Invalid form input covered offline. |
| AC-05 | Passed with concurrent live A/M sessions on the original open form, independent reads, ordering and exact decimal preservation. |
| AC-06 | Live self-only profile reads, author restrictions, independent snapshots after 11 negative requests and [unchanged database controls](PHASE_03_TRACEABILITY.md). |
| AC-07 | Live stale competing edits, disjoint writes and business-field preservation. Deleted-record recovery, network ambiguity, failed lookups and delayed completions covered offline. |
| AC-08 | Live Chrome 360 and 1280 px, keyboard focus, cancel, filters, editing and overflow checks. Prior offline inert-text checks, 232/232 automated checks, types, lint and production build. |

## Phase 06 employee use cases

Independent review approved the P1/P2 corrections. The owner accepted the implementation. Checks below reflect combined evidence within the stated scope. The owner confirmed [release and closure](DEPLOYMENT.md#phase-06-release) on 2026-12-16.

| Criteria | Evidence and scope |
|---|---|
| AC-01–03 | [Owner checks](HOSTED_VERIFICATION.md#phase-06-owner-verification) covered both personal workspaces, registration, roles, creation, refresh, validation, zero and SQL-confirmed decimal storage. Offline tests cover pagination, tie ordering, tool choices, field boundaries and department changes. |
| AC-04–05 | Owner verified edits, cancellation and confirmed deletion. An authenticated SQL manager simulation during an open employee edit preserved Testing and the comment. Concurrent Manager API submission and ordering after a live older-row edit were not separately demonstrated. |
| AC-06 | [Phase 03 direct security checks](PHASE_03_TRACEABILITY.md) established anonymous denial, employee isolation, protected columns, ownership and manager limits on the unchanged database. These historical tests were not repeated during owner verification. |
| AC-07–09 | [Automated evidence](TEST_REPORT.md#phase-06-offline-implementation) includes 166/166 passes, same-session recovery and matching and mismatching bearer tests. Earlier Chrome checks covered keyboard workflows at 360 and 1280 pixels with simulated data. Types, lint and build passed. |

## Phase 05 review candidate

| Criteria | Evidence | State |
|---|---|---|
| AC-01 | [First-parent inventory](PHASE_04_CLOSURE.md) | Verified |
| AC-02 | [Provider screenshot review and exception](DEPLOYMENT.md) | ACCEPTED with timestamp limitation: publication timezone unavailable |
| AC-03 | [Signed-out Chrome checks](TEST_REPORT.md) | PASS: original routes plus four supplemental protected document and redirect checks |
| AC-04 | [15 owner passes and deletion](HOSTED_VERIFICATION.md) | Recorded |
| AC-05 | [Timestamped database snapshot](HOSTED_VERIFICATION.md) | Passed |
| AC-06 | [Free capacity and controls](DEPLOYMENT.md) | Passed for executed work only |
| AC-07 | [Recovery](DEPLOYMENT.md) and [test evidence](TEST_REPORT.md) | APPROVED: second independent review and owner acceptance on 2026-12-16 |

No formal closure or publication approval. A checked configuration item does not prove a subsequent automatic deployment.

Status values:

- `[ ]` Not verified
- `[x]` Verified

## Authentication

Verified in the local application against real Supabase with separate role administration. See [Phase 04 evidence](PHASE_04_TRACEABILITY.md). Live Netlify submission and the dedicated demo manager remain future obligations.

- [x] Sign up with email and password
- [x] Log in with email and password
- [x] Log out
- [x] Unauthenticated users are redirected to the login page
- [x] Protected application routes cannot be accessed without authentication
- [x] Every new account receives the employee role
- [x] Users cannot choose or modify their own role
- [ ] The demo manager login credentials are shown on the login page

## Employee Use Cases

- [x] Employees can create use cases
- [x] The title field is required
- [x] The problem field is required
- [x] AI tool is limited to ChatGPT, Claude, Copilot, Gemini, and Other
- [x] Department is loaded from the database
- [x] Hours saved per week accepts only numeric values of zero or more
- [x] New use cases start with status Idea
- [x] Employees see only their own use cases
- [x] Employee use cases are listed newest first
- [x] Employee use case lists show title, AI tool, weekly hours saved, and status
- [x] Employees can edit their own use cases
- [x] Employees can delete their own use cases
- [x] Employees can see status and manager comments
- [x] Employees cannot edit status or manager_comment
- [x] Employees cannot read or modify another employee's use cases
- [x] Ownership cannot be changed by an employee

## Manager Review

- [ ] Managers can see all use cases
- [ ] Manager lists show the author's name
- [ ] Managers can filter use cases by status
- [ ] Managers can filter use cases by department
- [ ] Managers can change status to Idea, Testing, In use, or Rejected
- [ ] Managers can add manager comments
- [ ] Managers can edit manager comments
- [ ] Manager comments are visible to the author employee
- [ ] Managers cannot edit or delete employee use cases unless explicitly required by the approved assignment permissions

## Dashboard

- [ ] Total weekly hours saved is displayed
- [ ] Only use cases with status In use contribute to actual savings totals
- [ ] Number of use cases per status is displayed
- [ ] Weekly hours saved by department is displayed
- [ ] Most used AI tools are displayed
- [ ] AI tool usage population is defined and documented
- [ ] Dashboard values are calculated from database records
- [ ] Empty datasets and zero values are handled correctly

## Database and Security

Verified at the database/API layer only. See the [evidence matrix](PHASE_03_TRACEABILITY.md). Application workflows remain open until verified through the UI.

- [x] Required departments table exists
- [x] Required profiles table exists
- [x] Required use_cases table exists
- [x] Schema is stored in reproducible Supabase migration files
- [x] Row Level Security is enabled on every required application table
- [x] Employees have isolated CRUD access to their own use cases
- [x] Managers can read all use cases
- [x] Managers can update status and manager_comment only where permitted
- [x] Authenticated users can read departments
- [x] Unauthenticated users cannot access protected application data
- [x] Manager role assignment is administratively controlled
- [x] Employees cannot supply or modify protected fields
- [x] Database constraints enforce valid tool, status, role, and non-negative hours values
- [x] updated_at is maintained automatically
- [x] Security is tested using actual employee and manager authenticated contexts
- [x] Direct API testing confirms that cross-user reads fail
- [x] Direct API testing confirms that employee status changes fail

## Data and UI

- [ ] At least 10 demonstration use cases exist
- [ ] Demonstration data spans at least 3 departments
- [ ] Demonstration data uses fictional, non-sensitive information
- [ ] Different AI tools are represented
- [ ] Different use case statuses are represented
- [ ] The UI is professional, responsive, and accessible
- [ ] Loading states are displayed where appropriate
- [ ] Empty states are displayed where appropriate
- [ ] Success and error messages are displayed
- [ ] Use case deletion requires confirmation
- [ ] Manager comments are clearly displayed to employees
- [x] A footer link points to the GitHub repository

## Repository and Deployment

- [x] One GitHub repository contains the project
- [ ] main is deployable and protected by pull request workflow
- [x] Feature branches follow the feature/<feature-slug> convention
- [x] `.env` is excluded by `.gitignore`
- [x] `.env.example` is tracked and contains no real values
- [x] The frontend uses only the Supabase anon/publishable key
- [ ] The service-role key is absent from frontend code, GitHub, Netlify, logs, and public documentation
- [x] Netlify is connected to the GitHub repository
- [x] Automatic deployment from main is configured
- [x] Netlify environment variables are configured
- [x] `public/_redirects` contains `/* /index.html 200`
- [x] Supabase Auth Site URL uses the Netlify URL
- [x] Email confirmation is disabled for the demonstration project (owner-supplied provider screenshot independently inspected by ChatGPT)
- [x] The live application uses HTTPS
- [x] Refreshing protected and public routes does not return a 404
- [x] The footer repository link is correct

## Submission Verification

- [x] Live Netlify URL opens without errors
- [ ] Login page loads
- [ ] New employee sign-up, login, and logout work
- [ ] A new employee use case starts with status Idea
- [ ] Employee editing and deletion work
- [ ] Employees cannot see other employees' use cases
- [ ] Demo manager can log in and see all use cases
- [ ] Manager status and department filters work
- [ ] Manager can change status and add comments
- [ ] Employee account sees updated status and comments
- [ ] Dashboard numbers match database records
- [x] Route refresh does not return a 404
- [ ] GitHub footer link works
