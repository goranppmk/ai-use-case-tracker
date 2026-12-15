# Spec for Authentication

Branch: feature/authentication

## Summary

Phase 04 gives employees an English sign-up, login and logout experience in AI Use-Case Tracker. Returning users regain access only when their session and own profile can be verified. Employees and managers can reach a protected signed-in view. Manager-only access requires a verified manager role. This phase establishes access to the application while keeping the public introduction and recovery page usable.

## Functional Requirements

- FR-01: Use the Supabase JavaScript client with the approved project's HTTPS URL in `VITE_SUPABASE_URL` and its public publishable or anon key in `VITE_SUPABASE_ANON_KEY`. Missing, blank, malformed, misdirected or rejected configuration must leave authentication unavailable with a clear English explanation. Do not send credentials to an unverified destination. Public pages, offline tests and the production build must remain usable without credentials.
- FR-02: From the public home page, offer clear access to login and registration. Each form links to the other and offers a way home. Verified users can reach their protected view and log out. Keep the AI Implementers Academy branding, AI Use-Case Tracker identity, shared landmarks, unknown-path recovery and [repository footer](https://github.com/goranppmk/ai-use-case-tracker) across views and error states.
- FR-03: Require full name, email address, department and password at registration. Reject names empty after trimming, malformed or empty email, missing or invalid department and passwords that fail the configured project policy. Explain requirements before submission. Preserve password characters exactly. Never offer a role selector.
- FR-04: Before login, offer the exact name and UUID pairs in [registration-departments.json](../docs/registration-departments.json). The current choices are Production, Quality, Logistics, Finance and HR. Require a deliberate selection. A stale choice must not be substituted. Offer refreshed choices and reselection when identifiable. If unavailable, explain how to retry safely.
- FR-05: Register through Supabase Auth with email and password. The only application metadata is the trimmed `full_name` and selected `department_id` UUID string. The existing database trigger creates exactly one matching employee profile. With confirmation disabled, proceed directly to the protected view once the session and employee profile are verified. Never require an email confirmation step under the approved settings.
- FR-06: Distinguish rejected registration, an uncertain outcome and confirmed registration without a usable session. Avoid false success, automatic resubmission and unsupported claims about account existence. Offer correction, login or a deliberate retry as appropriate. A duplicate email must never overwrite an account, create another profile or authenticate the requester.
- FR-07: Require email and password at login. A successful login grants access only after profile verification. Invalid credentials produce a single helpful message that does not distinguish an unknown address from a wrong password. Allow correction and another attempt.
- FR-08: Show progress for authentication, restoration, profile checks and logout. Prevent duplicate requests from repeated clicks or Enter while an action is pending. On failure, end the pending state, explain the next safe action and preserve non-sensitive input where appropriate. Handle offline, timeout, API rejection and rate limits without automatic submission retries.
- FR-09: On first load, direct entry and reload, distinguish pending verification, signed out, verified access and unavailable verification. Restore a valid session and recheck its profile before displaying protected content. Avoid transient login redirects while restoration is pending. Honor session renewal, expiry, sign-out and account changes, including changes observed from another tab.
- FR-10: For each authenticated identity, retrieve its own protected `profiles` row. Require exactly one matching `id` and a role of `employee` or `manager`. Missing, mismatched, unreadable or unexpected results block all protected views. Provide an explanation, a way to check again and a way to sign out. Never create a replacement profile or assume a default role.
- FR-11: Redirect signed-out visitors to login for every protected destination. Allow both verified roles into the shared signed-in view, with a clear indication of their verified role. On a manager-only destination, admit only a verified manager. Give employees a clear denial and a safe way back. These access boundaries must be testable without delivering future business screens. Apply the same rules on direct entry, refresh and history navigation.
- FR-12: On logout, immediately hide protected information and drop prior role access. On success return to login and keep the session signed out across reload and Back. If logout cannot be confirmed, keep protected content hidden, explain the uncertainty and offer retry. An expired session that cannot be renewed requires login again. A temporary verification outage must not be presented as a confirmed logout.
- FR-13: Use responsive English forms with visible labels, appropriate input purposes, masked passwords, keyboard access, visible focus and readable contrast. Associate validation feedback with fields and announce progress and errors to assistive technology. Keep navigation, forms and footer usable on narrow screens and at enlarged text sizes.

## Out of Scope

- Employee use-case CRUD, manager review, dashboards, sample cases and Phase 05.
- Permanent demo manager creation and publication of its login credentials. Both remain required before assignment submission. Never substitute personal or temporary test credentials.
- Password recovery, other providers, role administration in the app, new migrations, changes to RLS or hosted settings, Netlify deployment and deployment-specific redirects.
- Technical planning, implementation, dependency changes, test execution and hosted operations during specification review.

## Dependencies

- [Official assignment](../docs/PROJECT_SPEC.md), [application foundation](application-foundation.md) and current React, TypeScript, Vite and Tailwind public application with SPA fallback. The existing application has no authenticated UI.
- [Database contract](database-foundation-and-security.md), [security rules](../docs/SECURITY.md) and [Phase 03 evidence](../docs/PHASE_03_TRACEABILITY.md). The dedicated Free project uses email/password signup with email confirmation and anonymous sign-ins disabled. Only the public schema is exposed. The client library currently supports database tests as a development dependency. Browser runtime availability is a future planning consideration.
- **Required task for the future approved implementation plan:** reconcile [PROJECT_STATUS.md](../docs/PROJECT_STATUS.md) with the accepted Phase 03 closure through [PR #2](https://github.com/goranppmk/ai-use-case-tracker/pull/2), merge `db6911c15a294d74ace0f82feb4f8ce31380b568`, synchronized main, passing post-merge regression, 8,630 CI and 4,288 applicable hosted passes, seven deferred performance warnings and zero additional cost. Preserve historical evidence and distinguish the new phase's progress. No direct edit to main.
- Live verification depends on separately authorized access, confirmed Free capacity, Auth rate-limit headroom, fictional identities and controlled cleanup. Additional project cost must remain $0.

## Security Requirements

- SEC-01: Keep real environment files ignored and both entries in `.env.example` blank. Only the public project URL and public publishable or anon key may configure the frontend. Privileged keys, database credentials and administrative tokens must never enter frontend configuration, source, assets or Git. Reject unsafe configuration without echoing values.
- SEC-02: Keep passwords and session secrets out of URLs, logs, error details, reports, screenshots, source and test artifacts. Never retain passwords for session restoration. Do not expose raw provider responses or database diagnostics to users.
- SEC-03: Supabase Auth establishes identity. Only the matching protected profile establishes application role. Ignore role claims in registration data, user-editable metadata, browser state or navigation parameters. Manager promotion remains manual in Supabase Dashboard.
- SEC-04: Withhold protected content and actions until authorization is verified. Invalidate prior privileges on identity change, logout or failed verification. Late responses for an earlier identity must never restore access. A newly verified demotion must remove manager access. Navigation must never send credentials or users to an untrusted return destination.
- SEC-05: Preserve database enforcement, including RLS, column permissions, registration and write guards, restricted author lookup and private schema isolation. No anonymous department or profile reads, client profile writes, privilege escalation or administrative credentials for ordinary user tests. UI restrictions supplement database enforcement.

## Possible Edge Cases

- EC-01: A department becomes invalid after selection, or the available choices cannot be loaded.
- EC-02: A duplicate email, delayed registration response or lost connection leaves account creation uncertain.
- EC-03: Signup returns a user without a session, or authentication succeeds while profile access fails.
- EC-04: A reload occurs during renewal, an expired session cannot be renewed, or another tab signs out.
- EC-05: A late manager profile response arrives after switching to an employee account or signing out.
- EC-06: A protected deep link is opened before restoration, or Back revisits a protected page after logout.
- EC-07: A request is rate-limited, the service is offline during logout, or a public key is rejected.
- EC-08: A user holds Enter, submits twice or navigates away while an operation is pending.

## Acceptance Criteria

- [ ] AC-01: Valid public configuration supports Auth. Missing or invalid settings produce a safe unavailable state, no misdirected credentials and no broken public page or build (FR-01, SEC-01, TC-01, TC-12).
- [ ] AC-02: All five offline choices match the contract without anonymous table reads. One valid signup yields one matching employee profile, the submitted name and department, and verified access without email confirmation (FR-03 through FR-05, SEC-03, SEC-05, TC-02, TC-03).
- [ ] AC-03: Invalid input is explained and invalid submissions are blocked. Stale, rejected, duplicate and uncertain registrations neither confer unauthorized access nor cause duplicate submissions. Rejected signups leave no orphan records (FR-03 through FR-06, TC-02 through TC-04).
- [ ] AC-04: Valid credentials open the verified signed-in view. Incorrect credentials reveal no account details. Repeated submission during one pending operation issues one request (FR-07, FR-08, TC-05, TC-10).
- [ ] AC-05: Valid sessions survive reload without a protected-content flash or incorrect redirect. Unrenewable sessions and confirmed sign-outs return to login. Back and delayed responses cannot restore prior access (FR-09, FR-12, SEC-04, TC-06, TC-07).
- [ ] AC-06: Signed-out visitors reach login, employees retain shared access only and managers retain both access levels. Metadata changes cannot confer manager access. The same rules hold on direct entry and refresh (FR-10, FR-11, SEC-03 through SEC-05, TC-08).
- [ ] AC-07: No protected view appears for a missing, mismatched, invalid or unreadable profile. Switching identities never exposes the prior user's role or data (FR-09 through FR-11, SEC-04, TC-07, TC-09).
- [ ] AC-08: Network failures, throttling and failed logout end progress with an accurate message and safe recovery action. No false success or automatic resubmission occurs (FR-06, FR-08, FR-12, TC-04, TC-10).
- [ ] AC-09: Keyboard and mobile users can complete both forms and reach the footer. Labels, focus, feedback, branding, public home, unknown paths and SPA refresh pass browser review (FR-02, FR-13, TC-11, TC-12).
- [ ] AC-10: Credential checks find no exposed secrets, the environment template stays empty and the Phase 03 database contract remains unchanged. Results distinguish simulated, browser and hosted evidence (SEC-01 through SEC-05, TC-03, TC-08, TC-12).

## Open Questions

None. Demo credentials and deployment remain later assignment obligations. Phase 04 requires explicit specification approval before technical planning.

## Testing Guidelines

Future implementation tests belong under `./tests`. Record actual results by scenario and evidence type. Mocked tests demonstrate UI decisions only. Real hosted assertions require separate permission and actual Supabase sessions with a public key. Keep administrative observations, promotion and cleanup separate. Never damage hosted data to simulate failures.

- TC-01: **Mocked and local.** Cover missing, empty, malformed, wrong-project and rejected settings with synthetic inputs. Verify a safe message, no credential submission to an unapproved host and continued public navigation.
- TC-02: **Mocked.** Compare all five labels and UUIDs with the JSON. Check absent selection, whitespace-only name, invalid email, password policy violations and stale choices. Confirm no anonymous table query, role field or silent replacement.
- TC-03: **Hosted.** With approved fictional data, register through the app and verify immediate access, exactly one matching employee profile and no role choice. Independently reconcile rejected invalid registration and duplicate email against account and profile counts. Check that the original profile remains unchanged.
- TC-04: **Mocked.** Simulate a duplicate response, an unclear Auth rejection, lost signup response and confirmed signup without a session. Verify accurate guidance, no automatic retry and no unverified access.
- TC-05: **Mocked and hosted.** Exercise valid login, incorrect password and unknown email within approved limits. Compare generic failure messages and verify subsequent successful login.
- TC-06: **Browser and hosted.** Reload a protected page with a valid session, then log out. Verify login redirect, reload, Back and direct protected entry after logout. Check that another tab observing logout loses access.
- TC-07: **Mocked.** Delay restoration, renew successfully, reject renewal, switch accounts and resolve stale requests out of order. Assert no premature redirect, stale role or protected content during uncertainty.
- TC-08: **Mocked and hosted.** Compare anonymous, employee and manager outcomes for shared and manager-only access, including direct entry and reload. Use a separately approved manually promoted fictional manager for real role verification. Check forged metadata in simulations and confirm the protected profile governs access. Keep future business views outside this test.
- TC-09: **Mocked.** Return no profile, conflicting identities, unknown role, denied read and a newly demoted role. Verify blocked access as applicable, recovery and logout without profile creation or editing.
- TC-10: **Mocked.** Exercise offline, timeout, rate limit and API errors during signup, login, profile checks and logout. Repeat clicks and Enter while pending. Verify one submission, accessible progress, safe retry and no misleading confirmation.
- TC-11: **Browser and manual.** Inspect registration and login at 320 CSS pixels and desktop width, with keyboard navigation and enlarged text. Check accessible names, focus, field errors, progress announcements, masked passwords, English copy and the GitHub footer.
- TC-12: **Local regression and evidence review.** Check existing application and database diagnostics, types, lint, production build, development and preview navigation, unknown-path recovery, direct refresh and SPA fallback. Inspect Git exclusions, template, changed files, generated assets and sanitized evidence for secrets. Verify unchanged migrations and security controls. Reconcile and clean only authorized hosted fixtures and sessions, preserving original departments.
