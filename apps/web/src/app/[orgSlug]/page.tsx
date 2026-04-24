'use client'
import { useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'

// Redirect /{orgSlug} → /{orgSlug}/dashboard
export default function OrgIndexPage() {
  const router = useRouter()
  const params = useParams<{ orgSlug: string }>()

  useEffect(() => {
    if (params.orgSlug) {
      router.replace(`/${params.orgSlug}/dashboard`)
    }
  }, [params.orgSlug])

  return null
}
