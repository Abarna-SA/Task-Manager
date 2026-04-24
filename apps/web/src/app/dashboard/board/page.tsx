'use client'
// Redirects /dashboard/board → /{orgSlug}/board
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { tokenStore, decodeToken } from '@/lib/api-client'

export default function LegacyBoardRedirect() {
  const router = useRouter()
  useEffect(() => {
    const slug = decodeToken(tokenStore.get())?.orgSlug
    router.replace(slug ? `/${slug}/board` : '/login')
  }, [])
  return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}><div className="spinner" /></div>
}
