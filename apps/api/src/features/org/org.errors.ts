// Org-specific error classes and constants

export class MemberAlreadyExistsError extends Error {
  readonly code = 'MEMBER_EXISTS'
  constructor(email: string) {
    super(`User '${email}' already belongs to this organization`)
  }
}

export class MemberNotFoundError extends Error {
  readonly code = 'MEMBER_NOT_FOUND'
  constructor() {
    super('Member not found')
  }
}

export class SelfRoleChangeError extends Error {
  readonly code = 'SELF_ROLE_CHANGE'
  constructor() {
    super('You cannot change your own role')
  }
}

export class SelfRemovalError extends Error {
  readonly code = 'SELF_REMOVAL'
  constructor() {
    super('You cannot remove yourself from the organization')
  }
}
