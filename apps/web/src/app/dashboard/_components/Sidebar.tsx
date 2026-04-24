'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { tokenStore } from '@/lib/api-client'

function parseJwt(t: string) { try { return JSON.parse(atob(t.split('.')[1])) } catch { return null } }

// Material Symbols ligature names
const VIEWS = [
  { href: '/dashboard',          icon: 'dashboard',      label: 'Dashboard' },
  { href: '/dashboard/board',    icon: 'view_kanban',    label: 'Board' },
  { href: '/dashboard/list',     icon: 'format_list_bulleted', label: 'List' },
  { href: '/dashboard/calendar', icon: 'calendar_month', label: 'Calendar' },
]
const ADMIN_NAV = [
  { href: '/dashboard/members',  icon: 'group',          label: 'Members' },
  { href: '/dashboard/audit',    icon: 'policy',         label: 'Audit Log' },
  { href: '/dashboard/settings', icon: 'settings',       label: 'Settings' },
]

export function Sidebar({ onLogout, mobileOpen, onCloseMobile }: { onLogout: () => void; mobileOpen?: boolean; onCloseMobile?: () => void; }) {
  const [collapsed, setCollapsed] = useState(false)
  const [user, setUser] = useState<any>(null)
  const pathname = usePathname()

  useEffect(() => {
    const token = tokenStore.get()
    if (token) setUser(parseJwt(token))
  }, [])

  const isAdmin = user?.role === 'ADMIN'
  const active  = (h: string) => pathname === h ? 'sb-link active' : 'sb-link'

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
      </div>

      <nav className="sb-nav">
        {!collapsed && <span className="sb-section-label">VIEWS</span>}
        {VIEWS.map(v => (
          <Link key={v.href} href={v.href} className={active(v.href)} title={v.label}>
            <span className={`icon icon-md${pathname === v.href ? ' icon-filled' : ''}`}>{v.icon}</span>
            {!collapsed && <span>{v.label}</span>}
          </Link>
        ))}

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
        <button className="sb-link sb-logout" onClick={onLogout} title="Logout">
          <span className="icon icon-md">logout</span>
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  )
}
