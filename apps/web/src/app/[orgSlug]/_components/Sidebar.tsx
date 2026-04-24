'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { tokenStore, decodeToken } from '@/lib/api-client'

export function Sidebar({ orgSlug, onLogout, mobileOpen, onCloseMobile }: {
  orgSlug:       string
  onLogout:      () => void
  mobileOpen?:   boolean
  onCloseMobile?: () => void
}) {
  const [collapsed, setCollapsed] = useState(false)
  const [user,      setUser]      = useState<ReturnType<typeof decodeToken>>(null)
  const pathname = usePathname()

  useEffect(() => {
    const token = tokenStore.get()
    if (token) setUser(decodeToken(token))
  }, [])

  const base    = `/${orgSlug}`
  const isAdmin = user?.role === 'ADMIN'

  const VIEWS = [
    { href: `${base}/dashboard`,  icon: 'dashboard',            label: 'Dashboard' },
    { href: `${base}/board`,      icon: 'view_kanban',          label: 'Board' },
    { href: `${base}/list`,       icon: 'format_list_bulleted', label: 'List' },
    { href: `${base}/calendar`,   icon: 'calendar_month',       label: 'Calendar' },
  ]

  const ADMIN_NAV = [
    { href: `${base}/members`,  icon: 'group',    label: 'Members' },
    { href: `${base}/audit`,    icon: 'policy',   label: 'Audit Log' },
    { href: `${base}/settings`, icon: 'settings', label: 'Settings' },
  ]

  const active = (h: string) => pathname === h ? 'sb-link active' : 'sb-link'

  return (
    <aside className={`sidebar${collapsed ? ' collapsed' : ''}${mobileOpen ? ' mobile-open' : ''}`}>
      <div className="sb-top">
        <div className="sb-brand">
          <span className="icon icon-lg sb-logo" style={{ color: 'var(--primary)' }}>task_alt</span>
          {!collapsed && <span className="sb-title">Task Manager</span>}

          <button className="sb-collapse desktop-only" onClick={() => setCollapsed(c => !c)} title="Toggle sidebar">
            <span className="icon icon-sm">{collapsed ? 'chevron_right' : 'chevron_left'}</span>
          </button>

          {mobileOpen && (
            <button className="sb-collapse mobile-only" onClick={onCloseMobile} title="Close sidebar">
              <span className="icon">close</span>
            </button>
          )}
        </div>

        {!collapsed && user && (
          <div className="sb-org">
            <span className="icon icon-sm" style={{ color: 'var(--text-muted)' }}>corporate_fare</span>
            <span className="sb-org-name">{orgSlug}</span>
            <span className="sb-role-badge">{user.role}</span>
          </div>
        )}
      </div>

      <nav className="sb-nav">
        {!collapsed && <span className="sb-section-label">VIEWS</span>}
        {VIEWS.map(v => (
          <Link key={v.href} href={v.href} className={active(v.href)} title={v.label}>
            <span className={`icon icon-md${pathname === v.href ? ' icon-filled' : ''}`}>{v.icon}</span>
            {!collapsed && <span>{v.label}</span>}
          </Link>
        ))}

        {/* Members see Audit Log scoped to their own tasks */}
        {!isAdmin && (
          <>
            {!collapsed && <span className="sb-section-label">MY WORKSPACE</span>}
            <Link href={`${base}/audit`} className={active(`${base}/audit`)} title="Audit Log">
              <span className={`icon icon-md${pathname === `${base}/audit` ? ' icon-filled' : ''}`}>policy</span>
              {!collapsed && <span>Audit Log</span>}
            </Link>
          </>
        )}

        {isAdmin && (
          <>
            {!collapsed && <span className="sb-section-label">ADMIN</span>}
            {ADMIN_NAV.map(v => (
              <Link key={v.href} href={v.href} className={active(v.href)} title={v.label}>
                <span className={`icon icon-md${pathname === v.href ? ' icon-filled' : ''}`}>{v.icon}</span>
                {!collapsed && <span>{v.label}</span>}
              </Link>
            ))}
          </>
        )}
      </nav>

      <div className="sb-bottom">
        {!collapsed && user && (
          <div className="sb-email">{user.email}</div>
        )}
        <button className="sb-link sb-logout" onClick={onLogout} title="Logout">
          <span className="icon icon-md">logout</span>
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  )
}
