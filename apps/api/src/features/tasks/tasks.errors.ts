// Tasks-specific error classes and constants

export class TaskNotFoundError extends Error {
  readonly code = 'TASK_NOT_FOUND'
  constructor(id: string) {
    super(`Task '${id}' not found or has been deleted`)
  }
}

export class TaskForbiddenError extends Error {
  readonly code = 'TASK_FORBIDDEN'
  constructor(action: string) {
    super(`You cannot ${action} tasks you did not create`)
  }
}

export class TaskVersionConflictError extends Error {
  readonly code = 'TASK_VERSION_CONFLICT'
  constructor() {
    super('Task was modified by another user. Please refresh and retry.')
  }
}

export class CrossTenantAccessError extends Error {
  readonly code = 'CROSS_TENANT_ACCESS'
  constructor() {
    super('Access denied: task does not belong to your organization')
  }
}
