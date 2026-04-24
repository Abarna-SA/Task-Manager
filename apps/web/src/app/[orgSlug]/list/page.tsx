'use client'
import { useEffect, useState } from 'react'
import { useOrgSlug } from '@/lib/use-org-slug'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { api } from '@/lib/api-client'
import { toast } from '@/lib/use-toast'

const PRI_COLOR: Record<string, string> = { HIGH: '#ef4444', MEDIUM: '#f59e0b', LOW: '#6366f1' }
const STATUS_COLOR: Record<string, string> = { TODO: '#6366f1', IN_PROGRESS: '#f59e0b', DONE: '#10b981' }

export default function ListView() {
  const orgSlug = useOrgSlug()
  const router = useRouter()
  const [tasks,   setTasks]   = useState<any[]>([])
  const [total,   setTotal]   = useState(0)
  const [page,    setPage]    = useState(1)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState('')
  const [filterPri,    setFilterPri]    = useState('ALL')
  const [filterStatus, setFilterStatus] = useState('ALL')
  const [delConfirm,   setDelConfirm]   = useState<any>(null)
  const LIMIT = 10

  async function load(p = page) {
    setLoading(true)
    try {
      const qs = [`page=${p}`, `limit=${LIMIT}`,
        filterPri    !== 'ALL' ? `priority=${filterPri}`    : '',
        filterStatus !== 'ALL' ? `status=${filterStatus}`   : '',
      ].filter(Boolean).join('&')
      const d = await api.tasks.list(qs)
      setTasks(d.tasks ?? []); setTotal(d.total ?? 0)
    } catch (e: any) { setError(e.message) }
    finally { setLoading(false) }
  }

  useEffect(() => { load(1); setPage(1) }, [filterPri, filterStatus])
  useEffect(() => { load(page) }, [page])

  async function handleDelete(id: string) {
    try {
      await api.tasks.delete(id)
      setDelConfirm(null)
      toast('Task deleted', 'warn')
      load(page)
    } catch (e: any) {
      setError(e.message)
      toast(e.message, 'error')
    }
  }

  const totalPages = Math.ceil(total / LIMIT)

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Tasks</h1>
        <Link href={`/${orgSlug}/tasks/new`} className="btn-primary"><span className="icon icon-sm" style={{marginRight:6}}>add</span>New Task</Link>
      </div>

      <div className="view-tabs">
        <Link href={`/${orgSlug}/board`} className="view-tab"><span className="icon icon-sm">view_kanban</span> Board</Link>
        <button className="view-tab active"><span className="icon icon-sm">format_list_bulleted</span> List</button>
        <Link href={`/${orgSlug}/calendar`} className="view-tab"><span className="icon icon-sm">calendar_month</span> Calendar</Link>
      </div>

      <div className="filter-bar">
        <select className="filter-sel" value={filterPri} onChange={e => setFilterPri(e.target.value)}>
          <option value="ALL">Priority: All</option>
          <option value="HIGH">High</option>
          <option value="MEDIUM">Medium</option>
          <option value="LOW">Low</option>
        </select>
        <select className="filter-sel" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="ALL">Status: All</option>
          <option value="TODO">TODO</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="DONE">Done</option>
        </select>
      </div>

      {error && <div className="error-state"><span className="icon icon-sm">error</span><span>{error}</span><button onClick={() => load()}>Retry</button></div>}

      <div className="list-table-wrap">
        <div className="list-table">
        <div className="list-header">
          <span className="lt-col"></span>
          <span className="lt-title">Title</span>
          <span className="lt-col">Priority</span>
          <span className="lt-col">Status</span>
          <span className="lt-col">Due</span>
          <span className="lt-col">Actions</span>
        </div>

        {loading && [1,2,3,4,5,6].map(i => (
          <div key={i} className="list-row" style={{ opacity: 1 - i * 0.08 }}>
            {/* checkbox col */}
            <div className="lt-col"><div className="sk sk-h18" style={{ width: 18, borderRadius: 4 }} /></div>
            {/* title col */}
            <div className="lt-title"><div className="sk sk-h14" style={{ width: `${50 + (i % 3) * 15}%` }} /></div>
            {/* priority badge */}
            <div className="lt-col"><div className="sk sk-h20" style={{ width: 64, borderRadius: 10 }} /></div>
            {/* status chip */}
            <div className="lt-col"><div className="sk sk-h20" style={{ width: 80, borderRadius: 10 }} /></div>
            {/* due date */}
            <div className="lt-col"><div className="sk sk-h14" style={{ width: 60 }} /></div>
            {/* actions */}
            <div className="lt-col"><div className="sk sk-h28" style={{ width: 56, borderRadius: 6 }} /></div>
          </div>
        ))}


        {!loading && tasks.length === 0 && (
          <div className="empty-state">
            <span className="empty-icon">✓</span>
            <p>No tasks yet</p>
            <Link href={`/${orgSlug}/tasks/new`} className="btn-primary"><span className="icon icon-sm">add</span> Create First Task</Link>
          </div>
        )}

        {!loading && tasks.map(t => {
          const isOverdue = t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'DONE'
          return (
            <div key={t.id} className="list-row">
              <input type="checkbox" className="lt-check" readOnly checked={t.status === 'DONE'} />
              <Link href={`/${orgSlug}/tasks/${t.id}/edit`} className="lt-link">{t.title}</Link>
              <span className="lt-col"><span className="pri-dot" style={{ color: PRI_COLOR[t.priority] }}>●</span> {t.priority}</span>
              <span className="lt-col"><span className="status-chip" style={{ background: STATUS_COLOR[t.status] + '22', color: STATUS_COLOR[t.status] }}>{t.status}</span></span>
              <span className={`lt-col${isOverdue ? ' overdue' : ''}`}>{t.dueDate ? new Date(t.dueDate).toLocaleDateString('en', { month: 'short', day: 'numeric' }) : '—'}</span>
              <span className="lt-col lt-acts">
                <Link href={`/${orgSlug}/tasks/${t.id}/edit`} className="act-btn" title="Edit"><span className="icon icon-sm">edit</span></Link>
                <button className="act-btn danger" title="Delete" onClick={() => setDelConfirm(t)}><span className="icon icon-sm">delete</span></button>
              </span>
            </div>
          )
        })}

        {totalPages > 1 && (
          <div className="pagination">
            <button className="pg-btn" disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map(p => (
              <button key={p} className={`pg-btn${p === page ? ' active' : ''}`} onClick={() => setPage(p)}>{p}</button>
            ))}
            <button className="pg-btn" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>Next →</button>
          </div>
        )}
      </div>
    </div>

      {delConfirm && (
        <div className="confirm-overlay" onClick={() => setDelConfirm(null)}>
          <div className="confirm-box" onClick={e => e.stopPropagation()}>
            <p>Delete <strong>"{delConfirm.title}"</strong>?</p>
            <p className="confirm-sub">This is logged in the audit trail.</p>
            <div className="confirm-actions">
              <button className="btn-ghost" onClick={() => setDelConfirm(null)}>Cancel</button>
              <button className="btn-danger" onClick={() => handleDelete(delConfirm.id)}><span className="icon icon-sm">delete</span> Yes, Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
