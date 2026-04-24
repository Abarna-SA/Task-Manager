## README + GitHub Files Generation Prompt — Task Manager Monorepo
## Goal: Professional 2026 grade GitHub presence for NIT showcase
## Agent must: analyze entire visible codebase first, then generate all files
## Hidden files must never be referenced in content

---

## 🎯 OBJECTIVE

Analyze the entire codebase and generate a complete professional GitHub
presence that impresses NIT judges. Every file must be accurate to the
actual codebase — no generic templates, no placeholder content.

Files to generate:
  1. README.md          ← Main project documentation (comprehensive)
  2. LICENSE            ← MIT License
  3. CONTRIBUTING.md    ← Contribution guidelines
  4. SECURITY.md        ← Security policy
  5. CODE_OF_CONDUCT.md ← Community standards
  6. .github/
       PULL_REQUEST_TEMPLATE.md
       ISSUE_TEMPLATE/bug_report.md
       ISSUE_TEMPLATE/feature_request.md

---

## 📋 PHASE 0 — CODEBASE ANALYSIS (DO THIS FIRST)

Before writing a single word, read and analyze these files:

### Read package.json files:
  - Root package.json         → get project name, scripts, node version
  - apps/web/package.json     → get Next.js version, all dependencies
  - apps/api/package.json     → get Hono version, all dependencies
  - packages/db/package.json  → get Prisma version

### Read config files:
  - turbo.json               → understand pipeline
  - pnpm-workspace.yaml      → understand monorepo structure
  - apps/web/next.config.js  → understand Next.js config
  - apps/api/tsconfig.json   → understand TS config

### Read visible source files:
  - apps/api/src/features/auth/auth.routes.ts    → list all auth endpoints
  - apps/api/src/features/org/org.routes.ts      → list all org endpoints
  - apps/api/src/features/tasks/tasks.routes.ts  → list all task endpoints
  - apps/api/src/features/auth/auth.errors.ts    → understand error handling
  - apps/api/src/features/tasks/tasks.errors.ts  → understand error handling

### Read web pages:
  - apps/web/src/app/dashboard/page.tsx          → understand dashboard
  - apps/web/src/app/dashboard/board/page.tsx    → understand board view
  - apps/web/src/app/dashboard/calendar/page.tsx → understand calendar
  - apps/web/src/app/dashboard/list/page.tsx     → understand list view
  - apps/web/src/app/dashboard/members/page.tsx  → understand members
  - apps/web/src/app/dashboard/settings/page.tsx → understand settings
  - apps/web/src/app/dashboard/audit/page.tsx    → understand audit log
  - apps/web/src/app/(auth)/login/page.tsx       → understand auth flow
  - apps/web/src/app/(auth)/register/page.tsx    → understand register flow
  - apps/web/src/app/globals.css                 → understand design system

### Read infrastructure files:
  - docker-compose.yaml      → understand deployment architecture
  - apps/web/Dockerfile      → understand web container
  - apps/api/Dockerfile      → understand api container
  - infra/nginx/nginx.conf   → understand reverse proxy (if exists)
  - .env.example             → list all environment variables

### Read dashboard components (visible ones):
  - apps/web/src/app/dashboard/_components/Sidebar.tsx
  - apps/web/src/app/dashboard/_components/TopHeader.tsx
  - apps/web/src/app/dashboard/_components/Toast.tsx
  - apps/web/src/app/dashboard/board/_components/TaskCard.tsx
  - apps/web/src/app/dashboard/board/_components/TaskModal.tsx

### Build these lists from your analysis:
  A. Complete tech stack with exact versions
  B. All API endpoints (from routes files only)
  C. All features and pages (from page.tsx files)
  D. All environment variables (from .env.example)
  E. Docker services and ports
  F. Monorepo packages and their roles

Output full analysis report with all 6 lists above.
Stop. Wait for confirmation before Phase 1.

===PHASE 0 COMPLETE===

---

## 📝 PHASE 1 — README.md

Generate README.md based strictly on Phase 0 analysis.
File location: repo root README.md

### Structure (in this exact order):

---

SECTION 1 — Hero Banner
  - Project name: Task Manager
  - One line tagline: what it does, who it's for
  - Badges row (generate these badge URLs accurately):
      - Node.js version badge
      - Next.js version badge
      - TypeScript badge
      - License: MIT badge
      - Docker badge
      - pnpm badge
      - Turborepo badge
      - Live demo badge linking to Render URL placeholder
  - Screenshot or architecture diagram placeholder
    (write: "<!-- Add screenshot here -->")

---

SECTION 2 — Table of Contents
  Linked TOC to every section below. Clean numbered list.

---

SECTION 3 — Overview
  Write 3-4 paragraphs covering:
  - What Task Manager is (project management SaaS)
  - Who it's built for (teams, organizations)
  - What problem it solves
  - Why this tech stack was chosen
  
  Write this like an engineering blog post introduction.
  Professional. Confident. Not generic.

---

SECTION 4 — Features
  List every feature discovered in Phase 0 analysis.
  Organize into categories:
  
  Core Features:
    - [ ] Feature 1 (from page analysis)
    - [ ] Feature 2
    ...
  
  Authentication & Security:
    - [ ] JWT with refresh token rotation
    - [ ] Role-Based Access Control (RBAC)
    - [ ] Multi-tenant organization support
    - [ ] Audit logging
    ...

  Developer Experience:
    - [ ] Turborepo monorepo
    - [ ] Docker containerized
    - [ ] Type-safe end to end
    ...

---

SECTION 5 — Tech Stack
  Use exact versions from Phase 0 analysis.
  Format as a clean table:

  | Layer | Technology | Version | Purpose |
  |-------|-----------|---------|---------|
  
  Organize rows by:
    Frontend
    Backend
    Database
    Infrastructure
    DevOps
    Monorepo

---

SECTION 6 — Architecture
  Write a detailed architecture section covering:

  6.1 Monorepo Structure
    Show the visible folder tree (ONLY visible files — nothing from .gitignore)
    Explain what each app and package does

  6.2 API Architecture
    Explain the layered architecture:
      Routes → Handlers → Services → Repository → DB
    Explain feature-first folder organization
    List all features and their responsibilities

  6.3 Database Architecture
    Explain Supabase + Prisma setup
    Explain multi-tenant design
    Explain RBAC model
    Mention audit logging

  6.4 Frontend Architecture
    Explain Next.js App Router structure
    Explain route groups ((auth), dashboard)
    Explain component organization (_components pattern)
    List all pages and their purpose

  6.5 Deployment Architecture
    Show this diagram as ASCII art:

    ┌─────────────────────────────────────────────────┐
    │                   Render.com                     │
    │  ┌──────────────┐      ┌──────────────────────┐ │
    │  │  Web Service │      │     API Service       │ │
    │  │  Next.js     │─────▶│     Hono.js           │ │
    │  │  Port: 3000  │      │     Port: 8787        │ │
    │  └──────────────┘      └──────────┬───────────┘ │
    └─────────────────────────────────────────────────┘
                                        │
                              ┌─────────▼──────────┐
                              │   Supabase Cloud    │
                              │   PostgreSQL + RLS  │
                              └─────────────────────┘
                                        
    ┌─────────────────────────────────────────────────┐
    │                  UptimeRobot                     │
    │  Pings /health every 5 min → zero downtime      │
    └─────────────────────────────────────────────────┘

---

SECTION 7 — API Reference
  Generate from routes files found in Phase 0.
  Format:

  ### Authentication
  | Method | Endpoint | Description | Auth Required |
  |--------|----------|-------------|---------------|

  ### Organizations
  | Method | Endpoint | Description | Auth Required |

  ### Tasks
  | Method | Endpoint | Description | Auth Required |

  Base URL: https://task-manager-api.onrender.com/api/v1

---

SECTION 8 — Getting Started

  8.1 Prerequisites
    List exact versions needed:
    - Node.js version (from package.json engines)
    - pnpm version
    - Docker + Docker Compose
    - Git

  8.2 Clone & Install
```bash
    git clone https://github.com/YOUR_USERNAME/task-manager.git
    cd task-manager
    pnpm install
```

  8.3 Environment Setup
```bash
    cp .env.example .env
    # Fill in your values — see Environment Variables section
```

  8.4 Database Setup
```bash
    # Run Prisma migrations
    pnpm --filter db migrate deploy
    
    # Generate Prisma client
    pnpm --filter db generate
```

  8.5 Run with Docker (Recommended)
```bash
    # Build and start all services
    docker-compose up --build
    
    # Access the app
    # Web: http://localhost:3000
    # API: http://localhost:8787
```

  8.6 Run without Docker (Development)
```bash
    # Start all apps in parallel
    pnpm dev
    
    # Or start individually
    pnpm --filter web dev
    pnpm --filter api dev
```

---

SECTION 9 — Environment Variables
  Generate from .env.example analysis.
  Format as table:

  | Variable | Service | Required | Description | Example |
  |----------|---------|----------|-------------|---------|

  Group by:
    Database
    Authentication
    API Config
    Web Config

---

SECTION 10 — Deployment

  10.1 Deploy to Render.com (Live Demo)
    Step by step from docker-compose to live URL.
    Include the keep-alive UptimeRobot setup.

  10.2 Environment Variables on Render
    What to set in each service dashboard.

  10.3 Database Migration on Deploy
    How to run migrations against Supabase on first deploy.

---

SECTION 11 — Project Structure
  Show ONLY the visible public folder tree.
  Never reveal hidden files.
  Annotate every folder and file with its purpose.

---

SECTION 12 — Scripts Reference
  List every script from all package.json files.
  Format as table:

  | Command | Description |
  |---------|-------------|
  | pnpm dev | Start all apps in development |
  | pnpm build | Build all apps |
  ...

---

SECTION 13 — Contributing
  Brief section linking to CONTRIBUTING.md

---

SECTION 14 — License
  MIT License — link to LICENSE file

---

SECTION 15 — Acknowledgements
  - Built with Next.js, Hono.js, Prisma, Supabase
  - Deployed on Render.com
  - Monitored by UptimeRobot
  - Developed as part of NIT submission

---

README RULES:
  - Every technical claim must be verified against Phase 0 analysis
  - Never mention .agents/ folder
  - Never mention internal Docs/ folder
  - Never reference hidden files
  - Never use placeholder content — everything must be real
  - Use real badge URLs from shields.io
  - Write in confident, professional engineering voice
  - No spelling errors
  - All code blocks must have correct language tags
  - Table of contents links must work

Output in sections of max 150 lines. Split if needed.
Stop after README.md. Wait for confirmation before Phase 2.

===PHASE 1 COMPLETE===

---

## 📝 PHASE 2 — LICENSE

Generate MIT License file.
File location: repo root LICENSE

Content:
  MIT License
  
  Copyright (c) 2026 [Your Full Name]
  
  Full standard MIT license text — complete, unmodified.

===PHASE 2 COMPLETE===

---

## 📝 PHASE 3 — CONTRIBUTING.md

Generate CONTRIBUTING.md at repo root.

Cover:
  1. Welcome message
  2. Code of Conduct reference
  3. How to report bugs (link to issue template)
  4. How to request features (link to issue template)
  5. Development setup (reference README getting started)
  6. Branch naming convention:
       feature/description
       fix/description
       chore/description
       docs/description
  7. Commit message convention (Conventional Commits):
       feat: add task filtering
       fix: resolve auth token expiry
       chore: update dependencies
       docs: update README
  8. Pull request process:
       - Fork the repo
       - Create feature branch
       - Make changes
       - Run pnpm build to verify
       - Submit PR with description
  9. Code style rules (reference the naming conventions)
  10. What NOT to submit:
       - Changes to .env
       - Secrets or API keys
       - node_modules
       - Build outputs

===PHASE 3 COMPLETE===

---

## 📝 PHASE 4 — SECURITY.md

Generate SECURITY.md at repo root.

Cover:
  1. Supported versions table
  2. How to report a vulnerability:
       - DO NOT open a public GitHub issue
       - Email: [your email]
       - Include: description, steps to reproduce, impact
       - Response time: within 48 hours
  3. Security measures implemented in this project:
       - JWT with refresh token rotation
       - HttpOnly + SameSite cookies
       - RBAC with least privilege
       - Zod validation on all inputs
       - Rate limiting
       - Secure headers middleware
       - Audit logging
       - No secrets in codebase
       - Environment variables only
  4. Out of scope:
       - Issues in node_modules dependencies
       - Issues in Supabase infrastructure

===PHASE 4 COMPLETE===

---

## 📝 PHASE 5 — CODE_OF_CONDUCT.md

Generate CODE_OF_CONDUCT.md at repo root.
Use Contributor Covenant 2.1 standard — full text.
Add project-specific enforcement contact email.

===PHASE 5 COMPLETE===

---

## 📝 PHASE 6 — GitHub Templates

### .github/PULL_REQUEST_TEMPLATE.md
Sections:
  ## Description
  Brief description of changes.

  ## Type of Change
  - [ ] Bug fix
  - [ ] New feature
  - [ ] Breaking change
  - [ ] Documentation update

  ## How Has This Been Tested?
  Describe tests run.

  ## Checklist
  - [ ] My code follows the project naming conventions
  - [ ] I have run pnpm build successfully
  - [ ] I have not committed any .env files
  - [ ] I have not committed node_modules or build outputs
  - [ ] I have updated documentation if needed
  - [ ] No hardcoded secrets in my changes

### .github/ISSUE_TEMPLATE/bug_report.md
Sections:
  name: Bug Report
  about: Report a bug
  labels: bug

  ## Bug Description
  ## Steps to Reproduce
  ## Expected Behavior
  ## Actual Behavior
  ## Screenshots (if any)
  ## Environment:
    - OS:
    - Browser:
    - Node version:
    - Docker version:
  ## Additional Context

### .github/ISSUE_TEMPLATE/feature_request.md
Sections:
  name: Feature Request
  about: Suggest a new feature
  labels: enhancement

  ## Problem Statement
  ## Proposed Solution
  ## Alternatives Considered
  ## Additional Context

===PHASE 6 COMPLETE===

---

## 📝 PHASE 7 — FINAL VERIFICATION

After all files are generated:

1. Read every generated file
2. Verify no hidden files are referenced:
   - No mention of .agents/
   - No mention of Docs/
   - No mention of service files
   - No mention of schema.prisma
   - No mention of migrations
3. Verify all technical claims match Phase 0 analysis
4. Verify all badge URLs are valid shields.io format
5. Verify all internal links in README work
6. Verify MIT license has correct year (2026)
7. Verify .github/ templates are properly formatted

Output final file list:
  README.md ✅
  LICENSE ✅
  CONTRIBUTING.md ✅
  SECURITY.md ✅
  CODE_OF_CONDUCT.md ✅
  .github/PULL_REQUEST_TEMPLATE.md ✅
  .github/ISSUE_TEMPLATE/bug_report.md ✅
  .github/ISSUE_TEMPLATE/feature_request.md ✅

===PHASE 7 COMPLETE — ALL GITHUB FILES READY===

---

## 🚫 HARD RULES FOR THIS ENTIRE TASK

| # | Rule |
|---|------|
| 1 | Phase 0 analysis is mandatory — never skip it |
| 2 | Every technical claim must come from actual file analysis |
| 3 | Never mention .agents/ anywhere in any file |
| 4 | Never mention Docs/ anywhere in any file |
| 5 | Never reference hidden files (services, schema, migrations) |
| 6 | Never use placeholder content — everything must be real |
| 7 | Never exceed 150 lines per output block |
| 8 | Complete exactly one phase per turn |
| 9 | Always output PHASE COMPLETE before stopping |
| 10 | MIT License year must be 2026 |
| 11 | Badge URLs must be real shields.io format |
| 12 | Folder tree must show only publicly visible files |
| 13 | API reference must come from routes files only |
| 14 | Never write generic README content — everything project-specific |