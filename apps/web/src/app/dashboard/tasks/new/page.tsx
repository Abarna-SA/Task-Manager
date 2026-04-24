'use client'
// Redirects /dashboard/tasks/new → /{orgSlug}/tasks/new
import { Suspense, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { tokenStore, decodeToken } from '@/lib/api-client'

function LegacyNewTaskRedirectInner() {
  const router = useRouter()
  const sp     = useSearchParams()
  useEffect(() => {
    const slug   = decodeToken(tokenStore.get())?.orgSlug
    const status = sp.get('status') ? `?status=${sp.get('status')}` : ''
    router.replace(slug ? `/${slug}/tasks/new${status}` : '/login')
  }, [])
  return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}><div className="spinner" /></div>
}

export default function LegacyNewTaskRedirect() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}><div className="spinner" /></div>}>
      <LegacyNewTaskRedirectInner />
    </Suspense>
  )
}
