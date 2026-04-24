'use client'
import { useEffect, useState } from 'react'
import { api, tokenStore } from '@/lib/api-client'

function parseJwt(t: string) { try { return JSON.parse(atob(t.split('.')[1])) } catch { return null } }

export default function MembersPage() {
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

  const [members, setMembers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState('')
  const [drawer,  setDrawer]  = useState(false)
  const [invite,  setInvite]  = useState({ email: '', password: '', role: 'MEMBER' })
  const [saving,  setSaving]  = useState(false)
  const [roleMenu, setRoleMenu] = useState<string | null>(null)

  async function load() {
    try { const d = await api.org.members(); setMembers(d.members ?? d ?? []) }
    catch (e: any) { setError(e.message) }
    finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  useEffect(() => {
    const handleGlobalClick = () => setRoleMenu(null)
    window.addEventListener('click', handleGlobalClick)
    return () => window.removeEventListener('click', handleGlobalClick)
  }, [])

  if (!mounted) return null

  if (!isAdmin) return (
    <div className="page">
      <div className="access-denied">
        <span className="icon icon-xl access-icon">lock</span>
        <h2>Access Restricted</h2>
        <p>You need admin permissions to view this page.</p>
        <a href="/dashboard/board" className="btn-primary"><span className="icon icon-sm">arrow_back</span> Go to My Tasks</a>
      </div>
    </div>
  )

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault(); setSaving(true); setError('')
    try { await api.org.addMember(invite); setDrawer(false); setInvite({ email: '', password: '', role: 'MEMBER' }); load() }
    catch (e: any) { setError(e.message) }
    finally { setSaving(false) }
  }

  async function changeRole(id: string, role: string) {
    try { await api.org.changeRole(id, role); setRoleMenu(null); load() }
    catch (e: any) { setError(e.message) }
  }

  async function removeMember(id: string) {
    if (!confirm('Remove this member?')) return
    try { await api.org.removeMember(id); load() }
    catch (e: any) { setError(e.message) }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Members</h1>
          <p className="page-sub">{members.length} member{members.length !== 1 ? 's' : ''} total</p>
        </div>
        <button className="btn-primary" onClick={() => setDrawer(true)}><span className="icon icon-sm" style={{marginRight:6}}>person_add</span>Invite Member</button>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="members-table">
        <div className="members-header">
          <span>Member</span><span>Role</span><span>Tasks</span><span>Actions</span>
        </div>
        {loading && [1,2,3].map(i => <div key={i} className="member-row skeleton-row"><div className="sk-line" /></div>)}
        {!loading && members.map((m: any) => (
          <div key={m.id} className="member-row-full" onClick={() => setRoleMenu(null)}>
            <div className="member-info">
              <div className="member-avatar">{m.email?.[0]?.toUpperCase()}</div>
              <span className="member-email">{m.email}</span>
            </div>
            <div className="member-role-wrap">
              <button className="role-btn" onClick={e => { e.stopPropagation(); setRoleMenu(roleMenu === m.id ? null : m.id) }}>
                <span className={`role-chip role-${m.role?.toLowerCase()}`}>{m.role} <span className="icon icon-sm">arrow_drop_down</span></span>
              </button>
              {roleMenu === m.id && (
                <div className="role-dropdown" onClick={e => e.stopPropagation()}>
                  <button className="role-opt" onClick={() => changeRole(m.id, 'MEMBER')}>MEMBER</button>
                  <button className="role-opt" onClick={() => changeRole(m.id, 'ADMIN')}>ADMIN</button>
                </div>
              )}
            </div>
            <span className="member-tasks">-</span>
            <span className="member-actions">
              <button className="act-btn danger" onClick={() => removeMember(m.id)}>Remove</button>
            </span>
          </div>
        ))}
      </div>

      {/* Invite side drawer */}
      {drawer && (
        <div className="drawer-overlay" onClick={() => setDrawer(false)}>
          <div className="drawer" onClick={e => e.stopPropagation()}>
            <div className="drawer-header">
              <h2>Invite Member</h2>
              <button className="btn-ghost" onClick={() => setDrawer(false)}><span className="icon icon-sm">close</span></button>
            </div>
            <form onSubmit={handleInvite} className="auth-form">
              <label>Email address
                <input type="email" className="form-input" value={invite.email}
                  onChange={e => setInvite(p => ({ ...p, email: e.target.value }))} required placeholder="new@acme.com" />
              </label>
              <label>Temporary Password
                <input type="password" className="form-input" value={invite.password}
                  onChange={e => setInvite(p => ({ ...p, password: e.target.value }))} required minLength={8} />
              </label>
              <label>Role
                <div className="segmented-control" style={{ marginTop: '8px' }}>
                  {['MEMBER', 'ADMIN'].map(r => (
                    <button key={r} type="button" className={`segment-btn ${invite.role === r ? 'active' : ''}`} onClick={() => setInvite(p => ({ ...p, role: r }))}>
                      {r}
                    </button>
                  ))}
                </div>
              </label>
              <div className="form-actions">
                <button type="button" className="btn-ghost" onClick={() => setDrawer(false)}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Inviting…' : <><span className="icon icon-sm">send</span> Send Invite</>}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
