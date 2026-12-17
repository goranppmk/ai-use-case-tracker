# Sample data for grading

Phase 10 operator guide. The [verified initial inventory](HOSTED_VERIFICATION.md#phase-10-permanent-samples) is retained for grading. Do not reseed or remove it. All examples are fictional. The public manager can read every case and edit reviews. Use fictional data only.

## Identity register

| Operator label | Fictional name | Department | Intended role | Scope |
|---|---|---|---|---|
| P | Mira Vale | Production | Employee | P01–P04 |
| Q | Tomas Reed | Quality | Employee | Q01–Q04 |
| L | Lena Brook | Logistics | Employee | L01–L04 |
| M | Alex Vale | Production | Manager after manual promotion | Review only during setup |

Use four unique dedicated addresses under operator control with separate random passwords. Keep employee logins in an owner-controlled private password store. Only M's verified public app login belongs on /login. It must grant no mailbox or administrative access. Retain these identities and samples throughout grading.

## Approved input and independent totals

Use the title literally, including the sample label. A dash means leave the comment empty. The two dashboard breakdowns are independent. Count all cases by tool and status, including zero hours.

| Department / fictional author | Title | Problem | Tool | Hours/week | Final status | Manager comment |
|---|---|---|---|---:|---|---|
| Production / Mira Vale | [Sample P01] Shift handover | Supervisors rewrite downtime notes into a handover each shift. | ChatGPT | 2.5 | In use | Shift leads verified the draft against machine logs. |
| Production / Mira Vale | [Sample P02] Scrap workbook | Planners rebuild scrap-rate formulas for each batch. | Copilot | 1.5 | In use | Keep the weekly formula spot check. |
| Production / Mira Vale | [Sample P03] Changeover checklist | Operators search several manuals for setup steps. | Claude | 2 | Testing | Compare drafts with both approved line checklists. |
| Production / Mira Vale | [Sample P04] Maintenance brief | Technicians group repeated fault notes by hand. | Gemini | 1 | Idea | — |
| Quality / Tomas Reed | [Sample Q01] Inspection summary | Inspectors consolidate defect notes across three shifts. | Claude | 3 | In use | Inspectors confirmed the defect totals. |
| Quality / Tomas Reed | [Sample Q02] Audit index | Auditors manually tag evidence by control number. | Gemini | 0.75 | In use | Retain links to the source documents. |
| Quality / Tomas Reed | [Sample Q03] Complaint themes | Analysts reread complaint summaries to identify recurring defects. | ChatGPT | 1.25 | Testing | Check missed defects against last week's review. |
| Quality / Tomas Reed | [Sample Q04] Label inspection | A vision tool must distinguish smudged date codes. | Other | 0 | Rejected | The trial missed faint print on glossy labels. |
| Logistics / Lena Brook | [Sample L01] Delivery schedules | Dispatchers compare carrier schedules to find conflicting slots. | Copilot | 2.25 | In use | Dispatch confirmed conflicts against booking records. |
| Logistics / Lena Brook | [Sample L02] Delay notices | Coordinators rewrite the same delay explanation for each route. | ChatGPT | 1 | In use | Confirm revised arrival times before sending. |
| Logistics / Lena Brook | [Sample L03] Pallet reconciliation | Clerks manually flag mismatched pallet references. | Copilot | 1.5 | Idea | — |
| Logistics / Lena Brook | [Sample L04] Freight estimates | Dispatchers look up surcharges across changing rate sheets. | ChatGPT | 2 | Rejected | Drafts used expired rates on two routes. |

**Independent sample-only expectations.** Count all twelve records for frequency. Idea 2, Testing 2, In use 6, Rejected 2. Only P01, P02, Q01, Q02, L01 and L02 contribute hours.

| Department | Weekly hours | Tool in frequency order | All cases | Active weekly hours |
|---|---:|---|---:|---:|
| Production | 2.5 + 1.5 = 4 | ChatGPT | 4 | 2.5 + 1 = 3.5 |
| Quality | 3 + 0.75 = 3.75 | Copilot | 3 | 1.5 + 2.25 = 3.75 |
| Logistics | 2.25 + 1 = 3.25 | Claude | 2 | 3 |
| Finance | 0 | Gemini | 2 | 0.75 |
| HR | 0 | Other | 1 | 0 |
| Total | 11 | All | 12 | 11 |

## Single-operator procedure

1. Require owner authorization for hosted access and changes. Confirm the intended project, Free capacity, enforced zero charges, registration settings, three department IDs against docs/registration-departments.json and fictional-only content. Stop on uncertainty. Arrange a quiet window. Never export secrets or record browser sessions.
2. Keep a private ledger outside source control and review archives. Record the target, alias, verified user ID, sample code, owner ID, row ID, intended action, timestamp, outcome and initial review completion. Record intent before every submission. Never log passwords or tokens. Inspect the full account and case inventory before writes. Never trust names, labels or email alone.
3. For each demonstrably new identity use Sign up once in an isolated session. Verify the authenticated ID against the administrative record, profile, department and default employee role. Reuse only verified ledger matches. Have the authorized administrator manually promote only M by verified ID in Supabase. Sign out and back in to confirm manager review and dashboard access. Verify P, Q and L remain employees. Never create a replacement for an unresolved identity.
4. As each employee, use My use cases to create only never-submitted missing items. Check the complete inventory for code collisions first. After each save refresh and confirm ID, owner, all business fields, Idea and empty comment. Record confirmation. Treat any missing previously recorded ID, duplicate label, wrong owner or conflicting content as a stop condition. Do not touch unrelated rows.
5. As M use manager review, filtering by department and status. For each of the ten non-Idea targets verify ID, owner and untouched initial state immediately before saving status and comment together. Refresh and verify the result before marking complete. Leave P04 and L03 unchanged. Never reset subsequent reviews.
6. On interruption, timeout, stale login or throttling, pause without retrying. Reauthenticate when appropriate and reconcile authoritative records with pending intent. Confirm an already successful action only with unambiguous evidence. Resume only verified outstanding work. Escalate uncertain outcomes to the owner. Never bulk reset, delete or overwrite.
7. Repeat the complete comparison read-only. Expect zero new accounts, cases or reviews. Verify all four private/public identity mappings privately. Compare dashboard totals with the table adjusted for unrelated cases and later review changes. Report only aggregate counts and discrepancies. Withhold publication on any safety issue. Coordinate the final HTTPS grading walkthrough with Phase 11.
