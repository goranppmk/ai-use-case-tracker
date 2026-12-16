# Mandatory Acceptance Checklist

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

- [ ] Employees can create use cases
- [ ] The title field is required
- [ ] The problem field is required
- [ ] AI tool is limited to ChatGPT, Claude, Copilot, Gemini, and Other
- [ ] Department is loaded from the database
- [ ] Hours saved per week accepts only numeric values of zero or more
- [ ] New use cases start with status Idea
- [ ] Employees see only their own use cases
- [ ] Employee use cases are listed newest first
- [ ] Employee use case lists show title, AI tool, weekly hours saved, and status
- [ ] Employees can edit their own use cases
- [ ] Employees can delete their own use cases
- [ ] Employees can see status and manager comments
- [ ] Employees cannot edit status or manager_comment
- [ ] Employees cannot read or modify another employee's use cases
- [ ] Ownership cannot be changed by an employee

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
