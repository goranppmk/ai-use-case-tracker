# AGENTS.md

## 1. Project Overview

Project name: AI Use-Case Tracker

This project is an educational assignment for the AI Implementers Academy.

The application allows employees to document how they use artificial intelligence at work and managers to review, approve, and analyze these use cases.

The primary business objective is to measure weekly working hours saved through AI adoption across departments and AI tools.

The project is developed using OpenAI Codex instead of Claude Code.

## 2. Source of Truth

The official assignment requirements are stored in:

`docs/PROJECT_SPEC.md`

This document is the primary source of business, functional, security, deployment, and evaluation requirements.

Always read the relevant project requirements before starting a new feature.

Do not modify, remove, or reinterpret mandatory assignment requirements without explicit user approval.

If conflicting requirements or instructions are identified, stop and inform the user.

Approved feature specifications and implementation plans must remain consistent with the official assignment.

## 3. Communication and Language

- Communicate with the project owner in Macedonian.
- Write source code in English.
- Write code comments in English.
- Write project documentation in English.
- Write specifications and implementation plans in English.
- Write Git commit messages and pull requests in English.
- Use English for the application user interface.
- Explain important technical decisions in a clear and understandable manner.
- Explain unfamiliar technical concepts when introducing them.
- Do not assume that the project owner has advanced software development knowledge.
- Report actual results, limitations, risks, and blockers honestly.

## 4. Technology Stack

Use the following technology stack unless a change is explicitly approved:

- Frontend: React.
- Build tool: Vite.
- Programming language: TypeScript.
- Styling: Tailwind CSS.
- Backend services: Supabase.
- Database: PostgreSQL.
- Authentication: Supabase Auth.
- Database authorization: Row Level Security.
- Supabase client: supabase-js.
- Version control: Git.
- Remote repository: GitHub.
- Hosting: Netlify.
- Development agent: OpenAI Codex.

Use stable and compatible dependency versions.

Prefer simple, maintainable solutions over unnecessary architectural complexity.

### Mandatory zero-cost policy for all current and future phases

Additional project cost must be exactly $0. Use only open-source tools and free service plans. Use Supabase Free, Netlify Free and only the included free GitHub Actions allowance. Never add payment methods, activate paid services, subscriptions or trials requiring payment details, enable paid usage or overages, purchase software, licenses, storage or computing resources, or upgrade Windows for this project.

Stop before any potentially chargeable action. If free capacity is unavailable, exhausted or unconfirmed, stop and propose a free alternative. Never modify billing settings. No larger runners, automatic retries or paid storage. Verify sufficient included quota and enforced prevention of charges before every run. Require explicit owner authorization for commit, push and workflow execution. Treat a triggering push as execution.

## 5. Project Structure

Maintain the following project structure as applicable:

- `.agents/skills/` — Codex custom skills.
- `.claude/skills/` — assignment-compatible skill documentation.
- `_specs/` — feature specifications.
- `_specs/template.md` — specification template.
- `_plans/` — technical implementation plans.
- `_plans/template.md` — implementation plan template.
- `src/` — application source code.
- `public/` — public application assets.
- `tests/` — automated tests.
- `supabase/migrations/` — database migrations.
- `supabase/functions/` — optional Supabase Edge Functions.
- `docs/` — project documentation.
- `AGENTS.md` — Codex project instructions.
- `CLAUDE.md` — assignment-compatible project instructions.
- `README.md` — project overview and setup instructions.
- `.gitignore` — excluded files.
- `.env.example` — environment variable names without secret values.

Create directories and files when required.

Update this document when the project architecture or development conventions change.

## 6. Mandatory Development Workflow

Every new feature must follow the specification-driven development process.

### Phase A — Specification

Use the `create-spec` skill.

The skill must create:

- A dedicated Git feature branch.
- A detailed feature specification in `_specs/`.

Do not create a technical plan or implement the feature during this phase.

Wait for explicit specification approval.

### Phase B — Planning

Use the `create-plan` skill.

Analyze the approved specification and existing project.

Create a technical implementation plan in `_plans/`.

Explain relevant architectural and security decisions.

Do not modify application source code or execute database migrations.

Wait for explicit implementation plan approval.

### Phase C — Implementation

Use the `implement-plan` skill.

Implement only the approved specification and implementation plan.

Create and execute meaningful tests.

Validate acceptance criteria and security requirements.

Report actual implementation results.

Wait for explicit user review and approval.

### Phase D — Review and Version Control

After implementation approval:

- Review the final Git diff.
- Verify test and build results.
- Create meaningful Git commits.
- Push the feature branch to GitHub.
- Create a pull request.
- Present the pull request for user review.

Obtain explicit approval before merging into main.

Create incremental commits at meaningful milestones when explicitly authorized by the user.

### Phase E — Deployment

After an approved merge:

- Verify the automatic Netlify deployment.
- Verify the deployed application.
- Record any deployment failures or outstanding issues.
- Update project documentation.

Do not begin another feature until the current feature has been completed or the project owner explicitly approves parallel development.

Never treat silence as approval.

## 7. Custom Skills

The following development skills are mandatory:

- `create-spec`
- `create-plan`
- `implement-plan`

Follow the instructions defined in each corresponding SKILL.md file.

Do not bypass skill approval checkpoints.

In addition to the development workflow skills, create and use at least one application-specific custom skill, such as `new-dashboard-card`.

The application-specific skill must be committed to the repository and practically used during feature development.

Maintain assignment-compatible documentation for the required custom skill under `.claude/skills/`.

Do not claim that Claude Code was used when the project was developed using Codex.

## 8. Git and GitHub Rules

- Maintain one GitHub repository for the project.
- Keep the main branch deployable.
- Use `feature/<feature-slug>` for feature branches.
- Start new feature branches from an up-to-date main branch.
- Never implement features directly on main.
- Merge feature branches through GitHub pull requests.
- Use clear and meaningful commit messages.
- Never force-push or rewrite shared Git history without explicit authorization.
- Never discard, stash, or overwrite unrelated user changes automatically.
- Never commit credentials or private environment files.
- Do not merge incomplete or unverified features.

Initial repository bootstrapping is permitted only with explicit user approval.

Example commit messages:

- `docs: initialize project documentation`
- `feat: implement employee authentication`
- `fix: prevent unauthorized status changes`
- `test: verify employee data isolation`
- `chore: configure Netlify deployment`

## 9. Application Requirements

The application must support two roles.

### Employee

Employees must be able to:

- Register using email and password.
- Log in and log out.
- Create their own use cases.
- View their own use cases, newest first.
- Edit their own use cases.
- Delete their own use cases.
- View their use case status.
- View manager comments.

Employees must not be able to access other employees' use cases or modify protected manager fields.

### Manager

Managers must have all employee capabilities.

Additionally, managers must be able to:

- View all use cases with author names.
- Filter use cases by department.
- Filter use cases by status.
- Update use case statuses.
- Add and edit manager comments.
- Access the management dashboard.

Managers must not edit or delete other employees' use cases beyond the permissions explicitly defined in the official assignment.

### Use Case Statuses

Use the exact following values:

- Idea
- Testing
- In use
- Rejected

New use cases must always start with status Idea.

### AI Tools

Use the exact following values:

- ChatGPT
- Claude
- Copilot
- Gemini
- Other

Do not change these values without explicit approval.

## 10. Database Rules

Use the following required database tables:

- `departments`
- `profiles`
- `use_cases`

Follow the column names, data types, relationships, and constraints defined in the official assignment.

Additional columns require justification in the approved implementation plan.

All database schema changes must be version-controlled SQL migrations stored under:

`supabase/migrations/`

The database must be reproducible from repository migrations.

Use database constraints to enforce valid data.

Maintain updated_at automatically when a use case changes.

Do not make undocumented database schema changes directly in Supabase.

Do not execute destructive operations or apply migrations to a live database without explicit authorization.

## 11. Security Rules

Security must be enforced at the database level, not only in the frontend.

- Enable Row Level Security on every required application table.
- New users must always receive the employee role.
- Users must never be able to assign or modify their own role.
- Manager roles must be assigned administratively in Supabase.
- Employees may only read, create, edit, and delete their own use cases.
- Employees must not be able to modify status or manager_comment.
- Prevent employees from supplying unauthorized protected values during insertion.
- Prevent unauthorized ownership changes.
- Managers may read all use cases and update status and manager_comment.
- Authenticated users may read departments.
- Unauthenticated users must not access protected application data.
- Protect all authenticated application routes.
- Validate all user inputs.
- Enforce non-negative hours_saved_per_week values.

Before implementing protected-column security, explain and compare relevant RLS, trigger, database function, and database permission approaches.

Do not rely on hidden buttons, frontend validation, or client-side role checks as security mechanisms.

Test security rules through direct database API requests using actual employee and manager authentication contexts.

Do not use mocked authorization tests as a substitute for real database security verification.

## 12. Environment Variables and Credentials

Use the following frontend environment variables:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

The frontend must use only the Supabase publishable or anon key.

Never expose the service_role key in:

- Frontend code.
- GitHub.
- Netlify configuration.
- Application logs.
- Public documentation.

Exclude real environment files from Git.

Maintain `.env.example` with variable names and no real credential values.

Never expose personal credentials, private API keys, access tokens, or production secrets.

The public demo manager credentials required by the assignment are a deliberate exception.

Use a dedicated demonstration account with no personal information, reused passwords, or access to unrelated services.

Do not store real company or personal information in the demonstration application.

## 13. Dashboard Rules

The manager dashboard must include:

- Total weekly hours saved.
- Number of use cases per status.
- Weekly hours saved by department.
- Most used AI tools.

Only use cases with status In use may contribute to actual reported hours saved, including departmental and tool-based savings.

Define and document the population used for AI tool usage counts.

Calculate all dashboard values from actual database records.

Never hardcode dashboard results.

Handle empty datasets and zero values correctly.

Do not introduce additional business metrics until the mandatory dashboard requirements are satisfied.

## 14. User Interface Rules

The user interface must be:

- Professional.
- Clean.
- Consistent.
- Responsive.
- Accessible.
- Easy to understand.

Support desktop and mobile screen sizes.

Use consistent form fields, buttons, tables, status indicators, and navigation.

Provide meaningful loading states, empty states, success messages, and error messages.

Request confirmation before deleting a use case.

Display manager comments clearly to the employee.

Include a footer link to the project's GitHub repository.

Display the dedicated demo manager login credentials on the login page, as required by the assignment.

## 15. Testing Rules

Create meaningful tests under `./tests`.

Keep tests proportional to feature complexity.

Test applicable scenarios:

- Normal functionality.
- Invalid inputs.
- Edge cases.
- Error handling.
- Authentication.
- Authorization.
- Database security.
- Integration behavior.
- Regression behavior.

All acceptance criteria must have a corresponding verification method.

Before reporting a feature as complete, execute applicable:

- Automated tests.
- Type checking.
- Linting.
- Build verification.
- Security checks.

Document the actual commands used.

Never claim a test passed unless it was executed successfully.

Never hide, remove, or weaken failing tests to achieve a passing result.

## 16. Documentation Rules

Maintain the following documentation when applicable:

- `README.md`
- `docs/PROJECT_SPEC.md`
- `docs/PROJECT_STATUS.md`
- `docs/SECURITY.md`
- `docs/TEST_REPORT.md`
- `docs/DEPLOYMENT.md`
- `docs/ACCEPTANCE_CHECKLIST.md`

Update project status after each completed development phase.

Record:

- Completed features.
- Current feature.
- Current branch.
- Specification and plan locations.
- User approvals.
- Test results.
- Known issues.
- Outstanding tasks.
- Next recommended action.

Documentation must allow a new Codex session to continue the project without relying on previous conversation history.

## 17. Local Development Commands

Once the application is initialized, establish and document the actual commands for:

- Dependency installation.
- Starting the development server.
- Production build.
- Automated testing.
- Type checking.
- Linting.
- Database migration and verification.

Phase 02 uses Node.js 26.15.0 and npm 11.21.3. Keep pathname selection in `src/App.tsx`, page content in `src/pages/`, shared landmarks in `src/components/Layout.tsx` and Tailwind conventions in `src/styles.css`. No environment file or database commands are needed for this phase.

Local commands from the repository root:

- `npm install`
- `npm ci` for a clean locked install
- `npm ls` for dependency verification
- `npm exec -- vite preview` after building
- `npm run dev`
- `npm run build`
- `npm test`
- `npm run lint`
- `npm run typecheck`

Ensure the required scripts exist before instructing the user to execute them.

Keep this section and README.md synchronized with the actual project configuration.

Phase 03 adds local PostgreSQL 17 configuration and transactional migrations in supabase/, offline choices in docs/registration-departments.json and separate Node integration tests in tests/database/. Follow docs/SECURITY.md for isolation, private inputs and operator checkpoints. In each clean disposable copy run npm ci, npm exec -- supabase start with output suppressed, npm run test:db -- setup, then npm run test:db -- verify after administrative checks and promotion. Reconcile fixtures before npm exec -- supabase stop. Phase 03 did not require frontend credentials.

Phase 04 uses src/auth/ for configuration and session coordination. App mounts AuthProvider and selects /login, /register, /account and /manager under the shared layout. Keep the strict HTTPS target and public-key fingerprints in src/auth/config.ts synchronized with reviewed public settings. Use only the two approved variables in ignored .env.local for separately approved live use. npm test includes tests/auth offline checks. See docs/PHASE_04_TRACEABILITY.md for coverage and docs/HOSTED_VERIFICATION.md for the completed, separately authorized live checks. Do not treat simulated sessions as hosted authorization evidence.

Run offline diagnostics with node --test tests/database/diagnostics.test.ts tests/database/report.test.ts. The hosted foundation is applied. See docs/HOSTED_VERIFICATION.md and docs/PHASE_03_TRACEABILITY.md. For authorized hosted catalog reads use the locked CLI with db query --remote=<verified-ref> --read-only --file tests/database/catalog.sql. Avoid multiline arguments through Windows command shims. Never redirect the local runner to hosted services. Historical approvals do not authorize reruns.

## 18. Deployment Rules

Use Netlify for frontend hosting and Supabase for backend services.

Deploy early, immediately after the initial authentication functionality is ready.

- Connect Netlify to the GitHub repository.
- Configure automatic deployment from main.
- Configure required environment variables.
- Configure the Supabase Authentication Site URL.
- Disable email confirmation for the demonstration project.
- Ensure HTTPS is available.
- Verify protected route behavior.
- Keep the Supabase project active during evaluation.

Create `public/_redirects` containing:

`/* /index.html 200`

Verify that refreshing application routes does not produce a 404 error.

Do not report deployment as successful until the deployed application has been verified.

## 19. Sample Data

Provide at least 10 demonstration use cases across at least 3 departments.

Prefer realistic examples from:

- Production.
- Quality.
- Logistics.
- Finance.
- Human Resources.

Include different AI tools and use case statuses.

Use fictional users and non-sensitive data.

Clearly identify demonstration data as sample data.

## 20. Definition of Done

A feature is complete only when:

- The specification has been approved.
- The implementation plan has been approved.
- All mandatory functional requirements are implemented.
- All applicable security requirements are satisfied.
- All acceptance criteria are verified.
- Required tests pass.
- The application builds successfully, where applicable.
- No unrelated functionality is broken.
- Documentation is updated.
- Changes are reviewed and approved.
- The feature is merged through a pull request.
- Deployment is verified, where applicable.

Distinguish between locally implemented, ready for review, merged, and deployed.

## 21. Scope Control

Do not implement optional stretch goals until all mandatory assignment requirements have been completed and verified.

Optional stretch goals include:

- Automatic AI categorization.
- Screenshot attachments.

Additional improvements require explicit user approval.

Do not introduce unnecessary services, dependencies, paid APIs, features, or architectural complexity.

## 22. General Operating Rules

- Work within the project directory.
- Protect existing files and user changes.
- Request authorization for actions requiring external account access.
- Request authorization before irreversible or destructive actions.
- Prefer reproducible and documented solutions.
- Do not invent test results, deployment results, or completed work.
- Explain blockers and provide recommended next actions.
- Respect all specification, planning, implementation, and approval checkpoints.

The project owner has final authority over scope, technical decisions, implementation approval, merging, and deployment.

## 23. Claude Code Compatibility and Codex Equivalents

The official assignment in `docs/PROJECT_SPEC.md` retains Claude Code-specific terminology for assignment compatibility. This project uses Codex and must interpret those references as follows:

- Claude Code means OpenAI Codex for development-agent requirements.
- `CLAUDE.md` means `AGENTS.md` for Codex project instructions.
- `.claude/skills/<skill-name>/SKILL.md` means `.agents/skills/<skill-name>/SKILL.md` for discoverable Codex skills.
- Assignment-compatible documentation may also be maintained under `.claude/skills/` without claiming that Claude Code was used.
- Asking Claude Code to explain RLS options means asking Codex to compare Row Level Security policies, triggers, database functions, and permission controls before implementation.
- Claude Code workspace instructions are represented by `AGENTS.md` and applicable project-specific instructions.

These substitutions do not weaken or modify any mandatory assignment requirement. They only replace the development tool name and instruction paths required for the approved Codex implementation.
