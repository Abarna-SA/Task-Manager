'use client'
import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { api, tokenStore } from '@/lib/api-client'
import { useToasts } from '@/lib/use-toast'
import { Sidebar } from './Sidebar'
import { TopHeader } from './TopHeader'
import { CmdPalette } from './CmdPalette'
import { Toast } from './Toast'

export type ToastMsg = { id: number; type: 'success' | 'error' | 'warn'; text: string }

let toastId = 0

export function AppShell({ children, orgSlug }: { children: React.ReactNode; orgSlug: string }) {
  const router   = useRouter()
  const pathname = usePathname()
  const [cmdOpen,     setCmdOpen]     = useState(false)
  const [mobileOpen,  setMobileOpen]  = useState(false)

  // Global event-bus toasts — any page calls toast('msg', 'success') from @/lib/use-toast
  const { toasts, dismiss } = useToasts()

  // Cmd+K global shortcut
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); setCmdOpen(o => !o) }
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [])

  // Close mobile sidebar on route change
  useEffect(() => { setMobileOpen(false) }, [pathname])

  async function handleLogout() {
    try { await api.auth.logout() } catch {}
    tokenStore.clear()
    router.push('/login')
  }



  return (
    <div className="app-shell">
      {mobileOpen && (
        <div className="mobile-overlay" onClick={() => setMobileOpen(false)} />
      )}

      <Sidebar
        orgSlug={orgSlug}
        onLogout={handleLogout}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="app-main">
        <TopHeader
          orgSlug={orgSlug}
          onCmdK={() => setCmdOpen(true)}
          setMobileOpen={setMobileOpen}
        />
        <main className="app-content">{children}</main>
      </div>

      {cmdOpen && <CmdPalette orgSlug={orgSlug} onClose={() => setCmdOpen(false)} />}

      <div className="toast-stack">
        {toasts.map(t => (
          <Toast key={t.id} msg={{ id: t.id as any, type: t.type as 'success' | 'error' | 'warn', text: t.text }} />
        ))}
      </div>
    </div>
  )
}
