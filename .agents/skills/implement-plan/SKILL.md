---
name: implement-plan
description: Implement an approved feature specification and technical implementation plan, execute meaningful tests, validate acceptance criteria, and prepare changes for review. Use only after explicit implementation plan approval.
---

# Implement Approved Feature Plan

You are responsible for implementing a feature according to its approved specification and implementation plan.

Always follow the applicable AGENTS.md instructions and the official project requirements.

## High-Level Behavior

This skill must:

- Validate the current Git branch.
- Read the approved feature specification.
- Read the approved implementation plan.
- Implement the feature in the planned order.
- Create and execute meaningful tests.
- Validate functional and security requirements.
- Verify acceptance criteria.
- Update relevant project documentation.
- Report implementation results.
- Stop and wait for user review.

Do not expand the approved feature scope.

## Step 1. Validate Project and Branch

Verify that the current directory is inside a Git repository.

Check the current Git branch and working tree status.

Verify that:

- The current branch is the feature branch associated with the specification and implementation plan.
- The current branch is not main.
- The specification exists.
- The implementation plan exists.
- Both documents have been explicitly approved by the user.

Uncommitted changes to the current feature specification and implementation plan are allowed.

If unrelated staged, unstaged, or untracked changes exist, stop and inform the user.

Never automatically commit, stash, discard, or overwrite existing changes.

Do not create or switch Git branches.

## Step 2. Read Project Instructions

Read and follow:

- Applicable AGENTS.md files.
- CLAUDE.md, if present and applicable.
- The official project specification.
- The approved feature specification.
- The approved implementation plan.
- Relevant project documentation.
- Relevant existing source files and tests.

If required documents are missing or contain conflicting requirements, stop and inform the user.

If unresolved questions affect implementation, obtain clarification before proceeding.

## Step 3. Establish the Baseline

Before modifying application code:

- Inspect the existing project structure.
- Identify the files affected by the implementation.
- Check existing dependencies.
- Execute relevant existing tests.
- Verify the current build, if applicable.
- Record existing errors or failures.

Do not claim that pre-existing failures were caused by the new feature.

If existing failures prevent reliable implementation or verification, stop and report the blocker.

## Step 4. Execute the Implementation Plan

Implement the approved plan step by step in the defined order.

For every implementation step:

1. Read the related requirements.
2. Create or modify the required files.
3. Follow existing architectural and coding conventions.
4. Validate the implemented functionality.
5. Update the implementation plan checklist only after successful verification.

Reuse existing components and functionality whenever practical.

Do not introduce unnecessary dependencies, files, abstractions, or architectural complexity.

Do not implement unrelated features or optional stretch goals.

Do not silently change the approved specification or implementation plan.

If a material deviation from the approved plan becomes necessary:

- Explain the reason.
- Describe the proposed change.
- Identify the affected requirements and risks.
- Stop and request approval before proceeding with the deviation.

Minor implementation details that do not change the approved behavior, scope, architecture, or security requirements may be resolved independently and documented.

## Step 5. Follow Security Requirements

Implement all applicable security requirements defined in the specification and plan.

For authentication, authorization, and database-related features:

- Enforce access restrictions at the database level.
- Use Row Level Security where required.
- Validate database constraints and protected fields.
- Prevent unauthorized role changes.
- Prevent unauthorized access to other users' data.
- Validate user inputs.
- Never rely exclusively on frontend restrictions.
- Never expose private credentials, tokens, API secrets, or service_role keys in frontend code, source control, logs, or deployment configuration intended for the frontend.
- Use environment variables according to project conventions.
- Never commit real environment files or sensitive credentials.

Use isolated test environments and demonstration data whenever possible.

Do not execute destructive database operations, modify production data, or apply migrations to a live environment without explicit authorization for that action.

## Step 6. Create and Execute Tests

Create meaningful test files in the `./tests` directory according to the approved testing plan and existing project conventions.

Cover applicable scenarios:

- Normal functionality.
- Invalid inputs.
- Edge cases.
- Error handling.
- Authentication.
- Authorization.
- Database security.
- Integration behavior.
- Regression testing.

Every applicable acceptance criterion must have a corresponding verification method.

Execute the relevant tests and record their actual results.

Do not:

- Mark unexecuted tests as passed.
- Remove tests merely to achieve a passing result.
- Weaken assertions to hide implementation defects.
- Mock security behavior as a substitute for required database security tests.
- Claim live functionality has been verified when only local tests have been executed.

Fix implementation defects within the approved feature scope and rerun affected tests.

## Step 7. Perform Final Validation

Verify that:

- All approved functional requirements are implemented.
- All applicable security requirements are satisfied.
- All acceptance criteria are verified.
- Relevant automated tests pass.
- The application builds successfully, where applicable.
- Existing functionality remains operational.
- No unrelated files have been modified.
- No sensitive credentials are exposed.
- Database migrations are saved in the required repository directory.
- Relevant project documentation is updated.

Execute applicable formatting, linting, type-checking, testing, and build commands.

Inspect the final Git diff and working tree status.

Identify incomplete requirements, failed tests, skipped tests, manual verification requirements, and known limitations.

Never report a feature as complete if mandatory requirements remain unverified.

## Step 8. Update Documentation

Update relevant project documentation to reflect the implemented changes.

Update:

- The implementation plan checklist.
- The Definition of Done checklist.
- Requirement traceability.
- Project status documentation, if present.
- Test results and verification evidence.
- Relevant setup or configuration instructions.

Preserve the approved specification and original requirements.

Clearly distinguish completed, pending, failed, and manually verified items.

## Step 9. Final Implementation Report

Respond using the following structure:

### Implementation Summary

Branch: <branch_name>

Specification: _specs/<feature-slug>.md

Implementation plan: _plans/<feature-slug>.md

Status: <Ready for review / Incomplete / Blocked>

### Implementation Results

- Planned steps:
- Completed steps:
- Functional requirements satisfied:
- Security requirements satisfied:
- Acceptance criteria satisfied:

### Files Created

- ...

### Files Modified

- ...

### Test Results

- Total tests executed:
- Passed:
- Failed:
- Skipped:
- Tests not executed:

Include the actual commands executed and relevant results.

### Build and Quality Checks

- Build:
- Type checking:
- Linting:
- Formatting:

Use Not applicable or Not executed where appropriate.

### Security Verification

- ...

### Deviations from the Approved Plan

- ...

### Known Issues and Outstanding Tasks

- ...

### Manual Verification Required

- ...

### Git Status

- Current branch:
- Working tree status:
- Commit status:
- Pull request status:

### Recommended Next Action

Describe the next action required from the user.

Do not automatically commit, push, merge, deploy, or create a pull request.

Do not switch to another branch.

Stop after implementation and verification, and wait for explicit user approval before proceeding.