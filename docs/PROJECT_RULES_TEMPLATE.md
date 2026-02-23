# Project Rules Template

> **Usage:** Replace all `[PLACEHOLDERS]` with project-specific values. Customize sections as needed.

## Core Principles

- `[DOCUMENT_TYPE]` (e.g., PRD, Spec, Requirements) is the single source of truth
- Supporting docs (`[OTHER_DOCS]`) supplement but never override primary documentation
- All API endpoints must follow frozen internal API contract (no breaking changes)
- Only additive, optional-only, non-breaking changes allowed
- Build clean, modular, maintainable architecture

## Technology Stack

- **Framework:** `[FRONTEND_FRAMEWORK]` with `[LANGUAGE]` - `[KEY_FEATURES]`
- **State:** `[STATE_MANAGEMENT]` - `[FEATURES]`
- **Styling:** `[STYLING_SOLUTION]` - `[FEATURES]`
- **Build:** `[BUILD_TOOL]` - `[FEATURES]`

## Git Workflow

- **Commits:** Conventional Commits `<type>(<scope>): <subject>` with detailed body
- **Branches:** `feature/[TICKET_PREFIX]-<description>`, `bugfix/`, `hotfix/`, `docs/`
- **Before push:** Summarize changes, get approval, ensure reviewed/tested
- **CI/CD:** Triggers on push to `[BRANCHES]` and PRs targeting `[TARGET_BRANCHES]`

## API & Code Standards

- Use `[API_CONVENTION]` convention for params (e.g., `[EXAMPLES]`)
- Strict `[TYPE_SYSTEM]` types for API specifications
- Match design flows + `[REQUIREMENTS_DOC]` acceptance criteria
- Prefer `[VALIDATION_LIBRARY]` or `[TYPE_SYSTEM]` interfaces for runtime safety
- Use `[COMPONENT_PATTERN]`, `[HOOKS_PATTERN]`, and modern patterns

## Restrictions

- ❌ Invent new endpoints or modify schemas
- ❌ Break API contract
- ❌ Include `[SENSITIVE_DATA]` or real user data
- ❌ Overcomplicate the stack
- ❌ Push without approval
