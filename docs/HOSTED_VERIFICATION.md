# Hosted verification

## Phase 11 owner walkthrough

17 December 2026, production site linked to PR #8. The owner supplied the [eleven results](ACCEPTANCE_CHECKLIST.md#phase-11-final-evaluation), successful public demo login, employee isolation, manager personal CRUD and working mobile and desktop layouts. The owner confirmed Free capacity for both services. No fresh quota figures or provider screenshots were supplied. The second browser session reported the browser access host unavailable. The agent stopped before live tests and created no fixtures.

The owner measured **11 → 12.25 → 11 hours/week** across baseline, review and cleanup. The owner confirmed deletion of temporary cases and the temporary employee account, preservation of four permanent demo accounts and twelve samples. No pending cleanup reported. Exact IDs, session revocation, absence of orphan profiles and field-by-field unchanged state were not independently rechecked. No deletion or reseeding should be repeated.

Prior evidence remains scoped to its original target and date. The Phase 10 statement about no cleanup refers to the permanent samples. The Phase 11 owner report covers only temporary fixtures.

## Phase 10 permanent samples

17 December 2026, 17:47–17:53 Europe/Skopje. The owner authorized provisioning on ljeazwtczjdmlegroeha and confirmed Free capacity (database 0.027/0.5 GB, active users 15/50,000, egress 0.005/5 GB, storage 0/1 GB), no exceeded quota and no billed overages. No billing changes. Additional cost $0. Despite an incident notice, required calls succeeded.

A loopback production build used the pinned public configuration. Preflight confirmed Auth signup and automatic confirmation, five matching departments and zero users, profiles, cases and sessions. Four isolated browser signups returned 200. Authenticated profiles and administrative records agreed on identity and initial employee role. A guarded administrative update via the Supabase CLI promoted only the verified Alex Vale ID. Fresh login verified manager access. Employee credentials are protected locally by Windows DPAPI. Keep the private ledger and encrypted store out of version control and archives.

My use cases returned twelve 201 responses. Each read-back matched the approved fields, owner, Idea status and empty comment. Manager Review returned ten 200 responses, leaving P04 and L03 untouched. Verified authors, employee views and feedback, department and status filters and the [inventory](SAMPLE_DATA.md). A subsequent login and read-only inventory comparison confirmed four users, four profiles and twelve cases with zero pending actions. No cleanup or additional provisioning is required.

The rendered dashboard showed 11 hours, distributed as Production 4, Quality 3.75, Logistics 3.25, Finance 0 and HR 0. Idea 2, Testing 2, In use 6, Rejected 2. Tool counts and active hours were ChatGPT 4/3.5, Copilot 3/3.75, Claude 2/3, Gemini 2/0.75 and Other 1/0. These are initial values. Public reviewers can change them.

This verifies the hosted backend through the local application. Phase 11 will cover the deployed frontend after separate release approval.

## Phase 09 focused dashboard verification

The owner approved independent review with zero material defects and authorized two fictional accounts, six cases, role and status changes, authenticated reads and fixture cleanup on 17 December 2026 until 08:00 Europe/Skopje. The owner confirmed available Free capacity, enforced zero additional cost and isolation. Target was Supabase Free project `ljeazwtczjdmlegroeha`. No billing, dependency or schema changes.

Before setup, verified branch `feature/management-dashboard`, base `e6aa0cdee080dc0fa6979332585100aec95de781`, archive SHA-256 `6E486401AD8946C3660AD845E581E4DD5EB224A9503C121BCC6634FAC67594A2`, all 14 reviewed project files, migration blob `af1558c11a45cfaf112c48e59846c83ffe8f21b4` and hosted migration entry 20261213000100. The development server was offline. A local production build of the reviewed source ran on loopback port 4519 with the existing pinned public key and HTTPS target. No application configuration checks were changed.

All times below are Europe/Skopje (UTC+1) on 17 December. A and M identify separate Chrome contexts and their corresponding public SDK sessions. The CLI was used for configuration verification, inventory, role administration and account cleanup. All case operations used real authenticated sessions.

| Time | Operation and result |
|---|---|
| 05:55:33 and 05:56:17 | Preflight and immediate pre-registration counts matched. Zero users, profiles, cases and sessions. All five department IDs and names matched the seed list. |
| 05:56:19–23 | Two UI signups returned 200. Verified both identities and employee profiles. Promoted only M, one profile affected, then verified the manager role. |
| 05:56:25 | M opened Management Dashboard from My account. Empty message visible. Total, all four status counts, all departments and all five tool rows were zero. |
| 05:56:25–27 | A inserted six TC-02 cases (201, all Idea). M changed five statuses with conditional requests (200, one row each). Independent reads as A and M agreed on all six records. Reloaded dashboard matched every expected group. |
| 05:56:27 | A had no dashboard link. Direct navigation displayed Access denied with no dashboard figures or dashboard data requests. |
| 05:56:28–29 | M changed the seven-hour Quality Gemini case from Testing to In use (200, one row). Both sessions confirmed all six cases. Browser refresh showed the updated figures below. |
| 05:56:31–38 | Reconciled IDs and ownership. A deleted exactly six owned cases (200, one each). M returned to employee. Both sign-outs returned 204. Confirmed zero cases and sessions before removing the two matched Auth users. Final counts and exact department rows matched the baseline. |

| Dashboard measure | TC-02 | After status change |
|---|---|---|
| Weekly hours saved | 3.75 | 10.75 |
| Idea / Testing / In use / Rejected | 1 / 1 / 3 / 1 | 1 / 0 / 4 / 1 |
| Production / Quality weekly hours | 1.75 / 2 | 1.75 / 9 |
| Logistics / Finance / HR weekly hours | 0 / 0 / 0 | 0 / 0 / 0 |
| Gemini, cases / weekly hours | 3 / 0 | 3 / 7 |
| ChatGPT, cases / weekly hours | 2 / 3.25 | 2 / 3.25 |
| Claude, cases / weekly hours | 1 / 0.5 | 1 / 0.5 |
| Copilot and Other, each | 0 / 0 | 0 / 0 |

Tool rows appeared in the listed order before and after the update. Frequency counted all cases. Only In use contributed hours. All seven checks passed. This authorization is spent. No production deployment was tested. The [Phase 07 evidence](#phase-07-live-api-verification) remains applicable for unchanged authorization, pagination and isolation controls.

## Phase 07 live API verification

On 2026-12-16 the owner approved independent code review and authorized the [live procedure](../tests/managerReview/verification.md) through 2026-12-17 01:30 Europe/Skopje. Target P07 was Supabase Free project `ljeazwtczjdmlegroeha` through localhost port 5173, branch `feature/manager-review`, base `2f7086ba173c09c8884557c35a140758fb50fdcd`. The uncommitted candidate matched the reviewed archive manifest before documentation changes. Archive SHA-256 `8040AACE84B2C3D3A480A0A0D8B39F39A5A84B33412DAFE7FE158AA322560F4B`. Verified migration Git blob `af1558c11a45cfaf112c48e59846c83ffe8f21b4`, one hosted history entry for 20261213000100 and approved publishable key fingerprint. Owner confirmed Free capacity. No billing change or added cost.

Times below are UTC on December 16. Skopje was UTC+1. Each probe used this same target and revision. All browser roles used separate Chrome contexts and the public key. Direct SDK reads and negative requests used the corresponding real session. No SQL impersonation, injected transport failures or schema changes.

| UTC | Probe | Observed result |
|---|---|---|
| 22:28:18–26 | Baseline and signup | Exact five department seeds, zero users, profiles, cases and sessions. A, B, M, N signup HTTP 200 each, four independently verified employees. The first CLI promotion stopped for confirmation. Read-only reconciliation found four employees and no promotion. |
| 22:30:44–52 | Recovery and roles | Owner separately authorized renewing only the four temporary passwords. Matched identities by registration window, common fixture prefix, display names and aliases. Auth Admin ran locally with an in-memory credential. Four password logins returned 200 and verified identity and employee role. Administrative promotion affected one profile each for M and N. Self reads confirmed both. |
| 22:30:52–22:31:05 | Personal workspaces | Four UI inserts returned 201 with one row each, Idea and null feedback. Personal counts A/B/M/N were 2/1/1/0. Duplicate names and titles, two case departments, profile mismatch, zero and precise hours included. |
| 22:31:05–12 | TC-01–03 | M GET limit two through empty page, HTTP 200. Author pages 2/1/0, cases 2/2/0, departments 2/2/1/0. Exact distinct authors excluding N, tied display names resolved by ID, full case order and department seeds matched. A author RPC returned 200 empty, anonymous 401. M 1280 and N 360 px matched all names, values, references and combined filters, including zero matches. A denied by manager route. |
| 22:31:12–15 | TC-06 | All four profile queries returned only self. A and B foreign reads, A foreign edit, B foreign delete and M foreign delete returned 200 with zero rows. A protected insert, own status and ownership transfer, B own comment, M foreign content and mixed changes returned 403. N compared all four rows including timestamps after each of 11 probes. No differences. |
| 22:31:15–23 | AC-05 | A opened the older record, changed only its title and kept the same visible input attached. M saved Testing and feedback through Manager Review (200, one row), removing it from the Idea filter. A, M and N reads verified only review fields and update time changed. A saved the original form (200, one row, title-only payload). Independent rereads and refreshed pages showed the title and exact intermediate review. Both timestamps advanced in sequence. ID, author, creation, remaining business fields, 3.123456789123456789 hours and newest-first position were preserved. |
| 22:31:23–22:32:00 | TC-04, TC-07 | N canceled with zero writes. M and N opened the same record before each pair. M won each PATCH (200, one row). N received 200 with zero rows and a conflict each time. Status only at 22:31:24, combined stale status at 22:31:30, SQL null comment at 22:31:36, exact multiline punctuation and Unicode at 22:31:42, literal null text and competing clear at 22:31:48, combined stale comment at 22:31:54. Verified target, changed fields, original predicates including IS NULL versus exact equality and one request per save. A, M and N snapshots confirmed no partial changes. |
| 22:32:00–17 | TC-04, TC-07 | M comment then N status, followed by N status then M clear. All four PATCH requests returned 200 with one row each. Independent reads confirmed both fields survived each pair. All four statuses exercised. A then saved a title while M had review open. Both saves returned 200 with one row and the subsequent review preserved the title. Employee refresh showed the feedback. |
| 22:32:17–23 | TC-08 | After access precheck, the operator demoted M before forwarding the collection GET unchanged. The server returned 200 with M's single owned case. Chrome denied manager access and showed no review rows. Direct own review returned 403. N's snapshot was unchanged. Restoring M returned the exact full list. |
| 22:32:23–38 | Cleanup | Inventory matched all four IDs and owners. A deleted two, B and M one each (200, one row per request). M and N returned to employee. Four global fixture sign-outs returned 204. Verified zero sessions and cases before removing each matched Auth user by ID and email digest. Final independent counts were zero users, profiles, cases and sessions with all five department rows unchanged. |

The authorized run ended at 23:32:38 Skopje time. No fixtures remain. The authorization is spent. The demotion probe covered the first collection request, not every possible timing between pages. See [test boundaries](TEST_REPORT.md#phase-07-hosted-results).

## Phase 06 owner verification

The owner reported these manual results against real Supabase. Codex recorded the report without accessing the project or repeating the checks.

- The owner verified registration and role assignment for two temporary accounts, one employee and one manager, and confirmed isolation of their personal workspaces. Registration still defaults to employee.
- The owner verified creation, editing, refresh, validation, cancellation and confirmed deletion. Zero hours was accepted. A SQL read confirmed the exact stored weekly estimate `3.123456789123456789`. This confirms persistence for the reported value. No separate inspection of every HTTP representation or numeric boundary was reported.
- With the employee edit form open, the owner simulated the manager identity in an authenticated SQL context. The employee saved the edit and the record retained both `Testing` and the manager comment. The review was applied through SQL. A concurrent review from a real Manager API session was not exercised.
- The owner deleted both temporary users and reported these final SQL counts.

| users | profiles | use_cases | departments | sessions |
|---:|---:|---:|---:|---:|
| 0 | 0 | 0 | 5 | 0 |

See [Phase 03 security evidence](PHASE_03_TRACEABILITY.md) for earlier direct API authorization checks and [Phase 06 automated results](TEST_REPORT.md#phase-06-offline-implementation) for simulated request and recovery scenarios.

## Phase 05 — Production evidence, 2026-12-16

The owner reported the following manual outcomes before formal reconciliation. Original test times unavailable. No authentication or role operations repeated.

| ID | Owner-reported PASS |
|---|---|
| 1 | Website accessible |
| 2 | Registration page accessible |
| 3 | Real Supabase registration |
| 4 | Employee assigned automatically |
| 5 | Protected account accessible |
| 6 | Session survives refresh |
| 7 | Employee denied manager access |
| 8 | Logout |
| 9 | Existing account login |
| 10 | Administrative promotion |
| 11 | Manager route allowed after promotion |
| 12 | Manager privilege removal |
| 13 | Manager denied after demotion and refresh |
| 14 | Mobile browser access |
| 15 | Mobile login and logout |

Separate owner confirmation of deletion of the temporary Production employee. No repeat signups or role changes.

### AC-02 and TC-02 — Accepted with timestamp limitation (2026-12-16)

Earlier provider checks of auto-confirm predate the production verification. The owner confirmed OFF. Automation observed the Site URL and the setting label only. The 18:19:25 UTC recheck again exposed no switch state. ChatGPT subsequently verified Confirm email OFF from the owner-supplied Supabase screenshot on 2026-12-16. The owner accepted the missing Netlify publication timezone as a specific [documentation exception](DEPLOYMENT.md). This does not change the historical findings below.

### Newly executed TC-05

After capacity checks, one owner-authorized SQL Editor execution against ljeazwtczjdmlegroeha used the exact [approved read-only transaction](../_plans/initial-netlify-deployment.md#database-changes) including CURRENT_TIMESTAMP and ROLLBACK. Database timestamp 2026-12-16 17:03:31.912081+00 (UTC).

| users | profiles | use_cases | departments | sessions | non_revoked |
|---:|---:|---:|---:|---:|---:|
| 0 | 0 | 0 | 5 | 0 | 0 |

All six counts matched. No rows changed. This snapshot does not establish prior role transitions. See [production routing](TEST_REPORT.md) and [provider evidence](DEPLOYMENT.md). Earlier material below is historical.

## Phase 04 Step 6 | Accepted real hosted evidence, 2026-12-15

The owner accepted the controlled verification. The [protocol](../tests/auth/hosted.md) records scope. Its authorization has been consumed. No rerun is implied. The application used the public publishable key and real Supabase sessions in isolated Chrome contexts against ljeazwtczjdmlegroeha. Administrative reads and cleanup used separate CLI operations. The browser harness checked the destination, public key, user token role and permitted endpoints. No administrator credential was used for ordinary requests. This was a local application preview connected to hosted Supabase, before Netlify deployment.

| Group | Observed outcome |
|---|---|
| TC-03 | PASS. A in Production and B in Quality each registered through the UI (200), immediately reached the account page and had exactly one matching employee profile. After each attempt independent reads compared IDs, email digests, names, departments, roles, creation times and counts. Duplicate 422 and invalid metadata 500 left the two accounts and profiles unchanged with no orphans. |
| TC-05 | PASS. Incorrect password and unknown email both returned 400 with identical safe feedback. A and B password logins returned 200. Four of six password attempts and all four registration submissions used. |
| TC-06 | PASS. Signed-out redirect, direct navigation, Back/Forward, reload and sibling-tab logout worked. A second independent session survived local logout. B's original session also survived logout of the fresh manager session. |
| TC-08 | PASS. Both employees reached /account and were denied /manager. Owner promoted only B in Dashboard. Independent profile reads verified the change. B's restored session and fresh login admitted both routes. A remained restricted. Owner demoted B manually. Its restored session lost manager access on recheck without another login and retained /account. |
| TC-12 | PASS. The two remaining sessions signed out. Only the inventoried accounts were removed. No residual users, profiles, sessions, active refresh tokens or cases. All five department UUID/name pairs remained unchanged. Encrypted temporary inventory, operator scripts for live work and hosted preview artifacts were removed. |

Five applicable groups passed, zero failed, blocked or unrun. Seven other groups were local or simulated. The prior Phase 03 results are distinct.

### Resolved operational issues

1. A separate public Auth request submitted blank name metadata. HTTP 500 wording differed from the harness expectation. Testing stopped. Auth and PostgreSQL events confirmed the profile name constraint. Independent persistent reads confirmed rejection without additional records. No replay. The Step 7 frontend HTTP 500 test is local.
2. The first guarded cleanup command lacked CLI confirmation. A separate read confirmed both employees still existed and no sessions remained. After explicit CLI confirmation, a guarded operation matched exactly two UUID and email digest pairs and returned both expected IDs. A fresh read confirmed cleanup. No reset or broad deletion.

### Step 7 read-only verification

CLI 3.6.0 with explicit target ljeazwtczjdmlegroeha, public settings GET, config diff against isolated comparison files, db query --read-only, tests/database/catalog.sql and 19 RPC predicates. The public fingerprint matched. Email signup and auto-confirm are enabled, anonymous sign-ins disabled, only public exposed. Password policy combines Dashboard evidence and CLI confirmation as documented in [security](SECURITY.md).

- Only 20261213000100_foundation.sql. Canonical LF SHA-256 847B3668178A196C0E04544883A6640DEF0502CD762C57BB11FF8884791294FE. All 60 stored statements matched in sequence after separator whitespace normalization.
- All three application tables have RLS enabled. Ten policy definitions, four authenticated table grants and 30 column grants matched Phase 03. Self-only profile SELECT, no client profile writes, case ownership and manager limits intact. All 19 RPC predicates passed.
- Users, profiles, sessions, unrevoked refresh tokens and use cases each zero. Production, Quality, Logistics, Finance and HR matched [all original UUIDs](registration-departments.json).
- Owner Dashboard evidence for the billing cycle beginning December 15 showed Free with no overage billing, 3 of 50,000 MAU, 0.027 of 0.5 GB database and 0.001 of 5 GB egress at preflight. These are earlier usage figures, not a fresh billing reading. Incremental cost $0. No Step 7 hosted writes.

## Historical Phase 04 preflight, 2026-12-15

Read-only CLI 3.6.0 projects list, projects api-keys without secret reveal, config diff against isolated comparison settings and public Auth settings GET confirmed the healthy ai-use-case-tracker project ljeazwtczjdmlegroeha. Both public fingerprints match src/auth/config.ts. Email signup and auto-confirm enabled, anonymous sign-in disabled, only public exposed. Remote minimum password length 6, no additional character rule reported. No hosted login, signup or writes. The subsequent approval and results are recorded above.

# Phase 03 Step 6 hosted verification

**Completed and accepted.** The procedure below records Step 6. No promotion, cleanup or migration remains. Step 7 used read-only inspection. See [final state](TEST_REPORT.md) and [scope exceptions](PHASE_03_TRACEABILITY.md). Repeating setup or tests requires new authorization.

## Authorization and target

The owner accepted Step 5 and authorized one dedicated Free project, configuration, read-only inspection and a migration preview. The owner later approved the single verified foundation migration. Version 20261213000100 is now applied. Do not replay it. The owner subsequently approved hosted testing and cleanup limited to the identified fixtures. Only the owner may promote the candidate through Dashboard. Each later stage requires its applicable approval. Never redirect the local CI runner to hosted infrastructure.

1. Authenticate interactively. Confirm organization, owner permissions and remaining Free capacity across all organizations where the account is an owner or administrator. Require a zero-cost creation screen without a card, paid compute or extras. Reuse the dedicated target if already present. Never pause another project to free a slot.
2. Prefer ai-use-case-tracker in Central EU (Frankfurt, eu-central-1) if offered. Record the actual region and exact reference from Dashboard and cross-check against the CLI project inventory. Use an independently generated database password kept in the owner's password manager. Do not use credentials in shell arguments or reports.
3. Verify PostgreSQL 17, no pre-existing application data, schemas, migrations or Auth users, and no unrelated activity. Distinguish managed system objects from application objects. Stop on a major-version mismatch or unexpected application object. Enable email/password and registration, turn off email confirmation and anonymous sign-ins for this fictional demo. Limit Data API exposure to public, exclude tracker_private and check GraphQL separately. Defer Netlify redirects. Do not supply credentials to Vite during this phase.

## Pre-migration evidence

The sole candidate is `20261213000100_foundation.sql` from `b206c1622897a64bf3925687187f0aad9d8fd18b`. Require SHA-256 `847B3668178A196C0E04544883A6640DEF0502CD762C57BB11FF8884791294FE`. Use a separate clean directory with the verified migration and configuration. Resolve the repository's pinned CLI 3.6.0 explicitly. Substitute only a verified project reference, never a connection string.

```text
supabase db query --remote=<verified-ref> --read-only --file <reviewed-select-only-file>
supabase migration list --remote=<verified-ref>
supabase db push --remote=<verified-ref> --dry-run --skip-vault
```

Require the printed production target to match independently on both commands. Expect no remote versions and exactly the candidate above pending. Stop on any discrepancy. A preview does not execute SQL or prove its permissions. Inspect the actual connection context using read-only queries under the intended migration role. Do not assume a Dashboard session has the same role as the CLI. Confirm the session identity, any role switching and effective privileges before approval.

```sql
select current_user, session_user, current_setting('server_version'),
       rolsuper, rolcreaterole,
       has_database_privilege(current_user,current_database(),'CREATE') as schema_create,
       has_schema_privilege(current_user,'public','CREATE') as public_create,
       has_schema_privilege(current_user,'auth','USAGE') as auth_usage,
       has_schema_privilege(current_user,'auth','USAGE WITH GRANT OPTION') as auth_delegate,
       has_function_privilege(current_user,'auth.uid()','EXECUTE') as uid_execute,
       has_table_privilege(current_user,'auth.users','TRIGGER') as signup_trigger,
       has_column_privilege(current_user,'auth.users','id','REFERENCES') as profile_fk
from pg_roles where rolname=current_user;

select to_regnamespace('tracker_private'), to_regclass('supabase_migrations.schema_migrations'),
       (select count(*) from auth.users) as auth_count,
       exists(select from pg_roles where rolname in ('tracker_lookup','tracker_signup')) as role_collision;
select relname, relkind from pg_class where relnamespace='public'::regnamespace;
select proname from pg_proc where pronamespace='public'::regnamespace;
```

Expect postgres without superuser, with the required creation, trigger, reference and identity privileges. Delegating auth USAGE is unnecessary. Review unexpected grants, role collisions and managed defaults. The migration creates a private no-argument postgres definer returning only auth.uid() with an empty search path. Only tracker_lookup receives EXECUTE besides the owner. The manager predicate remains in the restricted lookup. Verify effective grants again after a separately authorized migration.

## Actual preview evidence on 2026-12-15

The owner created the Free Nano project. CLI confirmed the only project in AI Use-Case Tracker is ai-use-case-tracker (ljeazwtczjdmlegroeha), production, eu-central-1, ACTIVE_HEALTHY. CLI organization data did not include billing tier. The CLI operator used an isolated directory, with a separate comparison-only configuration for read-only checks. Never push comparison settings or the local CI config.

- PostgreSQL 17.12. Zero Auth users, public relations and public routines. No tracker_private namespace, application role collisions or remote migration entries. The read-only CLI session ran as supabase_read_only_user. The catalog showed postgres is not superuser, has CREATEROLE, database CREATE, public CREATE, auth USAGE without grant option, uid execution, auth.users TRIGGER and id REFERENCES. A separate standard-session SELECT was stopped by CLI consent before execution. The preview does not prove the live migration session role. Keep the existing migration guard.
- SHA-256 matched the candidate above in the checkout and preview directory. The explicit production dry run returned only 20261213000100_foundation.sql. Remote history stayed empty. No password entry was needed.
- Auth settings returned email=true, disable_signup=false, anonymous_users=false and mailer_autoconfirm=true. Auth rate limits from config diff were 30 sign-in/signup, 150 token refresh and 30 verification requests per five minutes. The CLI marks email_sent unmanaged. Recheck Dashboard email limits and usage before fixture approval. No signups attempted.
- Data API enabled. The REST gateway reports public and graphql_public. It rejected tracker_private and auth with HTTP 406 PGRST106. HTTP 404 PGRST205 on public.departments is expected before migration. GraphQL GET returned 404 PGRST202. pg_graphql is absent. The exposed graphql_public schema has no relations and one invoker graphql function with an extension-disabled message. Restrict exposed schemas to public and repeat the gateway check before applying the public-only CI protocol. No schema exposure changed here.
- New public tables created by postgres have no default client CRUD grants, but anon, authenticated and service_role still receive MAINTAIN, REFERENCES, TRIGGER and TRUNCATE by default. The tested transaction explicitly revokes all grants on all three application tables before granting the approved rights. Verify effective grants after application, particularly TRUNCATE. No automatic RLS event trigger matching the RLS name pattern was found. The migration enables RLS explicitly.
- CLI issues reported no security, performance or health findings. This is not a direct review of Dashboard banners. No credentials or privileged keys were printed. No live migration or fixture activity was approved at preview time.

## Current hosted baseline after migration

The owner restricted exposed schemas to public. Both preflight and post-migration GET checks confirmed public only. The approved migration is present in remote history. See [hosted results](TEST_REPORT.md). Preserve all five department rows. Baseline counts are zero for Auth users, sessions, profiles and cases. The owner subsequently authorized hosted security tests and exact fixture cleanup. This authorization has been used.

## Hosted registration checkpoint

Preflight confirmed history and all 60 migration statements, catalog and role privileges, five seed pairs, zero users, sessions, profiles or cases and public-only exposure. Owner confirmed Free. CLI Auth service logs showed no signup/token activity or rate-limit indicators in the previous ten minutes. Eleven attempts fit the 30 per five-minute signup limit with auto-confirmation and unique addresses. No email delivery required.

The separate ignored build/hosted-check/hosted.ts harness uses a fixed project HTTPS origin, the public publishable key and per-account generated passwords. Preserve the local private inventory and Windows user-encrypted input until cleanup. Never print the inputs. Do not rerun setup. The setup stream has 74 unique passes, no failures or blocked results. Administrative reconciliation found exactly three matching Auth users and profiles, all employee, no orphaned records, sessions or cases. Eight invalid registrations rejected. The owner confirmed manual promotion. Read-only reconciliation matched all three UUIDs, addresses, department IDs and names, with only index 2 promoted. The verification stream then passed 4,121 checks. See [the final Step 6 report](TEST_REPORT.md). All six sessions were signed out and all test data and encrypted input were removed. Do not rerun this protocol without fresh approval.

## Executed verification protocol

Read the target Auth rate limits and current usage before scheduling any registration. Check IP and project buckets, signup cooldowns, token requests, email delivery and provider limits. Do not infer remaining capacity from defaults. Stop on insufficient headroom or HTTP 429 without retries. Never repeat completed signup attempts.

Use the full [approved test matrix](../_plans/database-foundation-and-security.md) and [security guide](SECURITY.md). Use separate ordinary authenticated API sessions for actions and observations. Keep generated IDs and unique fixture identifiers in a private inventory. Never log tokens, credentials, raw responses or user metadata.

| Tests | Hosted evidence after approval |
| --- | --- |
| TC-01 | Compare migration history, public objects, private functions, grants, policies, trigger owners, search paths, exposed endpoints and the five department pairs against both CI copies. |
| TC-02 | Exercise required fields, constraints and numeric boundaries through the API. Retain local-only duplicate-key rollback evidence separately. |
| TC-03 | With rate headroom, register fictional employees A and B with matching names and department and a distinct manager candidate. Verify all start as employees, including forged role metadata. Verify invalid signup attempts leave no orphans. |
| TC-04 | Verify metadata and profile spoofing fail. Pause for manual Dashboard promotion of only the inventoried candidate UUID. Compare profiles before and after and refresh sessions. |
| TC-05–07 | Check anonymous and invalid sessions, departments, profiles, own CRUD, ordering, comments and cross-employee isolation in both directions including filters, joins and counts. |
| TC-08 | Verify protected insert and update fields, ownership, mixed writes, upsert and batch denials, inaccessible private schema and identity RPC. |
| TC-09 | Test distinct author UUIDs, restricted names, unrelated profiles, author removal after last case, employee empty results, manager filters and reviews, and denied foreign content edits and deletes. |
| TC-10 | Check immutable creation fields and advancing timestamps after edits and reviews. |
| TC-11 | Verify Git exclusions and sanitized evidence, local regression, lint, types, build and route checks without hosted secrets. |
| TC-12 | Compare applicable outcomes with [run 49605699566](https://github.com/goranppmk/ai-use-case-tracker/actions/runs/49605699566). Separate runner-only checks and platform differences. Never substitute CI results for hosted observations. |

For each negative operation establish a readable baseline, validate the specific denial or filtered result, then independently reread every affected field, count and timestamp. Reconcile unique IDs and results against the CI manifest, including 165 denial snapshots per CI copy. Stop on unexpected mutation. Under explicit cleanup authority remove only inventoried cases as owners, demote the candidate, sign out and remove only matched fictional users administratively. Verify no fixture profiles, sessions or cases remain and department seeds are unchanged. Preserve the hosted project.
