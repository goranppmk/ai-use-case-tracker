# Spec for Database Foundation and Security

**Step 7 review, 2026-12-15.** Checkmarks record technical verification within Phase 03. See the [evidence matrix](../docs/PHASE_03_TRACEABILITY.md) and [closure gates](../docs/PHASE_03_CLOSURE.md). The approved scope is unchanged. Earlier execution instructions are historical. Frontend workflows and formal closure remain pending.

Branch: feature/database-foundation-and-security

## Summary

Phase 03 establishes the Supabase database for AI Use-Case Tracker. The database must enforce who can read or change each record and field, even when a caller bypasses the application. A clean Supabase environment must reproduce the same data model, reference data and access rules from the repository.

## Functional Requirements

- FR-01: Create a dedicated free-tier Supabase project for fictional data. Configure PostgreSQL, email/password Auth and database API access for this assignment. Disable email confirmation for the demonstration project as required. Document environment-specific settings separately from database migrations.
- FR-02: Preserve the three application tables and exact column names, types and relationships below. Primary keys are unique and required. Require valid references, nonblank required text and all listed values except the optional manager comment. Any additional column requires justification in the approved plan.
- FR-03: `departments` has `id` (uuid, primary key) and `name` (text). Supply distinct initial department choices suitable for at least three departments, for example Production, Quality and Logistics. The same choices must be available after a rebuild.
- FR-04: `profiles` has `id` (uuid, primary key referencing `auth.users.id`), `full_name` (text), `department_id` (uuid referencing `departments.id`), `role` (text, exactly `employee` or `manager`, default `employee`) and `created_at` (timestamptz, current time by default).
- FR-05: Each successful registration automatically creates exactly one matching employee profile with the submitted full name and validated department. Invalid required details must not leave a usable account without a valid profile. Manager assignment is a separate administrative action in the Supabase dashboard.
- FR-06: A prospective user must be able to select a valid initial department before authentication without direct anonymous table access. Only non-sensitive choices needed for registration may be presented. Validate the submitted selection against current departments. Document the source of choices and how stale selections are handled.
- FR-07: `use_cases` has `id` (uuid, primary key), `user_id` (uuid referencing `profiles.id`, the author), `title` and `problem` (text), `ai_tool` (text), `department_id` (uuid referencing `departments.id`), `hours_saved_per_week` (numeric), `status` (text, default `Idea`), `manager_comment` (optional text), `created_at` and `updated_at` (timestamptz).
- FR-08: Accept only `ChatGPT`, `Claude`, `Copilot`, `Gemini` or `Other` for the tool and `Idea`, `Testing`, `In use` or `Rejected` for status. Hours must be finite and non-negative, including zero and fractions. Preserve multiline problem descriptions.
- FR-09: Set creation times automatically and preserve them. Initialize the use-case update time on creation and refresh it on every change, including manager reviews. Clients cannot falsify these timestamps.
- FR-10: Employees and managers can create, list newest first, read, edit and delete their own cases. Editable business fields are title, problem, AI tool, department and weekly hours. Authors can read status and manager comments.
- FR-11: Managers can retrieve all cases with author names, filter by status and department separately or together, change status and add or edit review comments. Apply the ownership and review limits below.
- FR-12: Version all application schema, constraints, automatic behavior, security rules and initial departments in SQL migrations under `supabase/migrations/`. Rebuilding must require no undocumented database edits. Auth identities, administrative promotions and credentials are separate from reference data.
- FR-13: Document setup, migrations, security rules, administrative assignment, verification commands, actual outcomes and remaining limitations. Update `docs/PROJECT_STATUS.md` during implementation to record Phase 02 closure through [PR #1](https://github.com/goranppmk/ai-use-case-tracker/pull/1), merge `c262180dbd4b32e7e833eb63943596641a848660`, synchronized main and successful post-merge checks, alongside Phase 03 progress.

## Out of Scope

- Authentication pages, employee and manager interfaces, dashboard and other frontend changes.
- Permanent evaluation manager, business sample cases, real personal or company data.
- Netlify setup or deployment, optional stretch goals and paid services.

## Dependencies

- Verified Phase 02 baseline, `AGENTS.md`, `docs/PROJECT_SPEC.md` and the existing environment variable names.
- Authorized access to a free Supabase project and an isolated environment suitable for reproducibility tests. Project creation, live migrations and destructive operations require applicable explicit authorization.
- Before choosing protected-column controls, the implementation plan must compare Row Level Security (RLS), triggers, database functions and database permissions, including their limits and trade-offs. Respect the assignment requirement for a trigger or database function to protect review fields. Explain the sign-up choice mechanism and any public exposure before implementation.

## Security Requirements

- SEC-01: Enable RLS on all three tables. Deny unauthenticated reads and writes, including direct department queries. Do not grant anonymous access implicitly for sign-up. Any proposed public database exception requires explicit owner approval.
- SEC-02: Authenticated users may read departments but cannot create, edit or delete them. Employees may read their own profile only. Managers may additionally obtain author names and identifiers needed for review without unrestricted access to unrelated profile details.
- SEC-03: Registration metadata and later user-controlled metadata cannot confer privileges. Neither role may create substitute profiles, alter roles, replace identities or delete profiles through the application API. Only authorized administration can promote a user.
- SEC-04: Employees may access only their own cases, including through filters, counts and related records. Neither role may create for another author or change a case's identity or ownership.
- SEC-05: Every new case, including a manager's own, starts as `Idea` with no comment. Reject unauthorized insert values. Employees cannot change status or manager comments, clear existing feedback or bypass restrictions through combined writes.
- SEC-06: Managers retain owner rights on their own cases and review rights on all cases. On another author's case only `status` and `manager_comment` are writable by a manager. Disallow other edits and deletion. A mixed forbidden update must leave the record unchanged.
- SEC-07: Enforce these rules at database level across all exposed access paths. A missing or invalid identity or profile must never confer manager access. Do not depend on UI checks or user-supplied role claims.
- SEC-08: Keep real environment files, passwords, tokens and privileged keys out of Git, frontend assets, logs and reports. Preserve empty `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` entries in `.env.example`. Only the public project URL and publishable or anon key may be used for frontend configuration. Never expose the service-role key.

## Possible Edge Cases

- EC-01: A registration supplies a forged manager role, blank name, missing department or a choice removed since selection.
- EC-02: Two authors share a name or department. Access must still follow authenticated identity.
- EC-03: An employee edits a reviewed case or submits a legitimate change together with a protected field. A manager attempts to edit another author's content while reviewing it.
- EC-04: An empty dataset, a guessed identifier or a filtered response with zero affected rows can obscure whether access was denied.
- EC-05: Nulls, whitespace, invalid references, negative or non-finite hours, incorrect capitalization and forged timestamps reach the API.
- EC-06: A fresh environment has no users or test cases. Rebuilding must still restore reference data and security before test users are created.

## Acceptance Criteria

- [x] AC-01: The dedicated project is free-tier and configured as documented. Two clean migration applications in isolated environments or separate clean runs yield equivalent application schemas, initial choices and security behavior (TC-01, TC-12).
- [x] AC-02: All three tables match FR-02 through FR-09. Valid values persist, invalid data cannot persist and timestamps follow the specified lifecycle (TC-02, TC-06, TC-10).
- [x] AC-03: Valid sign-up produces exactly one employee profile. Invalid details cannot create an incomplete usable account. Only administrative promotion grants manager rights (TC-03, TC-04).
- [x] AC-04: RLS is enabled on all tables. Department selection works before login without anonymous table reads. Anonymous access, unauthorized profile access and department changes fail (TC-01, TC-03, TC-05).
- [x] AC-05: Two employees independently complete their own case lifecycle and cannot discover or modify each other's data, transfer ownership or alter protected fields (TC-06 through TC-08).
- [x] AC-06: Managers can review all cases with correct authors and filters, retain own-case capabilities and cannot modify other authors' business fields or delete their records (TC-08 through TC-10).
- [x] AC-07: Real API checks demonstrate positive and negative outcomes with no unauthorized persisted changes. Evidence is reproducible, redacted and covers the rebuilt database (TC-03 through TC-12).
- [x] AC-08: Setup and security documentation, Phase 02 closure and Phase 03 status are accurate. No secrets are exposed and the existing frontend checks still pass without credentials (TC-11, TC-12).

## Open Questions

None. The approved plan addressed protected columns and the registration choice mechanism.

## Testing Guidelines

Create automated tests under `./tests` during implementation. Use fictional employees A and B, a separately registered fictional user promoted administratively to manager, and an unauthenticated client. Use real Supabase Auth sessions and direct database API requests with the public client key. Never substitute mocks or privileged access for a user session.

For each denial, establish that the target exists with a permitted read, check returned data or affected rows and independently verify persisted state with an authorized session. An empty response alone is insufficient. Record expected and actual results, commands, dates and gaps without credentials.

- TC-01: Verify project tier and Auth settings, inspect all columns, keys, references, defaults, constraints and RLS state, and compare initial department choices with the documented set.
- TC-02: Exercise valid and invalid references, duplicate primary keys, missing or blank required text, multiline problems, all tool values, invalid spellings and hours of zero, a fraction, negative, null and non-finite values.
- TC-03: Obtain sign-up choices without a session. Register with valid details and forged role metadata. Verify employee identity, profile count and creation time. Repeat with missing, malformed and stale details and check for incomplete accounts.
- TC-04: Attempt self-promotion through metadata and direct profile writes, duplicate profile insertion, another user's role change and profile deletion. Confirm denial for both roles. Verify dashboard promotion and actual manager access in a fresh session.
- TC-05: Attempt anonymous reads, inserts, updates and deletes on each table. Check invalid sessions. Verify authenticated department reads and denied writes, own-profile access, employee isolation and manager author-name limits.
- TC-06: As each employee, create multiple cases, read newest first, edit each permitted field, read manager feedback and delete an owned case. Confirm defaults, correct authorship and preservation of feedback.
- TC-07: As A, target B's known case by ID, list, count, filter and related reads. Attempt edits, deletion, insertion as B and ownership transfer. Repeat across shared departments and verify B's records are unchanged.
- TC-08: For both roles attempt inserts with non-Idea status or supplied feedback. As an employee attempt status changes, comment edits and clearing, mixed writes and insert-or-update requests. Verify no protected changes or unintended records.
- TC-09: As manager, check all authors, empty and combined filters, every valid status, invalid status rejection and comment creation and editing. Verify owner visibility. Test own-case CRUD and denied foreign content edits, mixed updates, ownership changes and deletion.
- TC-10: Compare timestamps after creation, a later author edit and a later review. Attempt to supply or overwrite timestamps and identifiers. Verify server-controlled times and stable record identities.
- TC-11: Inspect Git exclusions, tracked content, generated assets, logs and reports for secrets. Repeat existing automated tests, lint, type checking and production build without Supabase credentials.
- TC-12: Repeat migrations from a clean baseline, compare schema and reference data, recreate fictional identities and rerun authorization checks. Verify the setup guide, security documentation, redacted results and Phase 02 merge record against actual evidence.
