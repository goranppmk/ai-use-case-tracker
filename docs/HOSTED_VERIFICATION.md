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
