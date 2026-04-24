'use client'
// Legacy /dashboard route — redirects to org-scoped URL decoded from the JWT
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { tokenStore, decodeToken } from '@/lib/api-client'

export default function DashboardRedirect() {
  const router = useRouter()

  useEffect(() => {
    const token  = tokenStore.get()
    const claims = token ? decodeToken(token) : null
    if (claims?.orgSlug) {
      router.replace(`/${claims.orgSlug}/dashboard`)
    } else {
      router.replace('/login')
    }
  }, [])

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
      <div className="spinner" />
    </div>
  )
}
