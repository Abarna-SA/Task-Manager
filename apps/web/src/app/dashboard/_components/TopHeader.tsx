'use client'
import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { tokenStore } from '@/lib/api-client'

function parseJwt(t: string) { try { return JSON.parse(atob(t.split('.')[1])) } catch { return null } }

export function TopHeader({ onCmdK, setMobileOpen }: { onCmdK: () => void; setMobileOpen: (open: boolean) => void }) {
  const [user, setUser] = useState<any>(null)
  const [profileOpen, setProfileOpen] = useState(false)
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>('system')
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const token = tokenStore.get()
    if (token) setUser(parseJwt(token))

    const savedTheme = localStorage.getItem('theme-preference') as 'light' | 'dark' | null
    if (savedTheme) {
      setTheme(savedTheme)
      document.documentElement.dataset.theme = savedTheme
    }

    // Handle click outside to close dropdown
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setProfileOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  function handleThemeChange(t: 'light' | 'dark' | 'system') {
    setTheme(t)
    if (t === 'system') {
      delete document.documentElement.dataset.theme
      localStorage.removeItem('theme-preference')
    } else {
      document.documentElement.dataset.theme = t
      localStorage.setItem('theme-preference', t)
    }
  }

  return (
    <header className="top-header">
      <div className="th-left">
        {/* Mobile menu toggle */}
        <button className="mobile-menu-btn mobile-only" onClick={() => setMobileOpen(true)}>
          <span className="icon">menu</span>
        </button>
        {/* Brand shows only on mobile in header, desktop brand is in sidebar */}
        <div className="mobile-brand mobile-only">
          <span className="icon" style={{color: 'var(--primary)'}}>task_alt</span>
          <strong>Task Manager</strong>
        </div>
      </div>
      
      <div className="th-right">
        <button className="th-search-btn desktop-only" onClick={onCmdK} title="Command palette (⌘K)">
          <span className="icon icon-sm">search</span>
          <span className="th-search-text">Search...</span>
          <kbd>⌘K</kbd>
        </button>
        
        {/* Mobile search icon only */}
        <button className="th-icon-btn mobile-only" onClick={onCmdK}>
          <span className="icon">search</span>
        </button>

        <button className="th-icon-btn th-bell-btn" title="Notifications">
          <span className="icon icon-sm">notifications</span>
          <span className="th-bell-badge"></span>
        </button>

        <div className="th-divider"></div>
        
        <div className="th-profile-wrap" ref={menuRef}>
          <button className="th-profile-btn" onClick={() => setProfileOpen(!profileOpen)}>
            <div className="th-avatar">{user?.email?.charAt(0).toUpperCase() ?? 'U'}</div>
          </button>
          
          {profileOpen && (
            <div className="th-profile-dropdown">
              <div className="th-dropdown-header">
                <div className="th-avatar-lg">{user?.email?.charAt(0).toUpperCase() ?? 'U'}</div>
                <div className="th-dropdown-info">
                  <span className="th-name">{user?.email?.split('@')[0] ?? 'User'}</span>
                  <span className="th-email">{user?.email ?? '—'}</span>
                  <span className="th-role-badge">{user?.role ?? 'MEMBER'}</span>
                </div>
              </div>

              <div className="th-dropdown-divider"></div>

              <div className="th-dropdown-body">
                <Link href="/dashboard/settings" className="th-dropdown-item th-link-item" onClick={() => setProfileOpen(false)}>
                  <span className="icon">person</span>
                  Profile
                  <kbd className="th-shortcut">⌘P</kbd>
                </Link>
              </div>

              <div className="th-dropdown-divider"></div>

              <div className="th-theme-section">
                <span className="th-section-label">THEME</span>
                <div className="th-theme-toggle">
                  <button className={`th-theme-btn ${theme === 'light' ? 'active' : ''}`} onClick={() => handleThemeChange('light')}>
                    <span className="icon icon-sm">light_mode</span> Light
                  </button>
                  <button className={`th-theme-btn ${theme === 'dark' ? 'active' : ''}`} onClick={() => handleThemeChange('dark')}>
                    <span className="icon icon-sm">dark_mode</span> Dark
                  </button>
                  <button className={`th-theme-btn ${theme === 'system' ? 'active' : ''}`} onClick={() => handleThemeChange('system')}>
                    <span className="icon icon-sm">desktop_windows</span> System
                  </button>
                </div>
              </div>

              <div className="th-dropdown-divider"></div>

              <div className="th-dropdown-footer">
                <button className="th-dropdown-item th-logout-item">
                  <span className="icon">logout</span>
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
