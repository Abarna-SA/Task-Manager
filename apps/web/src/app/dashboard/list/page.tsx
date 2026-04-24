'use client'
// Redirects /dashboard/list → /{orgSlug}/list
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { tokenStore, decodeToken } from '@/lib/api-client'

export default function LegacyListRedirect() {
  const router = useRouter()
  useEffect(() => {
    const slug = decodeToken(tokenStore.get())?.orgSlug
    router.replace(slug ? `/${slug}/list` : '/login')
  }, [])
  return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}><div className="spinner" /></div>
}
