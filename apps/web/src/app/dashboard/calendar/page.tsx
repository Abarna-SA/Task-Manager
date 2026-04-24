'use client'
// Redirects /dashboard/calendar → /{orgSlug}/calendar
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { tokenStore, decodeToken } from '@/lib/api-client'

export default function LegacyCalendarRedirect() {
  const router = useRouter()
  useEffect(() => {
    const slug = decodeToken(tokenStore.get())?.orgSlug
    router.replace(slug ? `/${slug}/calendar` : '/login')
  }, [])
  return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}><div className="spinner" /></div>
}
