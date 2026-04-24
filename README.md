<h1 align="center">Task Manager</h1>

<p align="center">
  <strong>Multi-tenant project management — built for teams, enforced by role.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-20.x-339933?logo=node.js&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Next.js-14.2.3-000000?logo=next.js&logoColor=white" alt="Next.js" />
  <img src="https://img.shields.io/badge/TypeScript-5.4-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/License-MIT-yellow.svg" alt="License: MIT" />
  <img src="https://img.shields.io/badge/Docker-Containerized-2496ED?logo=docker&logoColor=white" alt="Docker" />
  <img src="https://img.shields.io/badge/pnpm-9.0.0-F69220?logo=pnpm&logoColor=white" alt="pnpm" />
  <img src="https://img.shields.io/badge/Turborepo-2.0-EF4444?logo=turborepo&logoColor=white" alt="Turborepo" />
  <a href="https://task-manager-web-urze.onrender.com/login"><img src="https://img.shields.io/badge/Live_Demo-Render.com-46E3B7?logo=render&logoColor=white" alt="Live Demo" /></a>
</p>

<p align="center">
  🚀 <strong>Live Application:</strong> <a href="https://task-manager-web-urze.onrender.com/login">task-manager-web-urze.onrender.com</a>
</p>

<!-- Add screenshot here -->

---

## Table of Contents

1. [Overview](#overview)
2. [Features](#features)
3. [Tech Stack](#tech-stack)
4. [Architecture](#architecture)
5. [API Reference](#api-reference)
6. [Getting Started](#getting-started)
7. [Environment Variables](#environment-variables)
8. [Deployment](#deployment)
9. [Project Structure](#project-structure)
10. [Scripts Reference](#scripts-reference)
11. [Contributing](#contributing)
12. [License](#license)
13. [Acknowledgements](#acknowledgements)

---

## Overview

Task Manager is a production-grade, multi-tenant project management platform built for engineering teams that need real accountability. Every organization gets its own isolated workspace — members, tasks, and audit logs are strictly scoped to the tenant. Administrators control the team; members control their work.

The platform is built around a clear principle: **visibility without opacity**. Every task mutation — create, update, delete — is recorded in an immutable audit log with actor, timestamp, IP address, and a before/after diff. Admins can trace exactly what changed, when, and who made the call.

The tech stack was chosen with production constraints in mind. Hono.js on Node.js delivers sub-millisecond routing with zero framework overhead. Next.js 14 App Router enables server-side rendering where it matters and client-side interactivity where it's needed. Supabase PostgreSQL provides a managed, scalable database backend without the operational burden of self-hosting. The entire system is containerized with Docker and fronted by Nginx — deployable to any cloud provider in a single command.

This project was developed as part of an NIT internship submission, demonstrating enterprise-grade architecture patterns: RBAC, refresh token rotation, multi-tenant data isolation, audit logging, and clean monorepo organization — all without mocking a single line of data.

---

## Features

### Core Task Management
- **Kanban Board** — Three-column drag-friendly board (To Do → In Progress → Done) with right-click context menus
- **List View** — Dense tabular task list with inline status and priority indicators
- **Calendar View** — Due-date-centric calendar visualization of tasks
- **Task Detail** — Side drawer for quick preview; full edit page for complete control
- **Priority Levels** — HIGH / MEDIUM / LOW with colour-coded flags
- **Due Dates** — Overdue detection with visual warnings across all views
- **Assignment** — Assign tasks to any org member; filter by assignee

### Dashboard & Analytics
- **KPI Cards** — Live metrics: total tasks, completed count, overdue count, in-progress count
- **Completion Rate** — Animated progress bar showing team throughput percentage
- **Task by Status** — Proportional bar breakdown of TODO / IN_PROGRESS / DONE
- **Activity Feed** — Real-time audit events feed on the dashboard overview
- **My Tasks** — Personalized quick-view of assigned open tasks

### Authentication & Security
- **Email + Password Registration** — Creates both the organization and the first admin in one request
- **JWT Access Tokens** — Short-lived (15 min), in-memory only
- **Refresh Token Rotation** — Long-lived (7 days), stored in HttpOnly + SameSite=Strict cookies; rotated on every use
- **Google OAuth 2.0** — One-click sign-in with automatic org creation for new users
- **Session Revocation** — Explicit logout invalidates the refresh token server-side
- **Role-Based Access Control (RBAC)** — Two roles: `ADMIN` and `MEMBER` with enforced policy at the route and service layer

### Multi-Tenancy
- **Organization Isolation** — All data queries are scoped to `orgId`; cross-tenant access is impossible by design
- **Tenant Task Guard** — Middleware validates task ownership before any mutation
- **Member Management** — Admins invite members, assign roles, and remove access without affecting their own account

### Audit & Compliance
- **Immutable Audit Log** — Every task CREATED / UPDATED / DELETED event is persisted with actor, IP, user-agent, and JSON diff
- **Per-Task Audit Trail** — Admins can fetch the full history of any individual task
- **Paginated Audit UI** — Expandable diff viewer showing BEFORE / AFTER state for every change

### Developer Experience
- **Turborepo Monorepo** — Parallel builds, shared caching, one command to start everything
- **Type-Safe End to End** — TypeScript 5.4 across all packages with strict mode
- **Zod Validation** — Schema-validated request bodies and query parameters on every endpoint
- **Docker Compose** — Full stack runs in four containers: Nginx + API + Web + Supabase cloud
- **Feature-First Architecture** — Co-located routes, handlers, services, validators, and types per domain

---

## Tech Stack

| Layer | Technology | Version | Purpose |
|---|---|---|---|
| **Frontend** | Next.js | 14.2.3 | App Router SSR + client pages |
| **Frontend** | React | 18.3.1 | UI component model |
| **Frontend** | TypeScript | 5.4.5 | Type safety |
| **Backend** | Hono.js | 4.4.0 | Lightweight HTTP framework |
| **Backend** | `@hono/node-server` | 1.12.0 | Node.js adapter for Hono |
| **Backend** | `@hono/zod-validator` | 0.4.1 | Request validation middleware |
| **Backend** | jose | 6.2.2 | JWT signing and verification |
| **Backend** | bcryptjs | 2.4.3 | Password hashing |
| **Backend** | hono-rate-limiter | 0.5.3 | Per-route rate limiting |
| **Backend** | Redis | 5.12.1 | Refresh token storage / revocation |
| **Database** | Prisma ORM | 5.15.0 | Type-safe database client |
| **Database** | Supabase (PostgreSQL) | Cloud | Managed multi-tenant database |
| **Infrastructure** | Nginx | 1.27-alpine | Reverse proxy, rate limiting, gzip |
| **DevOps** | Docker + Compose | latest | Container orchestration |
| **Monorepo** | Turborepo | 2.0.0 | Build pipeline and task caching |
| **Package Mgr** | pnpm | 9.0.0 | Workspace dependency management |

---

## Architecture

### 4.1 Monorepo Structure

```
task-manager/
├── apps/
│   ├── api/                    # Hono.js REST API (port 4000)
│   │   └── src/
│   │       ├── features/       # Domain-scoped feature modules
│   │       │   ├── auth/       # Registration, login, OAuth, token rotation
│   │       │   ├── org/        # Member management, role changes, audit
│   │       │   └── tasks/      # CRUD, task policy, per-task audit
│   │       └── shared/         # Cross-cutting infrastructure
│   └── web/                    # Next.js 14 frontend (port 3000)
│       └── src/app/
│           ├── (auth)/         # Login, register, OAuth callback
│           └── dashboard/      # All authenticated pages
├── packages/
│   └── db/                     # Prisma client package
│       └── prisma/             # DB tooling
├── infra/
│   └── nginx/nginx.conf        # Reverse proxy configuration
├── docker-compose.yaml         # Full-stack container orchestration
├── turbo.json                  # Turborepo pipeline
└── pnpm-workspace.yaml         # Workspace definitions
```

### 4.2 API Architecture

The API follows a strict layered architecture with feature-first co-location:

```
Request → Nginx (rate limit) → Hono Router → Auth Middleware → Handler → Service → Prisma → Supabase
```

Each feature (`auth`, `org`, `tasks`) contains:
- **`.routes.ts`** — Route definitions and middleware attachment only
- **`.handlers.ts`** — Thin HTTP handlers that delegate to the service
- **`.service.ts`** — Business logic, multi-tenant scoping, audit writes
- **`.validators.ts`** — Zod schemas for every request shape
- **`.types.ts`** — TypeScript interfaces for the domain
- **`.errors.ts`** — Typed error classes for the feature

Shared infrastructure lives in `src/shared/`:
- `middleware/auth.middleware.ts` — JWT verification, user context injection
- `middleware/rbac.middleware.ts` — Role enforcement (`requireRole('ADMIN')`)
- `middleware/tenant.middleware.ts` — Task ownership guard (`tenantTaskGuard`)
- `audit/audit.service.ts` — Centralised audit log writes
- `infrastructure/` — JWT provider, token utilities

### 4.3 Database Architecture

The database runs on Supabase (managed PostgreSQL) accessed via Prisma ORM. All queries use Prisma's type-safe client — raw SQL is never used in application code.

**Multi-tenant model:** Every table that holds tenant data includes an `orgId` foreign key. The service layer always filters by `orgId` before returning results. No query can span tenants.

**RBAC model:** Users have a `role` field (`ADMIN` | `MEMBER`) scoped per organization. `TaskPolicy` enforces object-level authorization — a MEMBER can only update or delete tasks they created.

**Audit model:** `AuditLog` records every task mutation with: `action`, `taskId`, `orgId`, `actionById`, `oldValues` (JSON), `newValues` (JSON), `ipAddress`, `userAgent`.

### 4.4 Frontend Architecture

The frontend uses Next.js 14 App Router with two route groups:

- **`(auth)/`** — Unauthenticated pages: login, register, OAuth callback. No layout wrapper.
- **`dashboard/`** — Authenticated shell with persistent Sidebar + TopHeader. Seven sub-routes:
  - `page.tsx` — Overview with KPIs and activity feed
  - `board/` — Kanban view
  - `list/` — List view
  - `calendar/` — Calendar view
  - `members/` — Team management (admin-gated in UI and API)
  - `settings/` — User and org settings
  - `audit/` — Paginated audit log with diff viewer

Components are co-located with their page in `_components/` folders. The API client in `src/lib/` handles token management and all fetch calls.

### 4.5 Deployment Architecture

```
┌─────────────────────────────────────────────────┐
│                   Render.com                     │
│  ┌──────────────┐      ┌──────────────────────┐ │
│  │  Web Service │      │     API Service       │ │
│  │  Next.js     │─────▶│     Hono.js           │ │
│  │  Port: 3000  │      │     Port: 4000        │ │
│  └──────────────┘      └──────────┬───────────┘ │
└────────────────────────────────────┼────────────┘
                                     │
                           ┌─────────▼──────────┐
                           │   Supabase Cloud    │
                           │   PostgreSQL + RLS  │
                           └─────────────────────┘

┌─────────────────────────────────────────────────┐
│                  UptimeRobot                     │
│  Pings /health every 5 min → zero downtime      │
└─────────────────────────────────────────────────┘
```

Local development uses Docker Compose with Nginx fronting both services on port 80.

---

## API Reference

Base URL: `https://task-manager-api.onrender.com/api/v1`

All protected endpoints require an `Authorization: Bearer <access_token>` header.

### Authentication

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `POST` | `/auth/register` | Create organisation + admin user | No |
| `POST` | `/auth/login` | Email/password login, returns access token | No |
| `POST` | `/auth/refresh` | Rotate refresh token (reads HttpOnly cookie) | No |
| `POST` | `/auth/logout` | Revoke session and clear cookie | No |
| `GET` | `/auth/google` | Redirect to Google OAuth consent | No |
| `GET` | `/auth/google/callback` | Exchange OAuth code, set cookie | No |

### Organizations

> All org endpoints require `ADMIN` role.

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `GET` | `/org/members` | List all active members (paginated) | ADMIN |
| `POST` | `/org/members` | Invite a new member with role | ADMIN |
| `PATCH` | `/org/members/:userId` | Change a member's role | ADMIN |
| `DELETE` | `/org/members/:userId` | Soft-remove member from org | ADMIN |
| `GET` | `/org/audit` | Org-wide audit log (paginated) | ADMIN |

### Tasks

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `GET` | `/tasks` | List tasks (admin: all; member: own/assigned) | Any |
| `POST` | `/tasks` | Create a new task | Any |
| `GET` | `/tasks/:id` | Fetch a single task | Any |
| `PATCH` | `/tasks/:id` | Update task (admin: any; member: own only) | Any |
| `DELETE` | `/tasks/:id` | Soft-delete task (admin: any; member: own only) | Any |
| `GET` | `/tasks/:id/logs` | Full audit trail for one task | ADMIN |

### Health

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `GET` | `/health` | Lightweight liveness probe | No |

---

## Getting Started

### Prerequisites

- Node.js 20.x
- pnpm 9.0.0 — `npm install -g pnpm@9`
- Docker + Docker Compose
- Git

### Clone & Install

```bash
git clone https://github.com/YOUR_USERNAME/task-manager.git
cd task-manager
pnpm install
```

### Environment Setup

```bash
cp .env.example .env
# Fill in your Supabase connection strings, JWT secrets, and Google OAuth credentials
```

### Database Setup

```bash
# Generate Prisma client
pnpm db:generate

# Apply migrations to Supabase
pnpm db:migrate
```

### Run with Docker (Recommended)

```bash
# Build all images and start the full stack (Nginx + API + Web)
pnpm docker:up

# View logs
pnpm docker:logs

# Access the app
# → http://localhost (via Nginx)
```

### Run without Docker (Development)

```bash
# Start all apps in parallel with Turborepo
pnpm dev

# Or individually:
pnpm --filter @task-manager/web dev   # http://localhost:3000
pnpm --filter @task-manager/api dev   # http://localhost:4000
```

---

## Environment Variables

| Variable | Service | Required | Description | Example |
|---|---|---|---|---|
| **Database** | | | | |
| `DATABASE_URL` | API | ✅ | Supabase pooled connection (pgbouncer) | `postgresql://postgres.[REF]:[PASS]@...` |
| `DIRECT_URL` | API | ✅ | Supabase direct connection (migrations) | `postgresql://postgres.[REF]:[PASS]@...` |
| **Authentication** | | | | |
| `JWT_SECRET` | API | ✅ | Access token signing secret (min 32 chars) | `openssl rand -hex 32` |
| `JWT_REFRESH_SECRET` | API | ✅ | Refresh token signing secret (min 32 chars) | `openssl rand -hex 32` |
| `GOOGLE_CLIENT_ID` | API | Optional | Google OAuth 2.0 client ID | `xxx.apps.googleusercontent.com` |
| `GOOGLE_CLIENT_SECRET` | API | Optional | Google OAuth 2.0 client secret | `GOCSPX-...` |
| `GOOGLE_REDIRECT_URI` | API | Optional | OAuth callback URL | `http://localhost:4000/api/v1/auth/google/callback` |
| **URLs** | | | | |
| `FRONTEND_URL` | API | ✅ | Frontend origin for OAuth redirect | `http://localhost:3000` |
| `NEXT_PUBLIC_API_URL` | Web | ✅ | API base URL for frontend fetch calls | `http://localhost:4000` |
| **App** | | | | |
| `PORT` | API | ✅ | Port the API server binds to | `4000` |
| `NODE_ENV` | Both | ✅ | Runtime environment | `development` / `production` |

---

## Deployment

### Deploy to Render.com

1. Push your repo to GitHub.
2. Create a **Web Service** for the API:
   - Build command: `pnpm install && pnpm db:generate && pnpm --filter @task-manager/api build`
   - Start command: `pnpm --filter @task-manager/api start`
   - Set all API environment variables in the Render dashboard.
3. Create a **Web Service** for the web app:
   - Build command: `pnpm install && pnpm --filter @task-manager/web build`
   - Start command: `pnpm --filter @task-manager/web start`
   - Set `NEXT_PUBLIC_API_URL` to your API service URL.
4. Run migrations against Supabase on first deploy:
   ```bash
   pnpm db:migrate
   ```

### Keep-Alive with UptimeRobot

Render.com free-tier services spin down after 15 minutes of inactivity. Set up a free UptimeRobot monitor:
- Monitor type: HTTP(s)
- URL: `https://your-api.onrender.com/health`
- Interval: every 5 minutes

This keeps the API warm and ensures zero cold-start latency for demo purposes.

---

## Project Structure

```
task-manager/
├── apps/
│   ├── api/                          # @task-manager/api — Hono.js REST API
│   │   ├── Dockerfile
│   │   ├── package.json
│   │   └── src/
│   │       └── features/
│   │           ├── auth/             # Auth routes (register, login, OAuth, refresh, logout)
│   │           │   ├── auth.routes.ts
│   │           │   └── auth.errors.ts
│   │           ├── org/              # Org management (members, roles, audit)
│   │           │   ├── org.routes.ts
│   │           │   └── org.errors.ts
│   │           └── tasks/            # Task CRUD with RBAC and audit
│   │               ├── tasks.routes.ts
│   │               └── tasks.errors.ts
│   └── web/                          # @task-manager/web — Next.js 14 frontend
│       ├── Dockerfile
│       ├── package.json
│       └── src/app/
│           ├── (auth)/               # Unauthenticated route group
│           │   ├── login/page.tsx
│           │   ├── register/page.tsx
│           │   └── callback/page.tsx
│           ├── dashboard/            # Authenticated shell
│           │   ├── layout.tsx        # Sidebar + TopHeader wrapper
│           │   ├── page.tsx          # Overview: KPIs, activity feed
│           │   ├── board/page.tsx    # Kanban board
│           │   ├── list/page.tsx     # List view
│           │   ├── calendar/page.tsx # Calendar view
│           │   ├── members/page.tsx  # Team management (admin only)
│           │   ├── settings/page.tsx # Settings
│           │   ├── audit/page.tsx    # Audit log with diff viewer
│           │   ├── tasks/
│           │   │   ├── new/page.tsx
│           │   │   └── [id]/edit/page.tsx
│           │   └── _components/      # Co-located shell components
│           │       ├── Sidebar.tsx
│           │       ├── TopHeader.tsx
│           │       ├── AppShell.tsx
│           │       ├── CmdPalette.tsx
│           │       └── Toast.tsx
│           ├── globals.css           # Global design system
│           └── layout.tsx            # Root layout
├── packages/
│   └── db/                           # @task-manager/db — Prisma client
│       ├── package.json
│       └── prisma/                   # DB configuration
├── infra/
│   └── nginx/nginx.conf              # Reverse proxy (rate limiting, gzip, security headers)
├── docker-compose.yaml               # Full-stack container orchestration
├── turbo.json                        # Turborepo task pipeline
├── pnpm-workspace.yaml               # pnpm workspace definitions
├── package.json                      # Root scripts
├── .env.example                      # Environment variable template
├── .gitignore                        # Repo security configuration
├── README.md
├── LICENSE
├── CONTRIBUTING.md
├── SECURITY.md
└── CODE_OF_CONDUCT.md
```

---

## Scripts Reference

| Command | Description |
|---|---|
| `pnpm dev` | Start all apps in parallel (API + Web) |
| `pnpm build` | Build all apps via Turborepo |
| `pnpm db:migrate` | Run Prisma migrations (development) |
| `pnpm db:generate` | Generate Prisma client from schema |
| `pnpm db:studio` | Open Prisma Studio database GUI |
| `pnpm db:push` | Push schema to DB without migration file |
| `pnpm docker:up` | Build images and start all containers in background |
| `pnpm docker:down` | Stop and remove all containers and volumes |
| `pnpm docker:logs` | Tail logs from all running containers |

---

## Contributing

We welcome contributions. Please read [CONTRIBUTING.md](./CONTRIBUTING.md) before opening a pull request.

---

## License

MIT License — see [LICENSE](./LICENSE) for full details.

---

## Acknowledgements

- Built with [Next.js](https://nextjs.org/), [Hono.js](https://hono.dev/), [Prisma](https://www.prisma.io/), and [Supabase](https://supabase.com/)
- Deployed on [Render.com](https://render.com/)
- Monitored by [UptimeRobot](https://uptimerobot.com/)
- Containerized with [Docker](https://www.docker.com/) and [Nginx](https://nginx.org/)
- Developed as part of NIT internship submission — 2026
