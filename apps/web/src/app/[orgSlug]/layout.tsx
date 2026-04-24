'use client'
import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { tokenStore, decodeToken } from '@/lib/api-client'
import { AppShell } from './_components/AppShell'

// Org-scoped layout: validates token, checks orgSlug matches URL, renders shell
export default function OrgLayout({ children }: { children: React.ReactNode }) {
  const router  = useRouter()
  const params  = useParams<{ orgSlug: string }>()
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const token  = tokenStore.get()
    if (!token) {
      router.replace('/login')
      return
    }

    const claims = decodeToken(token)
    if (!claims) {
      tokenStore.clear()
      router.replace('/login')
      return
    }

    // If the URL org slug doesn't match the token's org, redirect to the correct one
    if (params.orgSlug && claims.orgSlug !== params.orgSlug) {
      router.replace(`/${claims.orgSlug}/dashboard`)
      return
    }

    setReady(true)
  }, [params.orgSlug])

  if (!ready) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
        <div className="spinner" />
      </div>
    )
  }

  return <AppShell orgSlug={params.orgSlug}>{children}</AppShell>
}
