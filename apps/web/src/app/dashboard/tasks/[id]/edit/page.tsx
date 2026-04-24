'use client'
// Redirects /dashboard/tasks/[id]/edit → /{orgSlug}/tasks/[id]/edit
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { tokenStore, decodeToken } from '@/lib/api-client'

export default function LegacyEditTaskRedirect({ params }: { params: { id: string } }) {
  const router = useRouter()
  useEffect(() => {
    const slug = decodeToken(tokenStore.get())?.orgSlug
    router.replace(slug ? `/${slug}/tasks/${params.id}/edit` : '/login')
  }, [params.id])
  return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}><div className="spinner" /></div>
}
