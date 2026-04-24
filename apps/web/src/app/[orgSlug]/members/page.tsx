'use client'
import { useEffect, useState } from 'react'
import { useOrgSlug } from '@/lib/use-org-slug'
import { api, tokenStore } from '@/lib/api-client'
import { toast } from '@/lib/use-toast'

function parseJwt(t: string) {
  try { return JSON.parse(atob(t.split('.')[1])) } catch { return null }
}

function initials(name?: string | null, email?: string) {
  if (name) return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
  return email?.[0]?.toUpperCase() ?? '?'
}

function displayName(m: any) {
  return m.name || m.email.split('@')[0]
}

export default function MembersPage() {
  const orgSlug = useOrgSlug()
  const [me,      setMe]      = useState<any>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const token = tokenStore.get()
    if (token) {
      const u = parseJwt(token)
      setMe(u); setIsAdmin(u?.role === 'ADMIN')
    }
    setMounted(true)
  }, [])

  const [members,  setMembers]  = useState<any[]>([])
  const [loading,  setLoading]  = useState(true)
  const [drawer,   setDrawer]   = useState(false)
  const [invite,   setInvite]   = useState({ name: '', email: '', password: '', role: 'MEMBER' })
  const [saving,   setSaving]   = useState(false)
  const [roleMenu, setRoleMenu] = useState<string | null>(null)
  const [pwShow,   setPwShow]   = useState(false)

  async function load() {
    try {
      const d = await api.org.members()
      setMembers(d.members ?? d ?? [])
    } catch (e: any) {
      toast(e.message, 'error')
    } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  useEffect(() => {
    const h = () => setRoleMenu(null)
    window.addEventListener('click', h)
    return () => window.removeEventListener('click', h)
  }, [])

  if (!mounted) return null

  if (!isAdmin) return (
    <div className="page">
      <div className="access-denied">
        <span className="icon icon-xl access-icon">lock</span>
        <h2>Access Restricted</h2>
        <p>You need admin permissions to view this page.</p>
        <a href={`/${orgSlug}/board`} className="btn-primary">
          <span className="icon icon-sm">arrow_back</span> Go to My Tasks
        </a>
      </div>
    </div>
  )

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault(); setSaving(true)
    try {
      await api.org.addMember({
        name:     invite.name.trim() || undefined,
        email:    invite.email,
        password: invite.password,
        role:     invite.role as 'ADMIN' | 'MEMBER',
      })
      setDrawer(false)
      setInvite({ name: '', email: '', password: '', role: 'MEMBER' })
      toast(`${invite.name || invite.email} added successfully`, 'success')
      load()
    } catch (e: any) {
      toast(e.message, 'error')
    } finally { setSaving(false) }
  }

  async function changeRole(id: string, role: string) {
    try {
      await api.org.changeRole(id, role)
      setRoleMenu(null)
      toast('Role updated', 'success')
      load()
    } catch (e: any) { toast(e.message, 'error') }
  }

  async function removeMember(id: string, name: string) {
    if (!confirm(`Remove ${name}? This cannot be undone.`)) return
    try {
      await api.org.removeMember(id)
      toast(`${name} removed from org`, 'warn')
      load()
    } catch (e: any) { toast(e.message, 'error') }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Members</h1>
          <p className="page-sub">{members.length} member{members.length !== 1 ? 's' : ''} total</p>
        </div>
        <button className="btn-primary" onClick={() => setDrawer(true)}>
          <span className="icon icon-sm" style={{ marginRight: 6 }}>person_add</span>Invite Member
        </button>
      </div>

      <div className="members-table">
        <div className="members-header">
          <span>Member</span><span>Role</span><span>Joined</span><span>Actions</span>
        </div>
        {loading && [1,2,3,4].map(i => (
          <div key={i} className="sk-member-row" style={{ opacity: 1 - i * 0.15 }}>
            {/* member info: avatar + name/email */}
            <div className="sk-member-info">
              <div className="sk sk-avatar" />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
                <div className="sk sk-h14" style={{ width: `${40 + (i % 3) * 12}%` }} />
                <div className="sk sk-h12" style={{ width: `${55 + (i % 2) * 10}%` }} />
              </div>
            </div>
            {/* role chip */}
            <div><div className="sk sk-role-chip" /></div>
            {/* joined date */}
            <div><div className="sk sk-h12" style={{ width: 70 }} /></div>
            {/* action */}
            <div><div className="sk sk-action-btn" /></div>
          </div>
        ))}
        {!loading && members.map((m: any) => (
          <div key={m.id} className="member-row-full" onClick={() => setRoleMenu(null)}>
            <div className="member-info">
              <div className="member-avatar">{initials(m.name, m.email)}</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
                <span className="member-name">{displayName(m)}</span>
                <span className="member-email" style={{ fontSize: '0.75rem', opacity: 0.65 }}>{m.email}</span>
              </div>
            </div>

            <div className="member-role-wrap">
              <button className="role-btn" onClick={e => { e.stopPropagation(); setRoleMenu(roleMenu === m.id ? null : m.id) }}>
                <span className={`role-chip role-${m.role?.toLowerCase()}`}>
                  {m.role} <span className="icon icon-sm">arrow_drop_down</span>
                </span>
              </button>
              {roleMenu === m.id && (
                <div className="role-dropdown" onClick={e => e.stopPropagation()}>
                  <button className="role-opt" onClick={() => changeRole(m.id, 'MEMBER')}>
                    <span className="icon icon-sm">person</span> MEMBER
                  </button>
                  <button className="role-opt" onClick={() => changeRole(m.id, 'ADMIN')}>
                    <span className="icon icon-sm">admin_panel_settings</span> ADMIN
                  </button>
                </div>
              )}
            </div>

            <span className="lt-col" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              {new Date(m.createdAt).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' })}
            </span>

            <span>
              <button className="act-btn danger" onClick={() => removeMember(m.id, displayName(m))}>
                <span className="icon icon-sm">person_remove</span> Remove
              </button>
            </span>
          </div>
        ))}
      </div>

      {/* Invite drawer */}
      {drawer && (
        <div className="drawer-overlay" onClick={() => setDrawer(false)}>
          <div className="drawer" onClick={e => e.stopPropagation()}>
            <div className="drawer-header">
              <h2 className="drawer-title">Invite Member</h2>
              <button className="drawer-close" onClick={() => setDrawer(false)}>
                <span className="icon icon-sm">close</span>
              </button>
            </div>

            <div className="drawer-body">
              <form id="invite-form" onSubmit={handleInvite}>
                <label className="form-label">
                  Full Name
                  <input
                    id="invite-name"
                    className="form-input"
                    value={invite.name}
                    onChange={e => setInvite(p => ({ ...p, name: e.target.value }))}
                    placeholder="Jane Smith"
                    autoFocus
                  />
                  <span className="input-hint">Optional — used as display name</span>
                </label>

                <label className="form-label">
                  Email address *
                  <input
                    id="invite-email"
                    type="email"
                    className="form-input"
                    value={invite.email}
                    onChange={e => setInvite(p => ({ ...p, email: e.target.value }))}
                    placeholder="jane@company.com"
                    required
                  />
                </label>

                <label className="form-label">
                  Temporary Password *
                  <div className="pw-wrap">
                    <input
                      id="invite-password"
                      type={pwShow ? 'text' : 'password'}
                      className="form-input"
                      value={invite.password}
                      onChange={e => setInvite(p => ({ ...p, password: e.target.value }))}
                      placeholder="Min. 8 characters"
                      required
                      minLength={8}
                    />
                    <button type="button" className="pw-toggle" onClick={() => setPwShow(s => !s)}>
                      <span className="icon">{pwShow ? 'visibility_off' : 'visibility'}</span>
                    </button>
                  </div>
                  <span className="input-hint">Member can change this after first login</span>
                </label>

                <label className="form-label">
                  Role
                  <div className="segmented-control" style={{ marginTop: 8 }}>
                    {(['MEMBER', 'ADMIN'] as const).map(r => (
                      <button
                        key={r}
                        type="button"
                        className={`segment-btn ${invite.role === r ? 'active' : ''}`}
                        onClick={() => setInvite(p => ({ ...p, role: r }))}
                      >
                        <span className="icon icon-sm">{r === 'ADMIN' ? 'admin_panel_settings' : 'person'}</span>
                        {r}
                      </button>
                    ))}
                  </div>
                  <span className="input-hint" style={{ marginTop: 6 }}>
                    {invite.role === 'ADMIN' ? 'Admins can manage members, settings, and all tasks.' : 'Members can create and manage their own tasks.'}
                  </span>
                </label>
              </form>
            </div>

            <div className="drawer-footer">
              <button type="button" className="btn-ghost" onClick={() => setDrawer(false)}>Cancel</button>
              <button type="submit" form="invite-form" className="btn-primary" disabled={saving} style={{ flex: 1 }}>
                {saving
                  ? <><span className="icon icon-sm">hourglass_empty</span> Adding…</>
                  : <><span className="icon icon-sm">person_add</span> Add Member</>
                }
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
