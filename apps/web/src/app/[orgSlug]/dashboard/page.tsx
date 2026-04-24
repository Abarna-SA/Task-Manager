'use client'
import { useEffect, useState } from 'react'
import { useOrgSlug } from '@/lib/use-org-slug'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { api, tokenStore } from '@/lib/api-client'

function parseJwt(t: string) { try { return JSON.parse(atob(t.split('.')[1])) } catch { return null } }

const PRI_COLOR: Record<string, string> = { HIGH: '#ef4444', MEDIUM: '#f59e0b', LOW: '#6366f1' }

function fmt(d: string) {
  const dt = new Date(d)
  const diff = Date.now() - dt.getTime()
  if (diff < 60000) return 'just now'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`
  return dt.toLocaleDateString('en', { month: 'short', day: 'numeric' })
}

export default function OverviewPage() {
  const orgSlug = useOrgSlug()
  const router = useRouter()
  const [user,    setUser]    = useState<any>(null)
  const [tasks, setTasks]   = useState<any[]>([])
  const [logs,  setLogs]    = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = tokenStore.get()
    if (token) setUser(parseJwt(token))
  }, [])

  useEffect(() => {
    api.tasks.list('limit=50')
      .then(t => setTasks(t.tasks ?? []))
      .catch(e => { if (e.message?.includes('Session')) router.push('/login') })
    api.org.audit(1)
      .then(a => setLogs(a.logs ?? []))
      .catch(() => {}) // audit is admin-only — silently skip for members
    setLoading(false)
  }, [])

  const total      = tasks.length
  const done       = tasks.filter(t => t.status === 'DONE').length
  const inProg     = tasks.filter(t => t.status === 'IN_PROGRESS').length
  const overdue    = tasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'DONE').length
  const rate       = total ? Math.round((done / total) * 100) : 0
  const myTasks    = tasks.filter(t => t.assignedTo === user?.userId && t.status !== 'DONE').slice(0, 5)
  const todoCount  = tasks.filter(t => t.status === 'TODO').length

  if (loading) return (
    <div className="page">
      {/* Page header */}
      <div className="sk-page-header" style={{ marginBottom: 24 }}>
        <div className="sk-page-header-left">
          <div className="sk sk-h28 sk-w40" />
          <div className="sk sk-h14 sk-w30" />
        </div>
      </div>
      <div className="sk-dashboard">
        {/* KPI row — 4 cards */}
        <div className="sk-kpi-row">
          {[1,2,3,4].map(i => (
            <div key={i} className="sk-kpi-card">
              <div className="sk sk-h36 sk-w30" />
              <div className="sk sk-h14 sk-w60" />
              <div className="sk sk-h12 sk-w40" />
            </div>
          ))}
        </div>
        {/* 2-widget row */}
        <div className="sk-widget-row">
          {/* Completion rate widget */}
          <div className="sk-widget">
            <div className="sk sk-h16 sk-w40" />
            <div className="sk sk-h12 sk-w100" style={{ borderRadius: 6 }} />
            <div className="sk sk-h12 sk-w50" />
          </div>
          {/* Tasks by status bar chart */}
          <div className="sk-widget">
            <div className="sk sk-h16 sk-w40" />
            {[1,2,3].map(i => (
              <div key={i} className="sk-bar-row">
                <div className="sk sk-h12" style={{ width: 80 }} />
                <div className="sk sk-bar-track" />
                <div className="sk sk-h12" style={{ width: 24 }} />
              </div>
            ))}
          </div>
        </div>
        {/* Activity feed */}
        <div className="sk-widget">
          <div className="sk sk-h16 sk-w30" style={{ marginBottom: 8 }} />
          {[1,2,3,4].map(i => (
            <div key={i} className="sk-feed-row">
              <div className="sk sk-feed-avatar" />
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div className="sk sk-h14" style={{ width: `${40 + i * 10}%` }} />
                <div className="sk sk-h12 sk-w20" />
              </div>
              <div className="sk sk-h28" style={{ width: 28, borderRadius: 8 }} />
            </div>
          ))}
        </div>
        {/* My Tasks */}
        <div className="sk-widget">
          <div className="sk sk-h16 sk-w20" style={{ marginBottom: 8 }} />
          {[1,2,3].map(i => (
            <div key={i} className="sk-my-task-row">
              <div className="sk" style={{ width: 32, height: 32, borderRadius: '50%' }} />
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div className="sk sk-h14" style={{ width: `${50 + i * 10}%` }} />
                <div className="sk sk-h12 sk-w30" />
              </div>
              <div className="sk sk-h20" style={{ width: 20 }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  )

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Good morning{user?.email ? `, ${user.email.split('@')[0]}` : ''}</h1>
        <p className="page-sub">{new Date().toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p>
      </div>

      {/* KPI row */}
      <div className="kpi-row">
        {[
          { label: 'Total Tasks',   value: total,   sub: `+${Math.max(0,total-done)} open`,   color: '' },
          { label: 'Completed',     value: done,    sub: `${rate}% rate`,                      color: 'kpi-green' },
          { label: 'Overdue',       value: overdue, sub: overdue > 0 ? 'action required' : 'on track', color: overdue ? 'kpi-red' : 'kpi-green' },
          { label: 'In Progress',   value: inProg,  sub: 'active',                              color: 'kpi-blue' },
        ].map(k => (
          <div key={k.label} className="kpi-card">
            <span className={`kpi-value ${k.color}`}>{k.value}</span>
            <span className="kpi-label">{k.label}</span>
            <span className="kpi-sub">{k.sub}</span>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="widget-row">
        <div className="widget">
          <div className="widget-title">Completion Rate</div>
          <div className="prog-bar-wrap">
            <div className="prog-bar" style={{ width: `${rate}%` }} />
          </div>
          <p className="widget-stat">{rate}% — {done} of {total} tasks done</p>
        </div>
        <div className="widget">
          <div className="widget-title">Tasks by Status</div>
          {[['TODO', todoCount, '#6366f1'], ['IN_PROGRESS', inProg, '#f59e0b'], ['DONE', done, '#10b981']].map(([s, n, c]) => (
            <div key={s as string} className="bar-row">
              <span className="bar-label">{s as string}</span>
              <div className="bar-track"><div className="bar-fill" style={{ width: `${total ? Math.round((n as number / total) * 100) : 0}%`, background: c as string }} /></div>
              <span className="bar-count">{n as number}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Activity feed */}
      <div className="widget feed-widget">
        <div className="widget-title">Recent Activity</div>
        {logs.slice(0, 6).map((l: any) => (
          <div key={l.id} className="feed-row-enhanced">
            <div className="feed-avatar">
              {l.actionBy?.email?.charAt(0).toUpperCase() ?? 'S'}
            </div>
            <div className="feed-content-enhanced">
              <span className="feed-text-enhanced">
                <span className="feed-user">{l.actionBy?.email?.split('@')[0] ?? 'system'}</span>
                <span className="feed-action"> {l.action?.toLowerCase()} </span>
                <span className="feed-task">{l.task?.title ?? ''}</span>
              </span>
              <span className="feed-time-enhanced">{fmt(l.createdAt)}</span>
            </div>
            <div className={`feed-action-icon bg-${l.action?.toLowerCase()}`}>
              {l.action === 'CREATED' ? <span className="icon">add</span> : 
               l.action === 'UPDATED' ? <span className="icon">edit</span> : 
               <span className="icon">delete</span>}
            </div>
          </div>
        ))}
        <Link href={`/${orgSlug}/audit`} className="feed-more">View all activity <span className="icon icon-sm">arrow_forward</span></Link>
      </div>

      {/* My tasks quick view */}
      {myTasks.length > 0 && (
        <div className="widget">
          <div className="widget-title">My Tasks</div>
          {myTasks.map((t: any) => (
            <Link key={t.id} href={`/${orgSlug}/tasks/${t.id}/edit`} className="my-task-card">
              <div className="my-task-card-left">
                <div className="my-task-status-icon">
                  <span className="icon icon-filled">{t.status === 'TODO' ? 'radio_button_unchecked' : t.status === 'IN_PROGRESS' ? 'pending' : 'check_circle'}</span>
                </div>
                <div className="my-task-card-info">
                  <span className="my-task-card-title">{t.title}</span>
                  <div className="my-task-card-meta">
                    <span className="my-task-card-pri" style={{ color: PRI_COLOR[t.priority] }}>
                      <span className="icon" style={{fontSize: '14px', marginRight: 4}}>flag</span>
                      {t.priority}
                    </span>
                    {t.dueDate && (
                      <span className={`my-task-card-due${new Date(t.dueDate) < new Date() ? ' overdue' : ''}`}>
                        <span className="icon" style={{fontSize: '14px', marginRight: 4}}>event</span>
                        {new Date(t.dueDate).toLocaleDateString('en', { month: 'short', day: 'numeric' })}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div className="my-task-card-arrow">
                <span className="icon">chevron_right</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
