// Auth-specific error classes and constants

export class InvalidCredentialsError extends Error {
  readonly code = 'INVALID_CREDENTIALS'
  constructor() {
    super('Invalid credentials')
  }
}

export class RefreshTokenReuseError extends Error {
  readonly code = 'TOKEN_REUSE'
  constructor() {
    super('Refresh token reuse detected. All sessions revoked.')
  }
}

export class RefreshTokenExpiredError extends Error {
  readonly code = 'TOKEN_EXPIRED'
  constructor() {
    super('Refresh token expired')
  }
}

export class OrgSlugTakenError extends Error {
  readonly code = 'SLUG_TAKEN'
  constructor(slug: string) {
    super(`Organization slug '${slug}' is already taken`)
  }
}
