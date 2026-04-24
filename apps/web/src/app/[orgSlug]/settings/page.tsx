'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { api, decodeToken, tokenStore } from '@/lib/api-client'

const TABS = ['Organization', 'Security', 'My Profile', 'Danger Zone'] as const
type Tab = typeof TABS[number]

// ── Inline status banner ──────────────────────────────────────────────────────
function Banner({ type, msg }: { type: 'success' | 'error'; msg: string }) {
  return (
    <div className={`settings-banner settings-banner-${type}`}>
      <span className="icon icon-sm">{type === 'success' ? 'check_circle' : 'error'}</span>
      {msg}
    </div>
  )
}

// ── Organisation tab ──────────────────────────────────────────────────────────
function OrgTab() {
  const [org,     setOrg]     = useState<{ name: string; slug: string; plan: string } | null>(null)
  const [name,    setName]    = useState('')
  const [loading, setLoading] = useState(true)
  const [saving,  setSaving]  = useState(false)
  const [banner,  setBanner]  = useState<{ type: 'success' | 'error'; msg: string } | null>(null)

  useEffect(() => {
    api.org.settings()
      .then(r => { setOrg(r.data); setName(r.data.name) })
      .catch(e => setBanner({ type: 'error', msg: e.message }))
      .finally(() => setLoading(false))
  }, [])

  async function handleSave() {
    if (!name.trim()) return setBanner({ type: 'error', msg: 'Name cannot be empty' })
    setSaving(true); setBanner(null)
    try {
      const r = await api.org.updateSettings({ name: name.trim() })
      setOrg(r.data)
      setBanner({ type: 'success', msg: 'Organization name updated successfully' })
    } catch (e: any) {
      setBanner({ type: 'error', msg: e.message })
    } finally { setSaving(false) }
  }

  if (loading) return (
    <div className="settings-section" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="sk sk-h20" style={{ width: 180 }} />
      {[1,2,3].map(i => (
        <div key={i} className="sk-settings-field">
          <div className="sk sk-h12" style={{ width: 80 }} />
          <div className="sk sk-settings-input" />
          {i === 3 && <div className="sk sk-h12" style={{ width: '60%' }} />}
        </div>
      ))}
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <div className="sk sk-h40" style={{ width: 120, borderRadius: 8 }} />
      </div>
    </div>
  )

  return (
    <div className="settings-section">
      <h2 className="settings-section-title">Organization Settings</h2>
      {banner && <Banner type={banner.type} msg={banner.msg} />}

      <label className="form-label">
        Name
        <input
          id="settings-org-name"
          className="form-input"
          value={name}
          onChange={e => setName(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSave()}
          placeholder="Organization name"
        />
      </label>

      <label className="form-label">
        Slug
        <input className="form-input" value={org?.slug ?? ''} disabled />
        <span className="input-hint">Immutable after creation</span>
      </label>

      <label className="form-label">
        Plan
        <div className="plan-row">
          <span className="plan-chip">{org?.plan ? org.plan.charAt(0).toUpperCase() + org.plan.slice(1) : 'Free'}</span>
          <button className="btn-ghost btn-sm" onClick={() => alert('Upgrade flow — connect your billing provider.')}>
            Upgrade →
          </button>
        </div>
      </label>

      <button
        id="settings-save-org"
        className="btn-primary"
        onClick={handleSave}
        disabled={saving || name.trim() === (org?.name ?? '')}
      >
        {saving ? <><span className="icon icon-sm">hourglass_empty</span> Saving…</> : 'Save Changes'}
      </button>
    </div>
  )
}

// ── Security tab ──────────────────────────────────────────────────────────────
function SecurityTab() {
  const claims = decodeToken()
  const sessionCount = 1 // only the current session is visible client-side

  return (
    <div className="settings-section">
      <h2 className="settings-section-title">Security</h2>
      <p className="text-muted" style={{ marginBottom: '1.5rem' }}>
        Session tokens rotate on every refresh. Refresh tokens are stored as HttpOnly cookies — invisible to JavaScript.
      </p>

      {[
        { label: 'JWT Access Token Lifetime',  value: '15 minutes',               icon: 'timer',        ok: true  },
        { label: 'Refresh Token Rotation',     value: 'Enabled',                  icon: 'check_circle', ok: true  },
        { label: 'Refresh Token Lifetime',     value: '7 days',                   icon: 'calendar_today', ok: true },
        { label: 'Breach Detection',           value: 'Token reuse → all revoked', icon: 'shield',       ok: true  },
        { label: 'Cookie Security',            value: 'HttpOnly + SameSite=Lax',   icon: 'lock',         ok: true  },
        { label: 'Rate Limiting (auth)',        value: '10 req / min',             icon: 'speed',        ok: true  },
        { label: 'Active Sessions',            value: `${sessionCount} (this device)`, icon: 'devices', ok: null  },
        { label: 'Your Role',                  value: claims?.role ?? '—',        icon: 'badge',        ok: null  },
      ].map(row => (
        <div key={row.label} className="security-item">
          <span className="security-label">
            <span className="icon icon-sm" style={{ marginRight: 6, opacity: 0.6 }}>{row.icon}</span>
            {row.label}
          </span>
          <span className={`security-val${row.ok === true ? ' sec-on' : ''}`}>
            {row.ok === true && <span className="icon icon-sm">check_circle</span>}
            {row.value}
          </span>
        </div>
      ))}
    </div>
  )
}

// ── My Profile tab ────────────────────────────────────────────────────────────
function ProfileTab() {
  const claims = decodeToken()
  const isOAuth = !claims  // can't determine here, but handle server-side

  const [currentPw, setCurrentPw] = useState('')
  const [newPw,     setNewPw]     = useState('')
  const [confirmPw, setConfirmPw] = useState('')
  const [saving,    setSaving]    = useState(false)
  const [banner,    setBanner]    = useState<{ type: 'success' | 'error'; msg: string } | null>(null)

  async function handlePasswordChange() {
    setBanner(null)
    if (!currentPw) return setBanner({ type: 'error', msg: 'Current password is required' })
    if (newPw.length < 8) return setBanner({ type: 'error', msg: 'New password must be at least 8 characters' })
    if (newPw !== confirmPw) return setBanner({ type: 'error', msg: 'Passwords do not match' })

    setSaving(true)
    try {
      await api.org.changePassword({ currentPassword: currentPw, newPassword: newPw })
      setBanner({ type: 'success', msg: 'Password changed successfully' })
      setCurrentPw(''); setNewPw(''); setConfirmPw('')
    } catch (e: any) {
      setBanner({ type: 'error', msg: e.message })
    } finally { setSaving(false) }
  }

  return (
    <div className="settings-section">
      <h2 className="settings-section-title">My Profile</h2>

      <label className="form-label">
        Email
        <input className="form-input" value={claims?.email ?? '—'} disabled />
        <span className="input-hint">Email cannot be changed</span>
      </label>

      <label className="form-label">
        Role
        <input className="form-input" value={claims?.role ?? '—'} disabled />
      </label>

      <div className="settings-divider" />
      <h3 className="settings-subsection-title">Change Password</h3>

      {banner && <Banner type={banner.type} msg={banner.msg} />}

      <label className="form-label">
        Current Password
        <input
          id="settings-current-pw"
          type="password"
          className="form-input"
          value={currentPw}
          onChange={e => setCurrentPw(e.target.value)}
          placeholder="Enter current password"
          autoComplete="current-password"
        />
      </label>
      <label className="form-label">
        New Password
        <input
          id="settings-new-pw"
          type="password"
          className="form-input"
          value={newPw}
          onChange={e => setNewPw(e.target.value)}
          placeholder="Min. 8 characters"
          autoComplete="new-password"
        />
      </label>
      <label className="form-label">
        Confirm New Password
        <input
          id="settings-confirm-pw"
          type="password"
          className={`form-input${confirmPw && confirmPw !== newPw ? ' input-error' : ''}`}
          value={confirmPw}
          onChange={e => setConfirmPw(e.target.value)}
          placeholder="Repeat new password"
          autoComplete="new-password"
        />
        {confirmPw && confirmPw !== newPw && (
          <span className="input-hint input-hint-error">Passwords do not match</span>
        )}
      </label>

      <button
        id="settings-save-pw"
        className="btn-primary"
        onClick={handlePasswordChange}
        disabled={saving}
      >
        {saving ? <><span className="icon icon-sm">hourglass_empty</span> Updating…</> : 'Update Password'}
      </button>
    </div>
  )
}

// ── Danger Zone tab ───────────────────────────────────────────────────────────
function DangerZoneTab() {
  const router = useRouter()
  const [confirm, setConfirm] = useState('')
  const claims = decodeToken()
  const isAdmin = claims?.role === 'ADMIN'

  return (
    <div className="settings-section">
      <h2 className="settings-section-title">Danger Zone</h2>

      <div className="danger-box">
        <div className="danger-box-header">
          <span className="icon icon-sm" style={{ color: '#ef4444' }}>warning</span>
          <h3>Delete Organization</h3>
        </div>
        <p>
          Permanently deletes all tasks, members, audit logs, and refresh tokens for <strong>{claims?.orgSlug}</strong>.
          This action is <strong>irreversible</strong>.
        </p>
        {!isAdmin && (
          <p className="input-hint input-hint-error">Only ADMINs can delete an organization.</p>
        )}
        {isAdmin && (
          <>
            <label className="form-label" style={{ marginTop: '1rem' }}>
              Type <code>{claims?.orgSlug}</code> to confirm
              <input
                id="settings-delete-confirm"
                className="form-input"
                value={confirm}
                onChange={e => setConfirm(e.target.value)}
                placeholder={claims?.orgSlug}
              />
            </label>
            <button
              id="settings-delete-org"
              className="btn-danger"
              disabled={confirm !== claims?.orgSlug}
              onClick={() => {
                // Production: call DELETE /org endpoint after double-confirmation
                alert('Delete endpoint not yet connected — would require a signed confirmation token sent to your email.')
              }}
            >
              <span className="icon icon-sm">delete_forever</span>
              Delete Organization
            </button>
          </>
        )}
      </div>

      <div className="danger-box" style={{ marginTop: '1rem' }}>
        <div className="danger-box-header">
          <span className="icon icon-sm" style={{ color: '#f59e0b' }}>logout</span>
          <h3>Sign Out All Sessions</h3>
        </div>
        <p>Revoke all active refresh tokens. You will be logged out everywhere.</p>
        <button
          className="btn-ghost"
          onClick={async () => {
            try {
              await api.auth.logout()
            } finally {
              tokenStore.clear()
              router.replace('/login')
            }
          }}
        >
          <span className="icon icon-sm">logout</span>
          Sign Out Everywhere
        </button>
      </div>
    </div>
  )
}

// ── Root settings page ────────────────────────────────────────────────────────
export default function SettingsPage() {
  const [tab, setTab] = useState<Tab>('Organization')
  const claims = decodeToken()
  const isAdmin = claims?.role === 'ADMIN'

  // Non-admin users can only see My Profile and Security
  const visibleTabs = isAdmin ? TABS : (['Security', 'My Profile'] as Tab[])

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Settings</h1>
      </div>

      <div className="settings-grid">
        <div className="settings-tabs">
          {visibleTabs.map(t => (
            <button
              key={t}
              id={`settings-tab-${t.toLowerCase().replace(' ', '-')}`}
              className={`settings-tab${tab === t ? ' active' : ''}`}
              onClick={() => setTab(t)}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="settings-content">
          {tab === 'Organization' && <OrgTab />}
          {tab === 'Security'     && <SecurityTab />}
          {tab === 'My Profile'   && <ProfileTab />}
          {tab === 'Danger Zone'  && <DangerZoneTab />}
        </div>
      </div>
    </div>
  )
}
