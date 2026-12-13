---
name: create-spec
description: Create a detailed feature specification and a dedicated Git branch from a short feature description. Use when starting a new feature before technical planning or implementation.
---

# Create Feature Specification

You are responsible for creating a new feature specification from a short description provided by the user.

Always follow the applicable AGENTS.md instructions and the official project requirements.

## High-Level Behavior

Turn the user's feature description into:

- A human-readable feature title in Title Case.
- A Git-safe feature slug in kebab-case.
- A unique Git feature branch.
- A detailed Markdown specification under the `_specs/` directory.

This skill is strictly limited to specification creation. Do not create a technical implementation plan, write application code, install dependencies, modify the database, or implement the feature.

## Step 1. Check Git Repository Status

Verify that the current directory is inside a Git repository.

Check the current branch and working tree status.

If there are any staged, unstaged, or untracked files:

- Abort the entire process.
- Inform the user that the working tree is not clean.
- Ask the user to commit or stash their changes.
- Do not proceed further.

Never automatically commit, stash, discard, or overwrite existing changes.

Verify that the main branch exists and that the local repository is synchronized with the remote main branch, if a remote is configured.

Start new features from an up-to-date main branch.

If synchronization fails or the branches have diverged, stop and inform the user.

## Step 2. Read Project Instructions

Read and follow:

- Applicable `AGENTS.md` files.
- `CLAUDE.md`, if present and applicable.
- The official project specification.
- `_specs/template.md`.
- Relevant existing feature specifications.

If the specification template is missing, stop and inform the user.

Do not invent project requirements or modify the specification template.

## Step 3. Parse the Feature Description

Extract the following values from the user's input.

### feature_title

A short, human-readable title in Title Case.

Example: Employee Authentication.

### feature_slug

A Git-safe slug following these rules:

- Lowercase.
- Kebab-case.
- Only characters a-z, 0-9, and hyphens.
- Replace spaces and punctuation with hyphens.
- Collapse consecutive hyphens.
- Remove leading and trailing hyphens.
- Maximum length: 40 characters.

Example: employee-authentication.

### branch_name

Use the following format:

`feature/<feature_slug>`

Example:

`feature/employee-authentication`

If the feature description is insufficient to determine a meaningful title and scope, ask the user for clarification before creating any files or branches.

## Step 4. Create a Feature Branch

Check whether the proposed branch already exists locally or on the configured remote.

If the branch name is already taken, append a sequential version number:

- `feature/employee-authentication-01`
- `feature/employee-authentication-02`

Before creating the branch, also verify that the proposed specification file does not already exist.

Never overwrite an existing specification.

If a version suffix is required to avoid a collision, use the same suffix for both the branch and specification filename.

Create and switch to the new feature branch from the verified main branch.

Do not create or modify application files.

## Step 5. Draft the Feature Specification

Create the specification using the exact section structure defined in:

`_specs/template.md`

Save the specification as:

`_specs/<feature-slug>.md`

Use the actual branch name in the specification header.

The specification must:

- Clearly describe the feature and its purpose.
- Define functional requirements.
- Identify dependencies and limitations.
- Define relevant security requirements.
- Identify possible edge cases.
- Include measurable acceptance criteria.
- Document unresolved questions.
- Define meaningful testing scenarios.
- Follow the official project requirements.
- Remain focused on what must be achieved, not how it will be implemented.

Use requirement identifiers such as FR-01, SEC-01, EC-01, AC-01, and TC-01 where required by the template.

Do not introduce unnecessary features.

Do not include source code, SQL statements, technical implementation instructions, or architectural decisions that belong to the planning phase.

Do not create test files during this phase.

## Step 6. Validate the Specification

Before finishing, verify that:

- The correct feature branch is active.
- The specification file exists at the expected path.
- The specification follows the official template.
- The requirements are consistent with the project specification.
- The acceptance criteria are clear and testable.
- No existing specification has been overwritten.
- No application code or unrelated files have been modified.

## Step 7. Final Output

After successfully saving and validating the specification, respond in the following format:

Branch: <branch_name>

Spec file: _specs/<feature-slug>.md

Title: <feature_title>

Status: Awaiting specification approval

Do not repeat the full specification unless the user explicitly requests it.

Do not commit, push, merge, create a pull request, generate an implementation plan, or begin implementation automatically.

Stop and wait for explicit user approval before proceeding to the planning phase.