'use client'
// Legacy /dashboard layout — renders nothing while page.tsx redirects to /{orgSlug}/dashboard
export default function LegacyDashboardLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
