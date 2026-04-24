'use client'
import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { api, tokenStore, decodeToken } from '@/lib/api-client'

// ── Password strength scorer ───────────────────────────────────────────────────
function scorePassword(pw: string): { score: number; label: string; cls: string } {
  let score = 0
  if (pw.length >= 8)          score++
  if (pw.length >= 12)         score++
  if (/[A-Z]/.test(pw))       score++
  if (/[0-9]/.test(pw))       score++
  if (/[^A-Za-z0-9]/.test(pw)) score++
  if (score <= 2) return { score, label: 'Weak',   cls: 'weak'   }
  if (score <= 3) return { score, label: 'Fair',   cls: 'fair'   }
                  return { score, label: 'Strong', cls: 'strong' }
}

function StrengthMeter({ password }: { password: string }) {
  if (!password) return null
  const { score, label, cls } = scorePassword(password)
  const activeClass = cls === 'weak' ? 'active-weak' : cls === 'fair' ? 'active-fair' : 'active-strong'
  return (
    <div className="pw-strength">
      <div className="pw-strength-bars">
        {[1, 2, 3, 4, 5].map(b => (
          <div key={b} className={`pw-strength-bar${b <= score ? ` ${activeClass}` : ''}`} />
        ))}
      </div>
      <span className={`pw-strength-label ${cls}`}>{label} password</span>
    </div>
  )
}

// ── Slug helpers ───────────────────────────────────────────────────────────────
function toSlug(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

type SlugState = 'idle' | 'checking' | 'available' | 'taken' | 'invalid'

// ── Register page ──────────────────────────────────────────────────────────────
export default function RegisterPage() {
  const router = useRouter()

  const [form, setForm] = useState({
    orgName: '', orgSlug: '', email: '', password: '', confirm: ''
  })
  const [slugEdited,  setSlugEdited]  = useState(false)
  const [slugState,   setSlugState]   = useState<SlugState>('idle')
  const [error,       setError]       = useState('')
  const [loading,     setLoading]     = useState(false)
  const [showPw,      setShowPw]      = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [agreed,      setAgreed]      = useState(false)

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // ── Auto-generate slug from org name ────────────────────────────────────────
  function handleOrgName(e: React.ChangeEvent<HTMLInputElement>) {
    const name = e.target.value
    setForm(p => ({
      ...p,
      orgName: name,
      orgSlug: slugEdited ? p.orgSlug : toSlug(name)
    }))
  }

  function handleSlug(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '')
    setSlugEdited(true)
    setForm(p => ({ ...p, orgSlug: val }))
  }

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(p => ({ ...p, [k]: e.target.value }))

  // ── Debounced slug availability check ───────────────────────────────────────
  useEffect(() => {
    const slug = form.orgSlug.trim()

    if (!slug || slug.length < 2) {
      setSlugState('idle')
      return
    }
    if (!/^[a-z0-9-]+$/.test(slug)) {
      setSlugState('invalid')
      return
    }

    setSlugState('checking')

    if (debounceRef.current) clearTimeout(debounceRef.current)

    debounceRef.current = setTimeout(async () => {
      try {
        const res = await api.auth.checkSlug(slug)
        setSlugState(res.data.available ? 'available' : 'taken')
      } catch {
        setSlugState('idle')  // network error — don't block the user
      }
    }, 450)

    return () => { if (debounceRef.current) clearTimeout(debounceRef.current) }
  }, [form.orgSlug])

  // ── Submit ───────────────────────────────────────────────────────────────────
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (form.orgSlug.length < 2)          { setError('Workspace slug must be at least 2 characters'); return }
    if (slugState === 'taken')             { setError('That workspace URL is already taken'); return }
    if (slugState === 'checking')          { setError('Still checking availability — please wait'); return }
    if (form.password !== form.confirm)    { setError('Passwords do not match'); return }
    if (scorePassword(form.password).cls === 'weak') {
      setError('Please use a stronger password (8+ chars, uppercase, number)'); return
    }
    if (!agreed) { setError('You must accept the terms to continue'); return }

    setLoading(true)
    try {
      const res    = await api.auth.register({
        orgName: form.orgName, orgSlug: form.orgSlug,
        email:   form.email,   password: form.password
      })
      tokenStore.set(res.data.accessToken)
      const claims = decodeToken(res.data.accessToken)
      router.push(claims?.orgSlug ? `/${claims.orgSlug}/dashboard` : '/dashboard')
    } catch (err: any) {
      setError(err.message ?? 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  const pwMatch  = form.confirm.length > 0 && form.password === form.confirm
  const canSubmit = !loading && agreed && slugState !== 'taken' && slugState !== 'checking'

  // ── Slug status indicator ─────────────────────────────────────────────────────
  function SlugStatus() {
    if (!form.orgSlug || form.orgSlug.length < 2) return null
    switch (slugState) {
      case 'checking':
        return (
          <div className="slug-status checking">
            <span className="slug-status-spinner" />
            Checking availability…
          </div>
        )
      case 'available':
        return (
          <div className="slug-status available">
            <span className="icon">check_circle</span>
            <strong>{form.orgSlug}</strong> is available!
          </div>
        )
      case 'taken':
        return (
          <div className="slug-status taken">
            <span className="icon">cancel</span>
            <strong>{form.orgSlug}</strong> is already taken
          </div>
        )
      case 'invalid':
        return (
          <div className="slug-status invalid">
            <span className="icon">error</span>
            Only lowercase letters, numbers, and hyphens
          </div>
        )
      default:
        return null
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
            Build your team's<br /><span>command centre</span>
          </h2>
          <p className="auth-left-sub">
            Set up your organization in seconds. Invite your team,
            assign tasks, and track everything with a complete audit trail.
          </p>
          <div className="auth-features">
            {[
              { icon: 'rocket_launch', title: 'Up in 30 seconds',   desc: 'Create your org, invite members, start assigning' },
              { icon: 'diversity_3',   title: 'Role-based access',   desc: 'Admin and Member roles with granular permissions' },
              { icon: 'auto_graph',    title: 'Built-in analytics',  desc: 'KPI dashboard, completion rates, overdue tracking' },
            ].map(f => (
              <div className="auth-feature" key={f.icon}>
                <div className="auth-feature-icon"><span className="icon">{f.icon}</span></div>
                <div className="auth-feature-text">
                  <span className="auth-feature-title">{f.title}</span>
                  <span className="auth-feature-desc">{f.desc}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="auth-deco">
          <div className="auth-deco-row">
            <div className="auth-deco-dot" style={{ background: '#f59e0b' }} />
            <div className="auth-deco-line" />
          </div>
          <div className="auth-deco-row">
            <div className="auth-deco-dot" style={{ background: '#10b981' }} />
            <div className="auth-deco-line short" />
          </div>
          <div className="auth-deco-bar"><span className="icon">rocket_launch</span></div>
        </div>

        <div className="auth-left-footer">
          <div className="auth-stats">
            {[['Free','To start'],['Unlimited','Tasks'],['5 min','Setup']].map(([v,l]) => (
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
            <h1 className="auth-form-title">Create your workspace</h1>
            <p className="auth-form-sub">
              Already have one?{' '}
              <Link id="link-login" href="/login">Sign in instead</Link>
            </p>
          </div>

          {error && (
            <div className="auth-error">
              <span className="icon">error</span>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Org Name */}
            <div className="field-group">
              <label className="field-label" htmlFor="input-org-name">Organization Name</label>
              <div className="input-icon-wrap">
                <span className="icon">business</span>
                <input
                  id="input-org-name"
                  value={form.orgName}
                  onChange={handleOrgName}
                  placeholder="Acme Corp"
                  required
                  autoFocus
                />
              </div>
            </div>

            {/* Workspace Slug — URL bar + availability */}
            <div className="field-group">
              <label className="field-label" htmlFor="input-org-slug">
                Workspace URL
                {slugEdited && (
                  <span
                    className="field-label-right"
                    onClick={() => {
                      setSlugEdited(false)
                      setForm(p => ({ ...p, orgSlug: toSlug(p.orgName) }))
                    }}
                  >
                    Reset to auto
                  </span>
                )}
              </label>

              <div className={`slug-bar${slugState === 'taken' ? ' slug-bar-taken' : slugState === 'available' ? ' slug-bar-ok' : ''}`}>
                <span className="slug-prefix">taskmanager.app/</span>
                <input
                  id="input-org-slug"
                  value={form.orgSlug}
                  onChange={handleSlug}
                  placeholder="acme-corp"
                  required
                  minLength={2}
                  maxLength={50}
                  pattern="[a-z0-9-]+"
                  title="Lowercase letters, numbers, and hyphens only"
                  spellCheck={false}
                />
                {/* Inline status icon inside the slug bar */}
                {form.orgSlug.length >= 2 && (
                  <span className="slug-bar-icon">
                    {slugState === 'checking'  && <span className="slug-status-spinner" />}
                    {slugState === 'available' && <span className="icon" style={{ color: '#10b981', fontSize: 18 }}>check_circle</span>}
                    {slugState === 'taken'     && <span className="icon" style={{ color: '#ef4444', fontSize: 18 }}>cancel</span>}
                  </span>
                )}
              </div>

              <SlugStatus />
            </div>

            {/* Admin Email */}
            <div className="field-group">
              <label className="field-label" htmlFor="input-email">Admin Email</label>
              <div className="input-icon-wrap">
                <span className="icon">mail</span>
                <input
                  id="input-email"
                  type="email"
                  value={form.email}
                  onChange={set('email')}
                  placeholder="admin@yourorg.com"
                  required
                  autoComplete="email"
                />
              </div>
            </div>

            {/* Password */}
            <div className="field-group">
              <label className="field-label" htmlFor="input-password">Password</label>
              <div className="pw-wrap">
                <input
                  id="input-password"
                  type={showPw ? 'text' : 'password'}
                  value={form.password}
                  onChange={set('password')}
                  placeholder="Min 8 characters"
                  required
                  minLength={8}
                  autoComplete="new-password"
                />
                <button type="button" className="pw-toggle" onClick={() => setShowPw(p => !p)} tabIndex={-1}>
                  <span className="icon">{showPw ? 'visibility_off' : 'visibility'}</span>
                </button>
              </div>
              <StrengthMeter password={form.password} />
            </div>

            {/* Confirm Password */}
            <div className="field-group">
              <label className="field-label" htmlFor="input-confirm">
                Confirm Password
                {form.confirm.length > 0 && (
                  <span style={{ fontSize: '0.78rem', color: pwMatch ? '#10b981' : '#ef4444' }}>
                    {pwMatch ? '✓ Matches' : '✗ No match'}
                  </span>
                )}
              </label>
              <div className="pw-wrap">
                <input
                  id="input-confirm"
                  type={showConfirm ? 'text' : 'password'}
                  value={form.confirm}
                  onChange={set('confirm')}
                  placeholder="Repeat your password"
                  required
                  autoComplete="new-password"
                  style={{ borderColor: form.confirm && !pwMatch ? 'var(--danger)' : undefined }}
                />
                <button type="button" className="pw-toggle" onClick={() => setShowConfirm(p => !p)} tabIndex={-1}>
                  <span className="icon">{showConfirm ? 'visibility_off' : 'visibility'}</span>
                </button>
              </div>
            </div>

            {/* Terms */}
            <div className="terms-row">
              <input
                id="chk-terms"
                type="checkbox"
                checked={agreed}
                onChange={e => setAgreed(e.target.checked)}
              />
              <label htmlFor="chk-terms">
                I agree to the{' '}
                <a href="#" onClick={e => e.preventDefault()}>Terms of Service</a>
                {' '}and{' '}
                <a href="#" onClick={e => e.preventDefault()}>Privacy Policy</a>
              </label>
            </div>

            <button
              id="btn-register"
              type="submit"
              disabled={!canSubmit}
              className="auth-submit"
            >
              {loading
                ? <><div className="btn-spinner" /> Creating workspace…</>
                : <>Create Workspace <span className="icon">arrow_forward</span></>}
            </button>
          </form>

          <div className="auth-switch">
            Already have a workspace?{' '}
            <Link href="/login">Sign in →</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
