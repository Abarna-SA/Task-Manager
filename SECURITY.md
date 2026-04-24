# Security Policy

## Supported Versions

| Version | Supported |
|---|---|
| `main` (latest) | ✅ Active |
| Older branches | ❌ No security patches |

---

## Reporting a Vulnerability

**Do NOT open a public GitHub issue for security vulnerabilities.** Public disclosure before a fix is available puts all users at risk.

To report a vulnerability:

1. Email the maintainers at: **security@[your-domain].com**
2. Include in your report:
   - A clear description of the vulnerability
   - Exact steps to reproduce the issue
   - The potential impact and attack surface
   - Any proof-of-concept code (if applicable)
3. You will receive an acknowledgement within **48 hours**.
4. We will investigate, develop a fix, and coordinate disclosure with you.
5. We will credit you in the release notes unless you prefer to remain anonymous.

---

## Security Measures Implemented

This project was designed with security as a first-class concern. The following controls are in place:

### Authentication
- **JWT Access Tokens** — Short-lived (15 minutes), signed with a dedicated secret, stored in memory only (never localStorage)
- **Refresh Token Rotation** — Every refresh invalidates the old token and issues a new one; reuse detection is possible
- **HttpOnly + SameSite=Strict Cookies** — Refresh tokens are inaccessible to JavaScript and protected against CSRF
- **Session Revocation** — Logout explicitly invalidates the refresh token server-side; stolen tokens cannot be reused after logout

### Authorisation
- **Role-Based Access Control (RBAC)** — `ADMIN` and `MEMBER` roles enforced at the middleware and service layer
- **Object-level authorisation (TaskPolicy)** — Members can only mutate tasks they created; policy is enforced server-side, not just in the UI
- **Tenant isolation** — Every database query is scoped to `orgId`; cross-tenant data access is structurally impossible

### Input Validation
- **Zod schemas on every endpoint** — All request bodies and query parameters are schema-validated before reaching business logic
- **Strict TypeScript** — Type errors surface at compile time, not runtime

### Rate Limiting
- **Nginx-level rate limiting** — Auth endpoints: 10 req/min; general API: 120 req/min
- **Application-level rate limiting** — `hono-rate-limiter` provides a second layer of protection

### Network & Transport
- **Nginx reverse proxy** — Internal services are not exposed directly; all traffic routes through the proxy
- **Security headers** — `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`
- **TLS in production** — Enforced at the Render.com platform layer

### Secrets & Configuration
- **No hardcoded secrets** — All sensitive values are loaded from environment variables
- **`.env` in `.gitignore`** — Environment files are never committed
- **Passwords hashed with bcryptjs** — Never stored in plaintext

### Audit & Visibility
- **Immutable audit log** — Every task mutation records actor identity, IP address, user-agent, and a before/after JSON diff
- **Structured error responses** — Internal error details are never exposed to clients

---

## Out of Scope

The following are not covered by this security policy:

- Vulnerabilities in `node_modules` dependencies (report to the upstream package maintainer)
- Issues in Supabase's managed infrastructure (report to Supabase directly)
- Social engineering attacks against project maintainers
- Denial-of-service attacks against the live demo deployment
