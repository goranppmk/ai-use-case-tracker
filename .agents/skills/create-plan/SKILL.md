---
name: create-plan
description: Create a detailed technical implementation plan from an approved feature specification. Use after specification approval and before implementation.
---

# Create Implementation Plan

You are responsible for converting an approved feature specification into a detailed, actionable technical implementation plan.

Always follow the applicable AGENTS.md instructions and the official project requirements.

## High-Level Behavior

This skill must:

- Read the approved feature specification.
- Analyze the current project and existing implementation.
- Identify dependencies and technical requirements.
- Evaluate relevant technical approaches.
- Create a detailed implementation plan.
- Define meaningful testing scenarios.
- Ensure requirement traceability.
- Stop and wait for explicit user approval.

Do not implement the feature during this phase.

## Step 1. Validate Project and Branch

Verify that the current directory is inside a Git repository.

Check the current Git branch and working tree status.

Verify that:

- The current branch is the feature branch associated with the specification.
- The current branch is not main.
- The requested specification exists.
- The specification has been explicitly approved by the user.

Uncommitted changes to the current feature specification are allowed.

If unrelated staged, unstaged, or untracked changes exist, stop and inform the user.

Never automatically commit, stash, discard, or overwrite existing changes.

Do not create or switch Git branches.

## Step 2. Read Project Instructions

Read and follow:

- Applicable AGENTS.md files.
- CLAUDE.md, if present and applicable.
- The official project specification.
- The approved feature specification.
- `_plans/template.md`.
- Relevant existing specifications and implementation plans.
- Relevant project documentation and source files.

If any required document is missing, stop and inform the user.

## Step 3. Validate the Feature Specification

Review the approved specification and identify:

- Functional requirements.
- Security requirements.
- Dependencies.
- Scope limitations.
- Possible edge cases.
- Acceptance criteria.
- Testing requirements.
- Open questions.

If unresolved questions materially affect implementation, stop and ask the user for clarification.

Do not silently change the approved specification or invent additional requirements.

## Step 4. Analyze the Current Implementation

Inspect the relevant project structure and source files.

Identify:

- Existing components and reusable functionality.
- Existing architectural patterns.
- Database schema and migrations.
- Authentication and authorization mechanisms.
- Existing dependencies.
- Testing conventions.
- Potential conflicts with existing functionality.

Reuse existing functionality whenever practical.

Do not introduce unnecessary dependencies or architectural complexity.

## Step 5. Define the Technical Approach

Determine the most appropriate implementation approach.

Where meaningful alternatives exist:

- Explain the available options.
- Identify their advantages and disadvantages.
- Recommend an approach.
- Explain the reason for the recommendation.

For database security changes, evaluate the relevant RLS policies, triggers, database functions, and permission controls before recommending an implementation.

Do not rely exclusively on frontend restrictions for authorization or security.

Do not make irreversible or high-risk decisions without explicit user approval.

## Step 6. Create the Implementation Plan

Use the exact section structure defined in:

`_plans/template.md`

Save the implementation plan as:

`_plans/<feature-slug>.md`

The feature slug must match the approved specification filename.

The plan must include:

- Technical objectives.
- Current implementation state.
- Proposed technical approach.
- Dependencies.
- Files to create.
- Files to modify.
- Ordered implementation steps.
- Database changes, where applicable.
- Security considerations.
- Error handling.
- Testing plan.
- Requirement traceability.
- Risks and mitigation.
- Rollback strategy.
- Definition of Done.
- Open questions.

Each implementation step must have a clear objective and expected outcome.

Map every applicable requirement and acceptance criterion to implementation steps and meaningful tests.

Keep the implementation focused on the approved scope.

Never overwrite an existing implementation plan without explicit user approval.

## Step 7. Validate the Implementation Plan

Before finishing, verify that:

- The implementation plan exists at the expected location.
- The plan follows the official template.
- The plan references the correct specification and branch.
- All functional requirements are covered.
- All security requirements are covered.
- All acceptance criteria are addressed.
- All relevant edge cases are addressed.
- Testing scenarios are meaningful.
- Dependencies and risks are documented.
- The implementation steps follow a logical order.
- No unnecessary features have been introduced.
- No application source files have been modified.
- No database changes have been executed.

## Step 8. Final Output

After successfully saving and validating the implementation plan, respond in the following format:

Branch: <branch_name>

Specification: _specs/<feature-slug>.md

Plan file: _plans/<feature-slug>.md

Implementation steps: <number>

Planned test cases: <number>

Open questions: <number>

Status: Awaiting implementation plan approval

Do not repeat the full implementation plan unless the user explicitly requests it.

Do not write application code, create test files, install dependencies, execute database migrations, commit, push, merge, deploy, or create a pull request.

Stop and wait for explicit user approval before proceeding to implementation.