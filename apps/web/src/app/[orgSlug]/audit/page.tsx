'use client'
import { useEffect, useState } from 'react'
import { api } from '@/lib/api-client'

function fmt(d: string) { return new Date(d).toLocaleString('en', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) }

const ACTION_COLOR: Record<string, string> = { CREATED: '#10b981', UPDATED: '#6366f1', DELETED: '#ef4444' }

export default function AuditPage() {
  const [logs,  setLogs]  = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [page,  setPage]  = useState(1)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState('')
  const [expanded, setExpanded] = useState<Set<string>>(new Set())
  const LIMIT = 15

  async function load(p = page) {
    setLoading(true)
    try {
      const d = await api.org.audit(p)
      setLogs(d.logs ?? []); setTotal(d.total ?? 0)
    } catch (e: any) { setError(e.message) }
    finally { setLoading(false) }
  }

  useEffect(() => { load(page) }, [page])

  function toggle(id: string) {
    setExpanded(s => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n })
  }

  const totalPages = Math.ceil(total / LIMIT)

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Audit Log</h1>
        <span className="page-sub">{total} events recorded</span>
      </div>

      {error && <div className="error-state"><span className="icon icon-sm">error</span><span>{error}</span></div>}

      <div className="audit-table">
        <div className="audit-header">
          <span>Time</span>
          <span>User</span>
          <span>Action</span>
          <span>Task</span>
          <span>IP</span>
          <span></span>
        </div>

        {loading && [1,2,3,4,5,6,7].map(i => (
          <div key={i} className="sk-audit-row" style={{ opacity: 1 - i * 0.07 }}>
            <div className="sk sk-expand" />
            <div className="sk sk-h12" style={{ width: `${50 + (i % 4) * 10}%` }} />
            <div className="sk sk-h14" style={{ width: 80 }} />
            <div className="sk sk-action-badge" style={{ borderRadius: 10 }} />
            <div className="sk sk-h14" style={{ width: `${40 + (i % 3) * 15}%` }} />
            <div className="sk sk-h12" style={{ width: 80 }} />
          </div>
        ))}


        {!loading && logs.map(l => {
          const open = expanded.has(l.id)
          const color = ACTION_COLOR[l.action] ?? '#6366f1'
          const hasDiff = l.oldValues || l.newValues
          return (
            <div key={l.id} className="audit-entry">
              <div className="audit-row" onClick={() => hasDiff && toggle(l.id)}>
                {hasDiff && <span className="audit-expand"><span className="icon icon-sm">{open ? 'expand_more' : 'chevron_right'}</span></span>}
                {!hasDiff && <span className="audit-expand" />}
                <span className="audit-time">{fmt(l.createdAt)}</span>
                <span className="audit-user">{l.actionBy?.email?.split('@')[0] ?? '—'}</span>
                <span className="audit-action" style={{ color }}>{l.action}</span>
                <span className="audit-task">{l.task?.title?.slice(0,30) ?? '—'}</span>
                <span className="audit-ip">{l.ipAddress ?? '—'}</span>
              </div>
              {open && hasDiff && (
                <div className="audit-diff">
                  <div className="diff-cols">
                    <div className="diff-col">
                      <div className="diff-label old">BEFORE</div>
                      <pre>{JSON.stringify(l.oldValues, null, 2)}</pre>
                    </div>
                    <div className="diff-col">
                      <div className="diff-label new">AFTER</div>
                      <pre>{JSON.stringify(l.newValues, null, 2)}</pre>
                    </div>
                  </div>
                  {l.userAgent && <p className="audit-ua">Browser: {l.userAgent}</p>}
                </div>
              )}
            </div>
          )
        })}

        {!loading && logs.length === 0 && (
          <div className="empty-state"><span className="icon icon-xl empty-icon">policy</span><p>No audit events yet</p></div>
        )}

        {totalPages > 1 && (
          <div className="pagination">
            <button className="pg-btn" disabled={page === 1} onClick={() => setPage(p => p - 1)}><span className="icon icon-sm">arrow_back</span> Prev</button>
            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map(p => (
              <button key={p} className={`pg-btn${p === page ? ' active' : ''}`} onClick={() => setPage(p)}>{p}</button>
            ))}
            <button className="pg-btn" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>Next <span className="icon icon-sm">arrow_forward</span></button>
          </div>
        )}
      </div>
    </div>
  )
}
