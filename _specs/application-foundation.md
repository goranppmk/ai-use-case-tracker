# Spec for Application Foundation

Branch: feature/application-foundation

## Summary

Phase 02 establishes a runnable frontend for AI Use-Case Tracker. A contributor starting from a clean checkout must be able to install dependencies, open a responsive English interface, run quality checks and produce a production build without a Supabase account or credentials. Future pages should be able to share the same layout, navigation behavior and visual conventions.

## Functional Requirements

- FR-01: Use React, Vite, TypeScript and Tailwind CSS with stable, mutually compatible versions. Keep application source in `src/`, public assets in `public/` and automated tests in `tests/`. Make shared UI, routing and page-specific content easy to locate and distinguish.
- FR-02: Provide an English home view at `/` with the product name, a short explanation of its purpose, a clear heading hierarchy and a footer. Keep content readable on mobile and desktop. Do not imply that future workflows are available.
- FR-03: Support direct entry, refresh and browser navigation. Unknown paths must show an understandable English message and a working way home within the shared layout. Preserve the assignment's `public/_redirects` requirement for future Netlify routing.
- FR-04: Provide reusable layout, typography, spacing, color and interactive link styles. Use semantic page regions, legible contrast, logical keyboard order and visible focus indicators across views.
- FR-05: Include a descriptive GitHub link in the shared footer pointing to https://github.com/goranppmk/ai-use-case-tracker.
- FR-06: Document `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as optional for this phase. Development, tests and production builds must work without a local environment file or either value.
- FR-07: Provide a version-controlled npm dependency manifest and matching lockfile. Document installation with `npm install` and reproducible clean installation with `npm ci`.
- FR-08: Identify a supported Node.js LTS version and record the tested Node.js and npm versions. Verify compatibility with the selected stack and future Netlify builds against current official documentation and local execution. Record sources and verification date.
- FR-09: Provide `npm run dev`, `npm run build`, `npm test`, `npm run lint` and `npm run typecheck`. Automated checks must finish without interactive input and signal failures through nonzero exit codes.
- FR-10: Include initial automated tests for the home view, footer destination and unknown-route recovery.
- FR-11: Update `README.md` with prerequisites, setup, commands, project structure and configuration limits. Update `docs/PROJECT_STATUS.md` with the phase, branch, specification and plan references, actual approvals, checks, known issues and next action. Keep documented commands consistent with `AGENTS.md`.

## Out of Scope

- Supabase project creation, client integration, database schema, migrations and authentication.
- Employee use-case management, manager review, dashboards and sample business data.
- Netlify account or site configuration, deployment and live verification.
- Optional stretch goals and additional business features.

## Dependencies

- Completed Phase 01 repository bootstrap, existing GitHub repository, project instructions and official assignment.
- Node.js LTS, npm and access to the package registry for installation. Compatibility evidence requires official Node.js, relevant tooling and Netlify documentation. No hosted backend or paid service is required.

## Security Requirements

- SEC-01: Keep real environment files out of Git. Retain only empty values for the two public variable names in `.env.example`. Never include private keys, privileged credentials or tokens in source, logs, rendered content or build output.
- SEC-02: Both views are public and must expose no protected data. No Supabase requests may occur, including when optional values are partially configured.
- SEC-03: Treat unknown URLs as untrusted input. Invalid paths must not execute supplied markup or redirect visitors to an external destination.

## Possible Edge Cases

- EC-01: The environment file is absent, both values are blank or only one variable is present.
- EC-02: A visitor opens or refreshes a nested unknown path, then uses Back or Forward after returning home.
- EC-03: A narrow viewport or enlarged text causes headings and footer links to wrap.
- EC-04: A clean checkout lacks previously installed packages, or a selected tool requires a newer Node.js release than the documented runtime.

## Acceptance Criteria

- [ ] AC-01: A clean checkout on the documented LTS runtime passes `npm ci` without changing tracked dependency files. Compatibility evidence covers local tooling and Netlify build support (TC-01).
- [ ] AC-02: Without credentials, the development server serves the styled home view and the production build produces a usable static site. No Supabase traffic or configuration errors occur (TC-02).
- [ ] AC-03: Home and unknown paths share the English layout and correct GitHub footer. Direct entry, refresh, home recovery and browser history work locally. The build includes the required Netlify fallback (TC-03, TC-04).
- [ ] AC-04: At 320 px and 1280 px viewport widths, both views remain readable without clipping or horizontal scrolling. All links are keyboard accessible with visible focus (TC-05).
- [ ] AC-05: Automated tests cover all FR-10 behaviors. Tests, lint, type checking and production build exit successfully without credentials (TC-06).
- [ ] AC-06: Environment exclusions, empty example values and public content satisfy SEC-01 through SEC-03 (TC-02, TC-03, TC-07).
- [ ] AC-07: Repository review confirms the required structure, reusable UI and updated documentation. A contributor can repeat setup and checks using the README alone (TC-08).

## Open Questions

None.

## Testing Guidelines

Create automated tests under `./tests` during implementation. Record actual commands, runtime versions, results and any unverified checks.

- TC-01: Compare documented runtime support with official sources and selected package requirements. Run a clean locked installation and inspect the manifest and lockfile for changes.
- TC-02: Start development and inspect the locally served production build with no environment file. Repeat with blank and partial dummy settings. Check rendering, console errors and network requests.
- TC-03: Automate unknown-path recovery. Manually exercise direct entry, reload, Back and Forward, including a nested path and encoded markup. Confirm safe behavior and verify that the built `_redirects` contains `/* /index.html 200`.
- TC-04: Automate checks for the product heading, explanatory content and exact footer link destination on applicable views. Verify the link opens the existing repository.
- TC-05: Inspect both viewport widths, text enlargement, contrast, landmarks and heading order. Navigate links using Tab, Shift+Tab and Enter.
- TC-06: Run every FR-09 quality check and build on the documented runtime without credentials. Verify that automated tests run once and report results.
- TC-07: Check Git ignore behavior for local environment files, inspect the example file and review tracked files and build output for exposed secrets without printing sensitive values.
- TC-08: Follow README instructions from a fresh checkout. Compare the documented structure, shared styles, commands and status entries with the repository and recorded results.
