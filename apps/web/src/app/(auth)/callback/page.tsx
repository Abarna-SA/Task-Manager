'use client'
import { Suspense, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { tokenStore, decodeToken } from '@/lib/api-client'

// Handles Google OAuth redirect — extracts token, stores it, redirects to org-scoped dashboard
function CallbackInner() {
  const router       = useRouter()
  const searchParams = useSearchParams()

  useEffect(() => {
    const token = searchParams.get('token')
    const error = searchParams.get('error')

    if (error) {
      router.replace('/login?error=oauth_failed')
      return
    }

    if (token) {
      tokenStore.set(token)
      const claims = decodeToken(token)
      if (claims?.orgSlug) {
        router.replace(`/${claims.orgSlug}/dashboard`)
      } else {
        // Fallback — should never happen if backend is correct
        router.replace('/login?error=invalid_token')
      }
    } else {
      router.replace('/login?error=oauth_failed')
    }
  }, [router, searchParams])

  return (
    <div className="auth-split">
      <div className="auth-left" />
      <div className="auth-right">
        <div className="auth-form-wrap" style={{ textAlign: 'center' }}>
          <div style={{ color: 'var(--primary)', fontSize: '2rem', marginBottom: 16 }}>
            <span className="icon icon-xl">task_alt</span>
          </div>
          <div className="spinner" style={{ margin: '0 auto 16px' }} />
          <p className="auth-form-sub">Signing you in…</p>
        </div>
      </div>
    </div>
  )
}

export default function AuthCallbackPage() {
  return (
    <Suspense fallback={
      <div className="auth-right" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="spinner" />
      </div>
    }>
      <CallbackInner />
    </Suspense>
  )
}
