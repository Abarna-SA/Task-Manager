// Task routes — CRUD with tenant isolation, RBAC via TaskPolicy, and audit context
import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { authMiddleware, type AuthPayload } from '../../shared/middleware/auth.middleware.js'
import { tenantTaskGuard } from '../../shared/middleware/tenant.middleware.js'
import { requireRole } from '../../shared/middleware/rbac.middleware.js'
import { TaskPolicy } from './tasks.policy.js'
import { createTaskSchema, updateTaskSchema, listTasksSchema } from './tasks.validators.js'
import * as TaskService from './tasks.service.js'
import * as OrgService from '../org/org.service.js'
import { getTaskAuditLogs } from '../../shared/audit/audit.service.js'
import type { Task } from '@prisma/client'

export const tasks = new Hono<{ Variables: { user: AuthPayload; task: Task } }>()

tasks.use('*', authMiddleware)

function getCtx(c: any): TaskService.RequestContext {
  return {
    ipAddress: c.req.header('x-forwarded-for')?.split(',')[0] ?? c.req.header('x-real-ip'),
    userAgent: c.req.header('user-agent')
  }
}

// GET /tasks/members — org member list for assignee dropdown (any authenticated member)
tasks.get('/members', async (c) => {
  const user = c.get('user')
  const members = await OrgService.listMembersForDropdown(user.orgId)
  return c.json({ data: members })
})

// GET /tasks — list (admin sees all, member sees created + assigned)
tasks.get('/', zValidator('query', listTasksSchema), async (c) => {
  const user  = c.get('user')
  const query = c.req.valid('query')
  return c.json(await TaskService.listTasks(user.orgId, user.userId, user.role, query))
})

// POST /tasks — create (any authenticated user)
tasks.post('/', zValidator('json', createTaskSchema), async (c) => {
  const user  = c.get('user')
  const input = c.req.valid('json')
  const task  = await TaskService.createTask(user.orgId, user.userId, input, getCtx(c))
  return c.json({ data: task }, 201)
})

// GET /tasks/:id — fetch single (tenant-checked)
tasks.get('/:id', tenantTaskGuard, async (c) => {
  return c.json({ data: c.get('task') })
})

// PATCH /tasks/:id — update (admin: any task, member: own only — via TaskPolicy)
tasks.patch('/:id', tenantTaskGuard, zValidator('json', updateTaskSchema), async (c) => {
  const user = c.get('user')
  const task = c.get('task')

  if (!TaskPolicy.canUpdate({ userId: user.userId, role: user.role }, task)) {
    return c.json({ error: { code: 'FORBIDDEN', message: 'You can only edit tasks you created' } }, 403)
  }

  const input   = c.req.valid('json')
  const updated = await TaskService.updateTask(c.req.param('id'), user.orgId, user.userId, input, getCtx(c))
  return c.json({ data: updated })
})

// DELETE /tasks/:id — soft delete (admin: any task, member: own only — via TaskPolicy)
tasks.delete('/:id', tenantTaskGuard, async (c) => {
  const user = c.get('user')
  const task = c.get('task')

  if (!TaskPolicy.canDelete({ userId: user.userId, role: user.role }, task)) {
    return c.json({ error: { code: 'FORBIDDEN', message: 'You can only delete tasks you created' } }, 403)
  }

  await TaskService.deleteTask(c.req.param('id')!, user.orgId, user.userId, getCtx(c))
  return c.json({ data: { success: true } })
})

// GET /tasks/:id/logs — audit trail: ADMIN sees all, MEMBER sees own tasks (created or assigned)
tasks.get('/:id/logs', tenantTaskGuard, async (c) => {
  const user = c.get('user')
  const task = c.get('task')

  // Apply the same ownership rule as canUpdate — creator, assignee, or admin
  if (!TaskPolicy.canUpdate({ userId: user.userId, role: user.role }, task)) {
    return c.json({ error: { code: 'FORBIDDEN', message: 'You can only view logs for your own tasks' } }, 403)
  }

  const page  = Number(c.req.query('page')  ?? 1)
  const limit = Number(c.req.query('limit') ?? 50)
  return c.json(await getTaskAuditLogs(c.req.param('id')!, user.orgId, page, limit))
})

