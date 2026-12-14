# Phase 03 verification report

## Local TC-03 investigation, 2026-12-14

**Evidence.** The retained job output reached TC-03 after the Auth settings request, GraphQL check, rate configuration and catalog assertions. The npm child output and the failing assertion were discarded. Exit 1 identifies a failed stage only. The first failing registration index, HTTP status, database error and account counts cannot be recovered from this log.

**Confirmed defect.** In the pinned @supabase/auth-js 2.120.0, handleError in src/lib/fetch.ts converts HTTP 500 to AuthRetryableFetchError before extracting the Auth code. Its constructor in src/lib/errors.ts sets code to undefined. A single synthetic response through the installed SDK reproduced status 500 with the original message and no SDK code. The prior negative test would fail on the first such expected rejection (attempt 3) even if the server sent unexpected_failure. The log cannot establish whether attempt 3 was reached.

**Correction.** Inspect a clone of the same failed HTTP response, retain only approved codes, require both HTTP and SDK status 500, exact unexpected_failure, consistent SDK code if provided, the database rejection message and neither user nor session. Retain all 11 attempts, inventory checks, real sessions, promotion, negative tests and two isolated builds. No extra HTTP request, database change or retry. The operator now checks the exact trigger binding, definer owner, public schema usage, required profile insert grants and absence of role insert rights before signup.

**Other evidence and uncertainty.**

- The settings assertions required email registration and automatic confirmation, disabled anonymous sign-in and a working local gateway. A settings response does not prove signup readiness. The fictional addresses use example.com. No per-address rejection or HTTP 429 was recorded. Rate configuration alone cannot establish that a limit was hit.
- The runner accepts local loopback ports and the matching unlinked project, restricts fetch origins, rejects redirects and requires a publishable key or anon JWT. The old log cannot prove the child validated the key or reached the API. Distinct local projects and ports remain unchanged.
- The migration binds an after-insert Auth trigger to a fixed-search-path function owned by tracker_signup. It ignores role metadata, requires string fields and a UUID, trims names and relies on the nonblank check and department foreign key. Employee default and row policy remain mandatory. TC-01 verified the initial five department pairs and aggregate catalog checks. Neither a trigger defect nor an effective privilege failure was established.
- Reconciliation requires ordered attempts 0–10, three recorded Auth UUIDs matched by email, three employee profiles and no extras. A setup error stops before promotion. A missing inventory, a record mismatch or a child process failure was indistinguishable in the old output.

**Diagnostics.** TC-03 emits fixed assertion and operation labels, attempt and fixture role, expected and observed outcome, bounded counts, HTTP status, allowlisted Auth and SQLSTATE codes, category and child exit code when available. Unknown values remain null. The parent rebuilds the record from permitted fields and discards raw output. Cleanup is pending until separate stack events report removal or uncertainty. A removed stack does not establish fixture reconciliation.

**Local checks.** `npm.cmd ls @supabase/auth-js` confirmed the pinned SDK. `node --test tests/database/diagnostics.test.ts` passed 8/8 including a real failing subprocess with invalid configuration, synthetic SDK responses, rejection invariants, count mismatches and redaction. `npm.cmd test` passed 5/5. No skipped tests. `npm.cmd run typecheck`, `npm.cmd run lint`, `npm.cmd run build`, `build/phase03-lint/actionlint.exe .github/workflows/database-verification.yml`, Git Bash `bash -n tests/database/ci.sh`, `node --check tests/database/ci.ts` and `git diff --check` passed. Checked both TOML variants, trigger guards and redirect. A credential-pattern scan flagged none of 45 candidate files or four build files.

No workflow, migration, real Auth signup, database authorization check, promotion or stack cleanup ran during this investigation. The next approved run must verify both clean builds. Step 6 remains blocked.

## First controlled CI run, 2026-12-14 (Europe/Skopje)

[Job 151282781849](https://github.com/goranppmk/ai-use-case-tracker/actions/runs/49177652100/job/151282781849) ran once on bb9b5405820798fe5e4faa0d3be1bc323e3b6352 for 80 seconds. The SHA check, Node setup, first stack startup, Auth/gateway checks and automated TC-01 assertions completed. The helper reported TC-03 setup and reconciliation failure, exit 1. Its error handler suppresses subprocess output and assertion details. The failing signup or inventory assertion cannot be identified from this evidence. No TC-02 duplicate check, administrative promotion, verify stage, build B or cross-build comparison completed.

The cleanup step reported incomplete fixture reconciliation and successfully stopped the isolated stack. Repository variable count after deletion was zero. Remote main remained c262180dbd4b32e7e833eb63943596641a848660. No retry or hosted operation. Actual metered usage was not independently retrieved. Recommend safe stage identifiers and assertion categories before requesting a new run.

## Final preflight, 2026-12-14

Repeated the local typecheck, lint, test and build scripts and the static checks listed below. All five application tests passed. No credential patterns found in 43 candidate files and four build files. Remote main matched the local baseline. Zero registered workflows, repository variables and webhooks before push. The owner confirmed $12 of included compute available and authorized one 45-minute standard Linux job ($0.27 maximum compute against the allowance). No database result is implied by this preflight.

## Approved CI preparation, 2026-12-13

Local only. `npm.cmd ls --depth=0`, `npm.cmd run typecheck`, `npm.cmd run lint`, `npm.cmd test` (5 passed, 0 failed, 0 skipped) and `npm.cmd run build` passed. Verified dist/_redirects. Static checks used `build/phase03-lint/actionlint.exe .github/workflows/database-verification.yml` (1.7.12, release SHA-256 checked), Git Bash `bash -n tests/database/ci.sh`, `node --check tests/database/ci.ts` and `git diff --check`. Python tomllib confirmed the two derived configurations and disjoint ports. Local assertions checked trigger guards, deadlines and empty example values. A pattern scan of 43 candidate files and four build files found no matching credential values or private filenames. A pattern scan cannot rule out all possible secrets.

No workflow, Docker stack, SQL, API security test, promotion, cleanup or hosted operation executed. No evidence of available Actions quota or enforced billing limits yet. Both database builds remain pending. Earlier environment results below are historical.

## Post-restart verification on 2026-12-13

Blocked before local build A. No installation or system configuration change. Both local rows below remain unexecuted. Step 6 remains outside authorization.

- Get-ItemProperty and Get-CimInstance confirmed Windows 10 Pro 20H2 19042.804, boot at 19:50:18, 31.84 GiB RAM with 23.32 GiB free. Get-PSDrive reported 628.73 GiB free on C. netstat -ano showed no TCP listeners in 54320–54339 or 54420–54439. Neither range appeared in netsh interface ipv4 show excludedportrange protocol=tcp. Recheck before use.
- Get-WindowsOptionalFeature showed both WSL and VirtualMachinePlatform enabled. HypervisorPresent was true and Get-WinEvent returned Hyper-V hypervisor event 1 confirming startup. Processor firmware and SLAT flags now read false, unlike preboot results. Event 157 warned about VM mitigation for CVE-2018-3646. No guest or mitigation test was performed.
- Get-Service showed LxssManager running and vmcompute stopped. wsl --status was unsupported, wsl -l -v listed no distributions, Test-Path found no inbox lxss/tools/kernel and Get-AppxPackage found no packaged WSL for this user. The [WSL 2 build minimum](https://learn.microsoft.com/en-us/windows/wsl/install-manual) is met. Guest operation remains unproven.
- Get-Command and Get-Service found no Docker or Podman. The first CLI version check hit sandbox telemetry write restrictions. With DO_NOT_TRACK=1 outside the sandbox, node_modules/.bin/supabase.cmd --version returned 3.6.0.
- [Windows 20H2 Pro support ended in 2022](https://learn.microsoft.com/en-us/lifecycle/products/windows-10-home-and-pro). [Docker Desktop](https://docs.docker.com/desktop/setup/install/windows-install/) lists Windows 10 build 19045, [Podman Desktop](https://podman-desktop.io/docs/installation/windows-install) requires at least 19043 and [Rancher Desktop](https://docs.rancherdesktop.io/getting-started/installation/) lists updated Windows 11 or Server 2025. No supported secure host configuration identified here. Prefer an approved, patched local Ubuntu 24.04 LTS x86-64 host with [Docker Engine](https://docs.docker.com/engine/install/ubuntu/), local socket, image access and verified network isolation. Alternatively use supported updated Windows 11 with WSL 2 and Podman Desktop, reserving 6 GB for its machine. Verify Docker API compatibility before running the guide.
- Static migration inventory only. Get-FileHash SHA-256 4A4E4F3A37FBB7F3F79D4C6B72C09D4B94CF32BF45500CFD1A265E4FE9EDA8BF. Three RLS enable statements, policies, grants, signup, author lookup and update triggers are present. No effective permissions, constraints, persisted state or rebuild equivalence verified.
- Repeated node -v, npm.cmd -v, npm.cmd ls, npm.cmd test (5 passed, 0 failed, 0 skipped), npm.cmd run lint, npm.cmd run typecheck, npm.cmd run build and node build/verify03.mjs successfully. Node 26.15.0, npm 11.21.3, Chrome dev and preview passed. Existing dependencies used.
- Node TypeScript API getParsedCommandLineOfConfigFile confirmed strict mode in both projects. Only the database project enables skipLibCheck, which can hide declaration inconsistencies. The root still checks all five app sources, App.test.tsx and vite.config.ts. A createProgram compiler host appended an invalid string assignment to a number in memory only for tests/database/security.ts. getSemanticDiagnostics reported TS2322 there as expected. No test file was changed.

## Historical environment before restart

Windows 10 Pro x64 20H2 build 19042.804, i5-14600KF, firmware virtualization and SLAT present, about 31.8 GiB visible RAM, 18.1 GiB free, 628 GiB free on C. No TCP listeners detected in 54320–54339 or 54420–54439 at inspection. Recheck before starting. No Docker or Podman found. Get-CimInstance, Get-NetTCPConnection, Get-PSDrive and Get-WindowsOptionalFeature were used for inventory.

After owner approval ran Enable-WindowsOptionalFeature -Online -FeatureName Microsoft-Windows-Subsystem-Linux -All -NoRestart and the same command for VirtualMachinePlatform. Both report Enabled and RestartNeeded True. No restart, OS upgrade, BIOS change or runtime installation. HypervisorPresent remains false. WSL executable and kernel were unavailable at inspection. Follow [Microsoft's manual steps](https://learn.microsoft.com/en-us/windows/wsl/install-manual) after reboot. Runtime compatibility remains unverified.

## Execution

| Check | Actual result |
|---|---|
| git status -sb, git rev-parse HEAD main origin/main, git log -1 --oneline, git show -s --format='%T %P' HEAD | Correct feature branch, only approved documents initially untracked. PR #1 merge and tree verified. |
| node -v, npm.cmd -v, npm.cmd ls --depth=0, npm.cmd test, npm.cmd run build before edits | 26.15.0, 11.21.3, dependencies present, five passed and build succeeded. |
| npm.cmd install --save-dev --save-exact supabase@3.6.0 @supabase/supabase-js@2.120.0 --no-audit, npm.cmd ci --prefer-offline --no-audit, npm.cmd ls | Passed. No vulnerability audit claimed. |
| npm.cmd exec -- supabase --version and npm.cmd exec -- supabase status | 3.6.0. Initial obsolete inbucket setting replaced by local_smtp. Config loaded, status exited 1 at Docker container inspection. |
| Node assert comparison of SQL UUID/name literals and registration JSON | All five pairs matched. No database read. |
| npm.cmd run test:db -- setup and npm.cmd run test:db -- verify | Each exited 1 with no test configuration, as intended. Zero database probes. |
| npm.cmd test, npm.cmd run lint, npm.cmd run typecheck, npm.cmd run build after changes | Five original tests passed, zero failed or skipped. Lint, type checks and build passed. No formatter script. Initial TS7053 in runner corrected. TS2430 in Supabase WebAuthn vs TypeScript 6 DOM declarations requires skipLibCheck in the separate database test project only. Application checking unchanged. |
| node build/verify03.mjs | Temporary ignored Phase 03 harness using existing Playwright Core and Chrome. Vite dev 5411 and preview 4411 passed home, footer focus and URL, nested refresh, home return, Back and Forward with no page, console, HTTP or external request errors. dist/_redirects matched the sole expected rule. |
| git check-ignore, git ls-files, git diff --check, content pattern scan | Environment files, run logs and CLI state ignored. Only blank .env.example tracked. See scope below. |

## Build evidence

| Target | Migration | Catalog | Sessions and denials | Cleanup |
|---|---|---|---|---|
| tracker-local-a | Not run | Not run | 0 | No fixtures created |
| tracker-local-b | Not run | Not run | 0 | No fixtures created |
| Hosted | Unauthorized | Not run | 0 | No project created |

No images, migrations, Auth records, role promotions or database changes. No equivalence claim. No security outcome can be inferred from a configuration guard. Final working-copy migration SHA-256 at inspection was 4A4E4F3A37FBB7F3F79D4C6B72C09D4B94CF32BF45500CFD1A265E4FE9EDA8BF. Compare actual copies with consistent line endings.

## Traceability

| Requirements | Evidence and remaining work |
|---|---|
| FR-01 | Hosted deferred. Local service settings unverified at runtime. |
| FR-02 through FR-04, FR-06 through FR-09, FR-12 | Migration and reference choices drafted. Static parity only. Verify real schema, constraints, seed, timestamps and rebuild. |
| FR-05, FR-10, FR-11 | Signup, policies and author RPC drafted. No Auth or CRUD evidence. |
| FR-13 | Closure and guides recorded. Actual database evidence pending. |
| SEC-01 through SEC-07 | Controls drafted. Effective grants, signup rollback, mixed writes, alternate routes and all real permission checks pending. |
| SEC-08 | Local exclusion and content checks only. Runtime evidence pending. |
| AC-01 through AC-07 | Open pending database execution and applicable hosted checks. |
| AC-08 | Partial. Frontend checks and closure recorded. Database guide rehearsal pending. |
| TC-01 through TC-10 | No database executions. Only offline choices checked. Catalog, duplicate key and inventory checks require operator participation. |
| TC-11 | Local frontend regression passed. Pattern scan covers Git candidates, dist and available project logs for common key, JWT and password URL forms. No matches. This cannot exclude all secrets. |
| TC-12 | Merge evidence checked. Rehearsal, two-run comparison and separate hosted evidence pending. |

See the [plan](../_plans/database-foundation-and-security.md#requirement-traceability) for exact scenario mapping and [security guide](SECURITY.md) for remaining operator steps.
