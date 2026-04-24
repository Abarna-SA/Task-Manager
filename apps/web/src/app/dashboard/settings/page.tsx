'use client'
import { useState } from 'react'

const TABS = ['Organization', 'Security', 'My Profile', 'Danger Zone']

export default function SettingsPage() {
  const [tab, setTab] = useState('Organization')
  const [saved, setSaved] = useState(false)

  function handleSave() { setSaved(true); setTimeout(() => setSaved(false), 2000) }

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Settings</h1>
      </div>

      <div className="settings-grid">
        <div className="settings-tabs">
          {TABS.map(t => (
            <button key={t} className={`settings-tab${tab === t ? ' active' : ''}`} onClick={() => setTab(t)}>{t}</button>
          ))}
        </div>

        <div className="settings-content">
          {tab === 'Organization' && (
            <div className="settings-section">
              <h2 className="settings-section-title">Organization Settings</h2>
              <label className="form-label">Name
                <input className="form-input" defaultValue="Demo Corp" />
              </label>
              <label className="form-label">Slug
                <input className="form-input" defaultValue="demo-corp" disabled />
                <span className="input-hint">Immutable after creation</span>
              </label>
              <label className="form-label">Plan
                <div className="plan-row"><span className="plan-chip">Pro</span> <button className="btn-ghost btn-sm">Upgrade →</button></div>
              </label>
              <button className="btn-primary" onClick={handleSave}>{saved ? <><span className="icon icon-sm">check</span> Saved</> : 'Save Changes'}</button>
            </div>
          )}

          {tab === 'Security' && (
            <div className="settings-section">
              <h2 className="settings-section-title">Security Settings</h2>
              <p className="text-muted">Session tokens rotate on every refresh. HttpOnly cookies protect against XSS.</p>
              <div className="security-item">
                <span>JWT Access Token Lifetime</span>
                <span className="security-val">15 minutes</span>
              </div>
              <div className="security-item">
                <span>Refresh Token Rotation</span>
                <span className="security-val sec-on"><span className="icon icon-sm">check_circle</span> Enabled</span>
              </div>
              <div className="security-item">
                <span>Rate Limiting (auth)</span>
                <span className="security-val sec-on"><span className="icon icon-sm">check_circle</span> 10 req/min</span>
              </div>
            </div>
          )}

          {tab === 'My Profile' && (
            <div className="settings-section">
              <h2 className="settings-section-title">My Profile</h2>
              <label className="form-label">Email
                <input className="form-input" defaultValue="admin@demo.com" disabled />
              </label>
              <label className="form-label">New Password
                <input type="password" className="form-input" placeholder="Leave blank to keep current" />
              </label>
              <button className="btn-primary" onClick={handleSave}>{saved ? <><span className="icon icon-sm">check</span> Saved</> : 'Save Changes'}</button>
            </div>
          )}

          {tab === 'Danger Zone' && (
            <div className="settings-section">
              <h2 className="settings-section-title">Danger Zone</h2>
              <div className="danger-box">
                <h3>Delete Organization</h3>
                <p>This permanently deletes all tasks, members, and audit logs. Irreversible.</p>
                <button className="btn-danger" onClick={() => alert('Not implemented in demo — would require admin confirmation + token.')}>
                  Delete Organization
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
