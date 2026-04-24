'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { api, tokenStore, decodeToken } from '@/lib/api-client'

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000'

// Password strength scorer
function scorePassword(pw: string): { score: number; label: string; cls: string } {
  let score = 0
  if (pw.length >= 8)  score++
  if (pw.length >= 12) score++
  if (/[A-Z]/.test(pw)) score++
  if (/[0-9]/.test(pw)) score++
  if (/[^A-Za-z0-9]/.test(pw)) score++
  if (score <= 2) return { score, label: 'Weak',   cls: 'weak'   }
  if (score <= 3) return { score, label: 'Fair',   cls: 'fair'   }
                  return { score, label: 'Strong', cls: 'strong' }
}

function StrengthMeter({ password }: { password: string }) {
  if (!password) return null
  const { score, label, cls } = scorePassword(password)
  const bars = [1, 2, 3, 4, 5]
  const activeClass =
    cls === 'weak' ? 'active-weak' : cls === 'fair' ? 'active-fair' : 'active-strong'
  return (
    <div className="pw-strength">
      <div className="pw-strength-bars">
        {bars.map(b => (
          <div
            key={b}
            className={`pw-strength-bar${b <= score ? ` ${activeClass}` : ''}`}
          />
        ))}
      </div>
      <span className={`pw-strength-label ${cls}`}>{label} password</span>
    </div>
  )
}

export default function LoginPage() {
  const router = useRouter()
  const [form, setForm]       = useState({ orgSlug: '', email: '', password: '' })
  const [error, setError]     = useState('')
  const [loading, setLoading] = useState(false)
  const [showPw, setShowPw]   = useState(false)

  useEffect(() => {
    const token = tokenStore.get()
    if (token) {
      const claims = decodeToken(token)
      router.replace(claims?.orgSlug ? `/${claims.orgSlug}/dashboard` : '/login')
    }
  }, [])

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(p => ({ ...p, [k]: e.target.value }))

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.orgSlug.trim()) { setError('Enter your workspace slug'); return }
    setError('')
    setLoading(true)
    try {
      const res    = await api.auth.login(form)
      tokenStore.set(res.data.accessToken)
      const claims = decodeToken(res.data.accessToken)
      router.push(claims?.orgSlug ? `/${claims.orgSlug}/dashboard` : '/dashboard')
    } catch (err: any) {
      setError(err.message ?? 'Invalid credentials')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-split">
      {/* ── Left branding panel ── */}
      <div className="auth-left">
        <div className="auth-left-brand">
          <div className="auth-brand-icon">
            <span className="icon" style={{ color: '#fff', fontSize: 22 }}>task_alt</span>
          </div>
          <span className="auth-brand-name">Task Manager</span>
        </div>

        <div className="auth-left-content">
          <h2 className="auth-left-headline">
            The workspace your<br />team <span>actually uses</span>
          </h2>
          <p className="auth-left-sub">
            Multi-tenant task management with real-time audit logs,
            RBAC, and zero-friction collaboration.
          </p>
          <div className="auth-features">
            {[
              { icon: 'shield_lock',    title: 'Enterprise-grade security', desc: 'JWT rotation, HttpOnly cookies, bcrypt hashing' },
              { icon: 'groups',         title: 'Multi-tenant isolation',    desc: 'Each org is fully isolated at the database level' },
              { icon: 'manage_history', title: 'Full audit trail',          desc: 'Every action logged with user, IP, and diff' },
            ].map(f => (
              <div className="auth-feature" key={f.icon}>
                <div className="auth-feature-icon">
                  <span className="icon">{f.icon}</span>
                </div>
                <div className="auth-feature-text">
                  <span className="auth-feature-title">{f.title}</span>
                  <span className="auth-feature-desc">{f.desc}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Floating decoration */}
        <div className="auth-deco">
          <div className="auth-deco-row">
            <div className="auth-deco-dot" style={{ background: '#10b981' }} />
            <div className="auth-deco-line" />
          </div>
          <div className="auth-deco-row">
            <div className="auth-deco-dot" style={{ background: '#6366f1' }} />
            <div className="auth-deco-line short" />
          </div>
          <div className="auth-deco-bar">
            <span className="icon">bar_chart</span>
          </div>
        </div>

        <div className="auth-left-footer">
          <div className="auth-stats">
            {[['99.9%','Uptime'],['<50ms','API Latency'],['SOC2','Compliant']].map(([v,l]) => (
              <div key={l}>
                <div className="auth-stat-value">{v}</div>
                <div className="auth-stat-label">{l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Right form panel ── */}
      <div className="auth-right">
        <div className="auth-form-wrap">
          <div className="auth-form-header">
            <h1 className="auth-form-title">Welcome back</h1>
            <p className="auth-form-sub">
              New to Task Manager?{' '}
              <Link id="link-register" href="/register">Create a workspace</Link>
            </p>
          </div>

          {/* Google OAuth */}
          <a
            id="btn-google-login"
            href={`${API_URL}/api/v1/auth/google`}
            className="auth-google-btn"
          >
            <svg width="18" height="18" viewBox="0 0 18 18">
              <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"/>
              <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.258c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332C2.438 15.983 5.482 18 9 18z"/>
              <path fill="#FBBC05" d="M3.964 10.707c-.18-.54-.282-1.117-.282-1.707s.102-1.167.282-1.707V4.961H.957C.347 6.175 0 7.55 0 9s.348 2.825.957 4.039l3.007-2.332z"/>
              <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0 5.482 0 2.438 2.017.957 4.961L3.964 7.293C4.672 5.163 6.656 3.58 9 3.58z"/>
            </svg>
            Continue with Google
          </a>

          <div className="auth-divider">OR</div>

          {error && (
            <div className="auth-error">
              <span className="icon">error</span>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Workspace slug — URL-bar style */}
            <div className="field-group">
              <label className="field-label" htmlFor="input-org-slug">
                Workspace
              </label>
              <div className="slug-bar">
                <span className="slug-prefix">taskmanager.app/</span>
                <input
                  id="input-org-slug"
                  value={form.orgSlug}
                  onChange={set('orgSlug')}
                  placeholder="your-org-slug"
                  required
                  autoComplete="organization"
                  autoFocus
                  spellCheck={false}
                />
              </div>
              {form.orgSlug && (
                <div className="slug-preview">
                  <span className="icon">link</span>
                  <span className="slug-preview-text">taskmanager.app/{form.orgSlug}</span>
                </div>
              )}
            </div>

            {/* Email */}
            <div className="field-group">
              <label className="field-label" htmlFor="input-email">Email</label>
              <div className="input-icon-wrap">
                <span className="icon">mail</span>
                <input
                  id="input-email"
                  type="email"
                  value={form.email}
                  onChange={set('email')}
                  placeholder="you@org.com"
                  required
                  autoComplete="email"
                />
              </div>
            </div>

            {/* Password */}
            <div className="field-group">
              <label className="field-label" htmlFor="input-password">
                Password
                <Link id="link-forgot" href="#" className="field-label-right">Forgot password?</Link>
              </label>
              <div className="pw-wrap">
                <input
                  id="input-password"
                  type={showPw ? 'text' : 'password'}
                  value={form.password}
                  onChange={set('password')}
                  placeholder="••••••••"
                  required
                  autoComplete="current-password"
                />
                <button type="button" className="pw-toggle" onClick={() => setShowPw(p => !p)} tabIndex={-1}>
                  <span className="icon">{showPw ? 'visibility_off' : 'visibility'}</span>
                </button>
              </div>
            </div>

            <button id="btn-login" type="submit" disabled={loading} className="auth-submit">
              {loading ? <><div className="btn-spinner" /> Signing in…</> : <>Sign In <span className="icon">arrow_forward</span></>}
            </button>
          </form>

          <div className="auth-switch">
            No account?{' '}
            <Link href="/register">Create your workspace →</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
