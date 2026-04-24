// Auth routes — register, login, refresh, logout, Google OAuth
import { Hono } from 'hono'
import { setCookie, getCookie, deleteCookie } from 'hono/cookie'
import { zValidator } from '@hono/zod-validator'
import { registerSchema, loginSchema } from './auth.validators.js'
import {
  registerOrgAndAdmin, loginUser, findOrCreateOAuthUser,
  rotateRefreshToken, revokeRefreshToken
} from './auth.service.js'
import { env } from '../../env.js'
import { db } from '../../shared/db/client.js'

export const auth = new Hono()

const COOKIE_OPTS = {
  httpOnly:  true,
  secure:    env.NODE_ENV === 'production',
  sameSite:  (env.NODE_ENV === 'production' ? 'None' : 'Lax') as 'None' | 'Lax',
  path:      '/api/v1/auth',
  maxAge:    60 * 60 * 24 * 7  // 7 days
}

function getCtx(c: any) {
  return {
    ipAddress: c.req.header('x-forwarded-for')?.split(',')[0] ?? c.req.header('x-real-ip'),
    userAgent: c.req.header('user-agent')
  }
}

// POST /auth/register — create org + admin user
auth.post('/register', zValidator('json', registerSchema), async (c) => {
  const input  = c.req.valid('json')
  const result = await registerOrgAndAdmin(input, getCtx(c))
  setCookie(c, 'refresh_token', result.refreshToken, COOKIE_OPTS)
  return c.json({ data: { org: result.org, accessToken: result.accessToken } }, 201)
})

// GET /auth/check-slug?slug=xxx — check if an org slug is available (public, no auth)
auth.get('/check-slug', async (c) => {
  const slug = c.req.query('slug')?.trim().toLowerCase()
  if (!slug || slug.length < 2 || !/^[a-z0-9-]+$/.test(slug)) {
    return c.json({ data: { available: false, reason: 'invalid' } })
  }
  const existing = await db.organization.findUnique({
    where: { slug }, select: { id: true }
  })
  return c.json({ data: { available: !existing, slug } })
})


// POST /auth/login — email + password → access token (refresh in cookie)
auth.post('/login', zValidator('json', loginSchema), async (c) => {
  const input  = c.req.valid('json')
  const tokens = await loginUser(input, getCtx(c))
  setCookie(c, 'refresh_token', tokens.refreshToken, COOKIE_OPTS)
  return c.json({ data: { accessToken: tokens.accessToken } })
})

// POST /auth/refresh — rotate refresh token (reads from HttpOnly cookie)
auth.post('/refresh', async (c) => {
  const rawToken = getCookie(c, 'refresh_token')
  if (!rawToken) return c.json({ error: { code: 'UNAUTHORIZED', message: 'No refresh token' } }, 401)

  try {
    const tokens = await rotateRefreshToken(rawToken, getCtx(c))
    setCookie(c, 'refresh_token', tokens.refreshToken, COOKIE_OPTS)
    return c.json({ data: { accessToken: tokens.accessToken } })
  } catch (err: any) {
    deleteCookie(c, 'refresh_token', { path: '/api/v1/auth' })
    return c.json({ error: { code: 'UNAUTHORIZED', message: err.message } }, 401)
  }
})

// POST /auth/logout — revoke session
auth.post('/logout', async (c) => {
  const rawToken = getCookie(c, 'refresh_token')
  if (rawToken) await revokeRefreshToken(rawToken)
  deleteCookie(c, 'refresh_token', { path: '/api/v1/auth' })
  return c.body(null, 204)
})

// GET /auth/google — redirect to Google OAuth consent screen
auth.get('/google', (c) => {
  const params = new URLSearchParams({
    client_id:     env.GOOGLE_CLIENT_ID,
    redirect_uri:  env.GOOGLE_REDIRECT_URI,
    response_type: 'code',
    scope:         'openid email profile',
    access_type:   'offline',
    prompt:        'select_account'
  })
  return c.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`)
})

// GET /auth/google/callback — exchange code, set cookie, redirect with access token only
auth.get('/google/callback', async (c) => {
  const code = c.req.query('code')
  if (!code) return c.json({ error: 'No authorization code provided' }, 400)

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method:  'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body:    new URLSearchParams({
      code, grant_type: 'authorization_code',
      client_id:     env.GOOGLE_CLIENT_ID,
      client_secret: env.GOOGLE_CLIENT_SECRET,
      redirect_uri:  env.GOOGLE_REDIRECT_URI
    })
  })

  const tokenData = await tokenRes.json() as any
  if (!tokenData.access_token) return c.json({ error: 'Google token exchange failed' }, 400)

  const userRes    = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
    headers: { Authorization: `Bearer ${tokenData.access_token}` }
  })
  const googleUser = await userRes.json() as { id: string; email: string; name: string }

  const tokens = await findOrCreateOAuthUser('google', googleUser.id, googleUser.email, googleUser.name, getCtx(c))

  // Refresh in HttpOnly cookie; access token passed to frontend for org-scoped redirect
  setCookie(c, 'refresh_token', tokens.refreshToken, COOKIE_OPTS)
  // Frontend /auth/callback will decode orgSlug from the JWT and redirect to /{orgSlug}/dashboard
  return c.redirect(`${env.FRONTEND_URL}/auth/callback?token=${tokens.accessToken}`)

})

