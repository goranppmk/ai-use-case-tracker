# Initial Netlify Deployment

## Phase 11 release audit

17 December 2026. Independent observation of the Netlify production dialog showed Live, main, PR #8, commit `965f65035f8fa74899a14576d37299a7aa7d9acc`, deploy `6b2419093b610ee6ad71ef94`. The live site link pointed to https://ai-use-case-tracker-gp.netlify.app. This establishes publication at observation time. The owner later confirmed HTTPS login and successful refresh of all routes. No second provider inspection after cleanup.

The tracked public/_redirects rule is `/* /index.html 200`. Reuse Phase 05 settings evidence below for automatic main publishing, VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY production scope, matching Site URL and owner-confirmed email confirmation off. Phase 10 observed automatic confirmation. Settings were not re-inspected in Phase 11. Current Free capacity was owner-confirmed for Netlify and Supabase. No paid actions, workflows or new publication requested. Availability through grading remains an owner responsibility.

## Phase 06 release

Owner-confirmed closure on 2026-12-16. PR #5 merged at 2f7086ba173c09c8884557c35a140758fb50fdcd. The Netlify production publication displayed 21:36 with unverified timezone. Owner smoke checks passed 5/5. Local main was clean and synchronized (0 ahead, 0 behind).

## Historical Phase 05 evidence

Phase 05 was open at this point. The owner reported two successful manual releases before specification approval, with production variables configured between them, processed redirects and working HTTPS. Published identity requires separate verification.

## Step 2 — Capacity and charge protection

Independent authenticated dashboard observations on 2026-12-16 (Europe/Skopje), recorded at 2026-12-16T17:52:07+01:00. The earlier browser session did not capture exact observation times. The recording timestamp is an upper bound for both observations. No screenshots or billing identifiers retained.

### Netlify

Team > Usage & billing > General > Plan details, Credit balance, Credit usage breakdown, Domains, Billing details and Invoices. Free at $0.00, effective December 16. Period December 16, 2026 through January 15, 2027. All 300 monthly credits granted December 16 remained available, expiring January 16, 2027. Team usage showed zero credits each for production deploys, web requests, bandwidth, compute and AI inference. No project-specific debit visible. Concurrent builds 0/1. Reporting may lag. These totals do not establish historical deployment counts.

The plan explicitly excludes overage charges. No saved card, current domain charges, overdue invoices or paid receipts were shown.

### Supabase

AI Use-Case Tracker organization > Projects > Free plan usage, Usage > All projects and Billing > Plan and Spend cap. Period displayed December 15, 2026 to January 15, 2027. Free with spend cap enabled. The dashboard explicitly excludes extra usage charges and warns of possible restrictions or read-only service at the limit.

| Resource | Used | Included | Remaining at displayed precision |
|---|---:|---:|---:|
| Database | 27 MB | 500 MB | 473 MB |
| Egress | 0.00 GB | 5 GB | ~5 GB |
| Monthly active users | 6 | 50,000 | 49,994 |
| File storage | 0 GB | 1 GB | 1 GB |
| Log ingestion | 0.00 GB | 1 GB | ~1 GB |
| Log query | 0.37 GB | 100 GB | 99.63 GB |

Monthly active users do not establish current account counts. Supabase invoice history was not independently itemized. No paid extras observed.

### Decision

TC-06 capacity gate passed for administrative inspection with no builds, production requests or SQL. Additional cost incurred by these checks was $0. Quotas are shared and pending usage is not guaranteed visible. Reassess before metered work or publication, including documentation-only changes. Stop on uncertainty. SQL and production traffic each required separate authorization, subsequently granted for the checks below.

## Step 3 — Published release and settings

Authenticated Chrome inspection on 2026-12-16, Europe/Skopje. Netlify Deploys identified the currently published main release, independently of list order.

- [Published deploy](https://app.netlify.com/projects/ai-use-case-tracker-gp/deploys/6b21b4a2361c1301ce06dbe8) 6b21b4a2361c1301ce06dbe8 linked to GitHub goranppmk/ai-use-case-tracker at b92c40f664ffbda39205b0c204bfbd8f6ff5bdd1, matching the reviewed merge.
- Published entry displayed December 15, 2026 at 22:44 in browser time. The UI supplied no explicit timezone offset or publication seconds. Build ran 22:44:03–22:44:11. One redirect rule processed without errors. Initializing log confirmed Node v26.15.0 from .nvmrc and npm v11.21.3.
- Earlier completed deploy 6b21b34e3d167bc39e1b9615 displayed December 15 at 22:38. The intervening variable setup is owner-reported. This earlier build is not a verified recovery candidate.
- Deploys and Developer settings showed active builds and automatic publishing from main. Configured command `npm run build`, publish directory `dist`. Production branch only for branch deploys. Deploy Previews enabled for PRs targeting production or branch deploy branches. Reassess triggers before any publication. Command and directory verified in settings, not independently extracted from historical log.
- Environment variables showed VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY each with all scopes and all deploy contexts, including production builds and previews. Values were not collected.
- Supabase ljeazwtczjdmlegroeha > Authentication > URL Configuration showed https://ai-use-case-tracker-gp.netlify.app. Sign In / Providers > User Signups exposed the Confirm email label without its state. Windows capture timed out and the browser host was unavailable. Earlier auto-confirm evidence is historical. On December 16 the owner confirmed Confirm email OFF. This is current owner evidence. The initial independent review recorded an evidence gap on 2026-12-16.

### Earlier administrative recheck on 2026-12-16

These UTC timestamps identify observation times only. Source: authenticated Chrome dashboard accessibility output via Windows. Sanitized transcription for independent review.

- 18:19:25 UTC, Supabase project ljeazwtczjdmlegroeha, Authentication > Sign In / Providers. The provider exposed a switch labelled Confirm email and explanatory text. Neither a checked state nor an on/off value was exposed to automation. Window capture timed out. At that point only the owner had confirmed OFF for Phase 05.
- 18:20:08 UTC, Netlify ai-use-case-tracker-gp > Deploys. Published main linked to 6b21b4a2361c1301ce06dbe8 and b92c40f664ffbda39205b0c204bfbd8f6ff5bdd1.
- 18:20:27 UTC, Netlify > Deploy details for that ID. Published heading and full SHA reconfirmed. Time description: Tue, Dec 15, 2026 at 10:44 PM. No offset or precise publication timestamp was exposed. The separate build end is excluded.

Direct browser host unavailable for DOM attributes. No provider metadata access through an authenticated connector. The recheck alone did not resolve P1. No settings changed. No application, SQL or regression checks repeated.

### P1 resolved on 2026-12-16

AC-02 and TC-02 accepted with the documented publication timestamp limitation. Source: the owner supplied provider-interface screenshots to ChatGPT for independent inspection on 2026-12-16 and relayed the findings below. Codex recorded those findings offline. The original images are excluded from the package.

- Supabase production project AI Use-Case Tracker (ljeazwtczjdmlegroeha), Free, main. Allow new users to sign up ON, Allow manual linking OFF, Allow anonymous sign-ins OFF, Confirm email OFF. This resolves the switch-state evidence gap.
- Netlify ai-use-case-tracker-gp, Published, main, b92c40f. Publication displayed as 2026-12-15 at 22:44. Build ran 22:44:03 to 22:44:11 (8 seconds). Automatic publishing enabled. One redirect rule processed successfully. The full SHA and deploy ID come from the earlier administrative check.
- The owner explicitly accepted the unavailable publication timezone as a non-blocking documentation exception for this release only. The interface supplied minute precision without an offset. No timezone or publication seconds were inferred from the build, browser, Git or workstation. The original criteria remain unchanged.

AC-03 remains accepted within the tested signed-out scope. AC-07 was approved in the second review. Step 8 remains open for publication and final deployment verification.

## Authorized verification on 2026-12-16

The owner supplied an independent ChatGPT GitHub connector comparison of remote main against the full release SHA above (0 ahead, 0 behind, 0 changed files). This session did not repeat that connector call. The owner separately authorized a single SQL read, signed-out routing and fresh capacity reads even with recent evidence.

Between 18:00 and 18:04 Europe/Skopje, prior to the hosted checks, the dashboards again showed Supabase Free, no overage billing, database 27/500 MB, egress 0.00/5 GB, MAU 6/50,000 and log queries 0.37/100 GB. Netlify showed 300/300 remaining, no overage charges and no card. Capacity supported one aggregate row and a maximum of 65 same-origin GETs. No build was requested. No additional cost. Post-check credit consumption was not measured.

[Hosted checks](HOSTED_VERIFICATION.md) and [routing report](TEST_REPORT.md) passed within this scope. No current authorization remains for repeats.

## Supplemental routing authorization

Before the separately approved four-case production run on December 16, 2026 (approximately 18:16 Europe/Skopje), Netlify Free showed 299.9/300 in the detailed balance (rounded summary 300), no overage charges and no saved card. Supabase Free showed no overage billing, 27/500 MB database, 0.00/5 GB egress, 6/50,000 active users and 0.37/100 GB log queries. [Supplemental TC-03](TEST_REPORT.md) used 32 of 40 requests. No Supabase requests or additional charges. Post-run credit balance was not measured. Approval consumed.

## Deploy Preview exposure

Both public Supabase variables use all scopes and all deploy contexts. Treat Deploy Previews as sharing production Supabase configuration. This assessment uses observed scope metadata. No values were inspected or compared and no preview was exercised. A preview can access real records under the signed-in user's permissions. Registrations, edits or deletes could persist in production and consume shared quotas. RLS still permits authorized writes. Unreviewed preview code could misuse an authenticated session.

Keep previews signed out. Avoid production credentials, signups and writes. Review PR trust, effective contexts, automatic triggers and capacity before publication. For future phases prefer offline fixtures or a separately approved isolated free backend after verifying capacity. Consider production-only variable contexts with a fail-closed preview if approved. Never use privileged keys. No settings changed.

## Recovery and future release gates

Before each push, PR, update or merge review shared usage, pending work, allowance, previews, automatic publishing, Actions triggers and maximum expected consumption. Even documentation changes can publish. Stop if capacity or enforced protection is unclear. Obtain explicit approval for each publication and any triggered execution. No automatic retries or changes to publishing settings.

For a broken release record time, SHA, ID, affected paths and symptoms. Hold new publication requests. If a failed build leaves a healthy release active, preserve it. For routing failures compare the fallback and publish directory. For authentication failures check masked scope, target and Site URL. Identify a previously verified compatible release. No earlier safe candidate was established here. Escalate to the owner if none exists. Only after fresh capacity checks and explicit restoration approval may an operator select that verified release in Deploys and restore it. Never roll back database or Auth settings with the frontend. Confirm active ID and SHA, configuration, HTTPS and authorized access checks and document results. Correct documentation via reviewed edits.

TC-07 desk review considered failed publishing with a healthy live version and missing recovery candidates. Both stop without infrastructure actions. Following any future approved merge verify the new published SHA and repeat only authorized bounded checks before formal closure.
