# AI Use-Case Tracker

AI Use-Case Tracker is an educational web application for the AI Implementers Academy. It allows employees to record AI use cases and managers to review use cases and analyze weekly time savings.

## Current Project State

This repository is at **Phase 01 — Project Bootstrap completed**.

The initial documentation and specification-driven development workflow are prepared, and the project is initialized on GitHub with `main`. Application source code, database infrastructure, authentication, and deployment have not been implemented yet. Phase 02 must not start without explicit approval.

## Official Requirements

The source of truth is `docs/PROJECT_SPEC.md`. Project instructions are maintained in `AGENTS.md`.

## Technology Direction

The approved target stack is:

- React
- Vite
- TypeScript
- Tailwind CSS
- Supabase Auth and PostgreSQL
- Row Level Security
- supabase-js
- Netlify
- GitHub

## Repository Structure

- `.agents/skills/` — discoverable Codex development skills
- `_specs/` — feature specifications
- `_plans/` — implementation plans
- `docs/` — project requirements and status documentation
- `AGENTS.md` — project instructions
- `.env.example` — required frontend environment variable names

Additional application directories will be added during later approved phases.

## Environment Variables

Copy `.env.example` only after the application environment is initialized:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Never commit real environment values or the Supabase service-role key.

## Development Commands

Development commands are not documented as operational until the application project and package scripts have been created. No React or Vite project exists at this stage.

## Workflow

Starting with Phase 02, every feature follows specification approval, implementation planning approval, implementation, testing, review, pull request, and merge procedures defined in `AGENTS.md`.

The bootstrap commit is an explicitly approved exception to the normal feature branch workflow.

## Deployment

Supabase and Netlify projects have not been created in this bootstrap phase.
