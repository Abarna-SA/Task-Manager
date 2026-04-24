# Contributing to Task Manager

Thank you for your interest in contributing. This guide explains everything you need to know to submit a high-quality pull request.

## Code of Conduct

This project follows the [Contributor Covenant Code of Conduct](./CODE_OF_CONDUCT.md). By participating, you agree to uphold these standards. Report unacceptable behaviour to the maintainers.

---

## How to Report Bugs

Do not open a public issue for security vulnerabilities — see [SECURITY.md](./SECURITY.md) instead.

For bugs, open a GitHub issue using the **Bug Report** template and include:
- What you expected to happen
- What actually happened
- Steps to reproduce (minimal and exact)
- Your environment (OS, Node version, Docker version)

---

## How to Request Features

Open a GitHub issue using the **Feature Request** template. Describe the problem you are trying to solve, not just the solution. We evaluate feature requests against the project's scope and architecture principles.

---

## Development Setup

Follow the [Getting Started](./README.md#getting-started) section in the README. The full stack runs locally with a single command:

```bash
pnpm dev        # development (hot reload)
pnpm docker:up  # full stack via Docker
```

Make sure all tests pass and `pnpm build` completes without errors before submitting.

---

## Branch Naming

| Prefix | When to use |
|---|---|
| `feature/` | New functionality |
| `fix/` | Bug fixes |
| `chore/` | Tooling, dependencies, config |
| `docs/` | Documentation only |

Examples:
```
feature/task-filtering-by-due-date
fix/refresh-token-expiry-edge-case
chore/update-prisma-5.16
docs/update-api-reference
```

---

## Commit Message Convention

This project uses [Conventional Commits](https://www.conventionalcommits.org/).

```
feat: add due-date filter to task list endpoint
fix: resolve refresh token not rotating on concurrent requests
chore: upgrade hono to 4.5.0
docs: add deployment section to README
refactor: extract audit write logic into shared service
```

Rules:
- Use the imperative mood ("add" not "added")
- Keep the subject line under 72 characters
- Reference issue numbers in the body when applicable: `Closes #42`

---

## Pull Request Process

1. Fork the repository and create your branch from `main`.
2. Make your changes. Keep each PR focused on a single concern.
3. Run the build to verify nothing is broken:
   ```bash
   pnpm build
   ```
4. Open a Pull Request using the PR template.
5. Fill in every section of the template — incomplete PRs will not be reviewed.
6. A maintainer will review within 5 business days.
7. Address all review comments before requesting re-review.

---

## Code Style Rules

This project follows strict naming and architecture conventions:

- **File naming (API):** `{feature}.{role}.ts` — e.g. `auth.service.ts`, `tasks.routes.ts`
- **File naming (Web):** `PascalCase.tsx` for components, `kebab-case` for routes
- **No generic filenames:** never `utils.ts`, `helpers.ts`, `handler.ts`, `routes.ts`
- **Feature-first co-location:** every file lives next to the feature it belongs to
- **Layered architecture:** no business logic in routes or UI — handlers delegate to services
- **Zod validation:** every API input must be schema-validated
- **No hardcoded values:** use environment variables for all config

---

## What NOT to Submit

The following will be rejected without review:

- Changes to `.env` files (any environment values)
- Hardcoded secrets, API keys, or credentials
- `node_modules/` or build output directories
- Files with forbidden suffixes: `_v2`, `_new`, `_enhanced`, `_backup`, `_copy`
- Parallel files that duplicate an existing module's responsibility
- TODO stubs or placeholder logic in production code paths
- Raw SQL in application code (migrations only)
