# Database security and local verification

## PR #3 local corrections | 2026-12-15

Failed session reads and tag failures discard access while preserving the last correlation hash. Logout records that hash before attempting another read. Without a target it records the non-secret sentinel `unknown`, never a token. No later session can match that sentinel. Reload and other same-origin tabs must honor the block while storage works. A changed or unidentified active session requires owner assistance. Resolve the original session independently, then reload. Only verified local absence enables deliberate Return to login. That action does not prove remote revocation. A known matching session permits deliberate retry with the existing SDK and outgoing token checks.

The SDK error drops response headers. Read Retry-After on password login and signup 429 responses before SDK conversion. Share a non-secret deadline across forms through origin storage and recheck before submission. The advisory timer depends on the device clock and readable headers. Without storage only the in-memory timer survives. Missing, inaccessible or invalid values give no estimated delay. Server rate limiting remains authoritative.

The foundation is deployed and verified. For local mutation tests follow the isolation procedure below. Use only dedicated disposable local environments. Phase 04 connects only when the public pair passes the build and browser gates.

## Phase 04 authentication boundary

Use only VITE_SUPABASE_URL (exactly https://ljeazwtczjdmlegroeha.supabase.co) and VITE_SUPABASE_ANON_KEY (approved public key). Both template values remain blank. SDK callback events schedule work outside the callback. The current role comes from a server-verified identity and one matching protected profile.

The owner-provided Email settings screen showed a minimum of six characters, no additional character class selected, leaked-password prevention off (Pro feature) and current-password-on-update off. CLI separately confirmed six and reported null for character requirements. Dashboard evidence resolves that ambiguity. Email signup is enabled with automatic confirmation. Registration preserves password characters and applies the six-character minimum. Login does not impose the signup minimum. Password updates and other providers are outside scope.

The exact approved HTTPS origin and SHA-256 fingerprints of the public publishable and legacy anon keys are pinned in src/auth/config.ts. Key rotation needs review. Do not put privileged values in Vite. The client rejects redirects, uses SDK persistence and renewal and never derives role from submitted metadata. Protected pages require getUser and exactly one matching self profile. Recheck on navigation, visibility return, renewal and observed identity changes. Between checks labels may lag a role edit. Database permissions remain authoritative.

Local-scope logout leaves independent sessions alone. A non-secret hash of the session identifier guards pending logout across reloads. Verify local absence and successful revocation response separately. Existing access tokens may last until expiry. If the SDK discarded the local session before a network failure, fresh login requires explicit user action and does not prove remote revocation. A mismatched session stays blocked for owner reconciliation. Web Locks coordinate cooperating tabs when supported. A document reload releases a stalled UI mutation after the deadline. Reconcile uncertain signup before another attempt.

Browser storage must work. Blocking, manually clearing or compromising storage can prevent durable recovery. The application hides protected views on storage failure and cannot guarantee a persistent marker when writes are unavailable. Never rely on browser state to enforce database security.

## Access model

| Resource | Employee | Manager |
|---|---|---|
| Departments | Read | Read |
| Profiles | Read self | Read self |
| case_authors() | Empty | Author UUID and name for case authors only |
| Own cases | Create, read, change business fields, delete | Same plus review |
| Other cases | No access | Read and review only |

Anonymous clients have no access to these objects. Registration uses [offline choices](registration-departments.json). Keep IDs and names synchronized with migrations. On stale selection refresh choices and ask for a new choice. Never silently substitute. An Auth insert triggers validated employee creation. Only the name and department are consumed. Later metadata has no effect on rights.

Row policies restrict visibility and require a current profile. Column grants prevent supplying IDs, timestamps, ownership or initial reviews. UPDATE OF checks the target list even for unchanged values. Any forbidden field rejects the statement. The final trigger maintains server time. The two custom roles cannot log in and have distinct signup and lookup permissions. The invoker RPC accepts no identity argument. Keep tracker_private outside exposed schemas. Check effective privileges and memberships as well as direct grants. Review [function security](https://supabase.com/docs/guides/database/functions) and [trigger semantics](https://www.postgresql.org/docs/current/sql-createtrigger.html).

## Local protocol

1. Use two new directories containing only repository candidates including untracked Phase 03 files. Never copy environments, .git, installed packages, CLI state or inventories. Check the container context is local, ports are free, volumes absent and firewall or runtime isolation prevents external access. Stop if any condition is uncertain. Compare migration SHA-256 using Get-FileHash. Use tracker-local-a and ports 54320 through 54323 in A. In B change project_id to tracker-local-b and the four ports to 54420 through 54423 respectively. Run sequentially to avoid collisions with CLI defaults.
2. Run npm ci then npm exec -- supabase start once per copy with both output streams suppressed. Use Studio on loopback only. Confirm PostgreSQL 17, public API schema only, email signup on, confirmations and anonymous sign-ins off, no extra seed, actual rate limits and exactly one application migration. Run tests/database/catalog.sql in Studio and compare the ordered results with the approved model and both builds. Require zero Auth users, profiles and cases. Check all five JSON pairs, owners, role membership, fixed paths, triggers, views, routines and effective grants. Check gateway routes independently including GraphQL. Stop on any unreviewed exposure.
3. In a private test process inject DB_TEST_URL (http://127.0.0.1:54321 or http://127.0.0.1:54421), the matching local public DB_TEST_KEY, DB_TEST_RUN (12 random bytes as lowercase hex) and DB_TEST_SECRET (32 random bytes as lowercase hex). Generate fresh randomness per copy, retain privately through cleanup and never print values. Use no VITE variables or admin keys. The runner derives distinct temporary passwords and records attempted indices and IDs in ignored .supabase/run-<run>.log. Do not run with tracing. Preserve inventory privately on interruption.
4. Run npm run test:db -- setup. In Studio reconcile indices against fixture-<run>-<index>@example.com. Require exactly users 0, 1 and 2, matching employee profiles, no other accounts and no orphans. Confirm each rejected signup against administrative evidence. A generic Auth error alone proves nothing. On uncertain signup or rate limit stop, honor Retry-After and reconcile before another clean run. Execute tests/database/duplicates.sql in one local rollback-only session. Verify zero cases again.
5. Match account 2 by both Auth UUID and inventory. In Studio change only that profile's role from employee to manager. Compare all profiles before and after. Never use metadata to promote. Run npm run test:db -- verify with the same private environment. This uses fresh sessions and independent readers. Inspect sanitized statuses and counts. A mismatch or transport failure blocks verification. Compare both runs by scenario and outcome, excluding generated identifiers, object IDs and times. Keep evidence separate.
6. The runner deletes only its created cases through owners and signs out on success. Reconcile any remaining case IDs through their owners. Demote only the verified temporary manager, invalidate remaining test sessions and delete only the three confirmed run Auth IDs in Studio. Verify profile cascade, zero leftovers and unchanged reference rows. Stop each identified stack with npm exec -- supabase stop after checking the project ID. Remove only verified disposable volumes and private inventories after reconciliation. Never reset a remote database.

## Phase 03 CI preparation

Follow the [approved push protocol](../_plans/database-foundation-and-security.md) before any remote change. The approval SHA is a non-secret repository variable, never a substitute for owner approval or evidence of sufficient free quota. Confirm the owner account, permissions, reviewed revision and all downstream triggers. A matching push is the execution request. Do not test the gate with a push.

The approved runner variant uses two sequential Git archives, separate Docker project IDs and private per-copy inputs. Only the operator helper uses local container SQL. It reconciles signup attempts against Auth and profiles, checks duplicates in a rollback transaction, matches user 2 by UUID and email, promotes only that employee and compares every profile. The existing API suite uses ordinary sessions. CI stops at the first rate limit. No application service credential is required.

After successful owner cleanup the helper reverses promotion, removes only matched test fixtures and checks for leftovers. Stop only the isolated stack with --no-backup. On interruption, attempt stack teardown within the reserved window and report incomplete reconciliation as a failure. Private inventories expire with the disposable runner. Never claim cleanup after a hard timeout without evidence. Review sanitized outcomes, quota consumption and any outstanding catalog or exposure checks before closing Step 5.

## Hosted boundary

Step 6 setup and preview were authorized under the [hosted protocol](HOSTED_VERIFICATION.md). The owner subsequently authorized only migration 20261213000100, now applied and verified. The owner subsequently authorized controlled hosted testing and cleanup of only the verified fixtures. Dashboard promotion was performed by the owner. Hosted verification and cleanup are complete. The local runner rejects hosted URLs. A later approved hosted run requires separate target validation and fresh identities. Confirm a dedicated empty Free project, region, operator permissions, project reference, migration history, dry run, schema exposure and Auth settings before requesting live migration approval. Never place database credentials in commands, frontend assets or reports.

### Private identity boundary (Phase 03)

The corrected migration passed in both disposable copies before hosted application. See the [investigation](PHASE_03_CLOSURE.md). Never replace a migration already applied to a persistent database. Follow [Supabase option 1](https://supabase.com/kb/troubleshooting/permission-errors-when-granting-custom-roles-access-to-the-auth-schema-9e32e7). The migration checks the creating role is postgres with schema usage and uid execution. It needs no grant option on auth. Only the zero-argument current_user_id function runs as postgres for this lookup. It returns auth.uid() with an empty search path. Only tracker_lookup receives execution besides the owner. No private schema is served. Absent identity yields NULL, which cannot match the manager predicate. Invalid UUID input fails closed.

The lookup still runs as tracker_lookup and checks profiles.role and existing use_cases under its original column grants and RLS. Direct auth usage is now a forbidden privilege. The replacement assertion verifies isolation alongside helper ACLs, real employee and manager calls and denial of direct API access. Separate rollback-only SQL tests check missing, malformed and known subject behavior. They do not replace the real API tests.
