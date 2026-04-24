// Org management routes — all DB operations delegated to OrgService
import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { authMiddleware, type AuthPayload } from '../../shared/middleware/auth.middleware.js'
import { requireRole } from '../../shared/middleware/rbac.middleware.js'
import { addMemberSchema, changeRoleSchema, updateOrgSchema, changePasswordSchema } from './org.validators.js'
import * as OrgService from './org.service.js'
import { getOrgAuditLogs } from '../../shared/audit/audit.service.js'

export const org = new Hono<{ Variables: { user: AuthPayload } }>()

// Auth required for every org route
org.use('*', authMiddleware)

// ── ADMIN-only routes (member management + settings) ─────────────────────────

// GET /org/members — list all active members (paginated)
org.get('/members', requireRole('ADMIN'), async (c) => {
  const user = c.get('user')
  const page = Number(c.req.query('page') ?? 1)
  const limit = Number(c.req.query('limit') ?? 50)
  return c.json(await OrgService.listMembers(user.orgId, page, limit))
})

// POST /org/members — add new member
org.post('/members', requireRole('ADMIN'), zValidator('json', addMemberSchema), async (c) => {
  const user  = c.get('user')
  const input = c.req.valid('json')
  const member = await OrgService.addMember(user.orgId, user.userId, input.email, input.password, input.role, input.name)
  return c.json({ data: member }, 201)
})

// PATCH /org/members/:userId — change member role
org.patch('/members/:userId', requireRole('ADMIN'), zValidator('json', changeRoleSchema), async (c) => {
  const user     = c.get('user')
  const targetId = c.req.param('userId')
  const { role } = c.req.valid('json')
  const updated  = await OrgService.changeMemberRole(user.orgId, user.userId, targetId!, role)
  return c.json({ data: updated })
})

// DELETE /org/members/:userId — soft-remove member from org
org.delete('/members/:userId', requireRole('ADMIN'), async (c) => {
  const user     = c.get('user')
  const targetId = c.req.param('userId')
  await OrgService.removeMember(user.orgId!, user.userId!, targetId!)
  return c.json({ data: { success: true } })
})

// GET /org/settings — fetch org name/slug/plan for settings panel
org.get('/settings', requireRole('ADMIN'), async (c) => {
  const user = c.get('user')
  const data = await OrgService.getOrgSettings(user.orgId)
  return c.json({ data })
})

// PATCH /org/settings — update org name (ADMIN only)
org.patch('/settings', requireRole('ADMIN'), zValidator('json', updateOrgSchema), async (c) => {
  const user  = c.get('user')
  const { name } = c.req.valid('json')
  const data  = await OrgService.updateOrgName(user.orgId, user.userId, name)
  return c.json({ data })
})

// ── Member-accessible routes ──────────────────────────────────────────────────

// GET /org/audit — org-wide audit: ADMIN sees all events; MEMBER sees only their own task events
org.get('/audit', async (c) => {
  const user  = c.get('user')
  const page  = Number(c.req.query('page')  ?? 1)
  const limit = Number(c.req.query('limit') ?? 50)

  if (user.role === 'ADMIN') {
    // Full org-wide audit log
    return c.json(await getOrgAuditLogs(user.orgId, page, limit))
  }

  // MEMBER: scoped to tasks they created or are assigned to
  return c.json(await getOrgAuditLogs(user.orgId, page, limit, user.userId))
})

// PATCH /org/me/password — change own password (any authenticated org member)
org.patch('/me/password', zValidator('json', changePasswordSchema), async (c) => {
  const user = c.get('user')
  const { currentPassword, newPassword } = c.req.valid('json')
  await OrgService.changePassword(user.orgId, user.userId, currentPassword, newPassword)
  return c.json({ data: { success: true } })
})
