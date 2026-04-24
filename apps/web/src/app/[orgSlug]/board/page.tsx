'use client'
import { useEffect, useState } from 'react'
import { useOrgSlug } from '@/lib/use-org-slug'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { api } from '@/lib/api-client'
import { toast } from '@/lib/use-toast'

const COLS = [
  { key: 'TODO',        label: 'To Do',      color: '#6366f1' },
  { key: 'IN_PROGRESS', label: 'In Progress', color: '#f59e0b' },
  { key: 'DONE',        label: 'Done',        color: '#10b981' },
]
const PRI_COLOR: Record<string, string> = { HIGH: '#ef4444', MEDIUM: '#f59e0b', LOW: '#6366f1' }

export default function BoardPage() {
  const orgSlug = useOrgSlug()
  const router = useRouter()
  const [tasks,   setTasks]   = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState('')
  const [drawer,  setDrawer]  = useState<any>(null)
  const [ctx,     setCtx]     = useState<{ task: any; x: number; y: number } | null>(null)
  const [delConfirm, setDelConfirm] = useState<any>(null)
  const [filterPri,  setFilterPri]  = useState('ALL')
  const [filterAsgn, setFilterAsgn] = useState('ALL')

  async function load() {
    try {
      const d = await api.tasks.list('limit=50')
      setTasks(d.tasks ?? [])
    } catch (e: any) {
      if (e.message?.includes('Session')) router.push('/login')
      else setError(e.message)
    } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  // Close context menu on click elsewhere
  useEffect(() => {
    const h = () => setCtx(null)
    window.addEventListener('click', h)
    return () => window.removeEventListener('click', h)
  }, [])

  async function handleDelete(id: string) {
    try {
      await api.tasks.delete(id)
      setTasks(t => t.filter(x => x.id !== id))
      setDelConfirm(null)
      toast('Task deleted', 'warn')
    } catch (e: any) {
      setError(e.message)
      toast(e.message, 'error')
    }
  }

  const visible = tasks.filter(t =>
    (filterPri === 'ALL' || t.priority === filterPri) &&
    (filterAsgn === 'ALL' || (filterAsgn === 'MINE' ? t.assignedTo : !t.assignedTo))
  )

  if (loading) return (
    <div className="page">
      {/* Page header */}
      <div className="sk-page-header">
        <div className="sk sk-h28" style={{ width: 80 }} />
        <div className="sk sk-btn sk-h40" style={{ width: 120 }} />
      </div>
      {/* View tabs */}
      <div className="sk-view-tabs" style={{ marginBottom: 16 }}>
        {[80, 70, 100].map((w, i) => <div key={i} className="sk sk-tab" style={{ width: w }} />)}
      </div>
      {/* Filters */}
      <div className="sk-filter-bar" style={{ marginBottom: 20 }}>
        <div className="sk sk-filter" />
        <div className="sk sk-filter" />
      </div>
      {/* 3 Kanban columns */}
      <div className="sk-kanban">
        {COLS.map((c, ci) => (
          <div key={c.key} className="sk-kanban-col" style={{ borderTopColor: c.color }}>
            {/* Column header */}
            <div className="sk-col-header">
              <div className="sk sk-h18" style={{ width: 70 }} />
              <div className="sk sk-col-badge" style={{ background: c.color + '33' }} />
            </div>
            {/* Task cards */}
            {[1, 2, ci === 0 ? 3 : 0].filter(Boolean).map(i => (
              <div key={i} className="sk-task-card">
                <div className="sk sk-h12" style={{ width: 70 }} />
                <div className="sk sk-h16" style={{ width: `${60 + i * 12}%` }} />
                <div className="sk sk-h12" style={{ width: `${40 + i * 8}%` }} />
                <div className="sk-task-footer">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div className="sk sk-avatar-sm" />
                    <div className="sk sk-h12" style={{ width: 60 }} />
                  </div>
                  <div className="sk sk-h12" style={{ width: 48 }} />
                </div>
              </div>
            ))}
            <div className="sk sk-add-task" />
          </div>
        ))}
      </div>
    </div>
  )

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Board</h1>
        <Link href={`/${orgSlug}/tasks/new`} className="btn-primary">
          <span className="icon icon-sm" style={{marginRight:6}}>add</span>New Task
        </Link>
      </div>

      {/* View tabs */}
      <div className="view-tabs">
        <button className="view-tab active"><span className="icon icon-sm">view_kanban</span> Board</button>
        <Link href={`/${orgSlug}/list`} className="view-tab"><span className="icon icon-sm">format_list_bulleted</span> List</Link>
        <Link href={`/${orgSlug}/calendar`} className="view-tab"><span className="icon icon-sm">calendar_month</span> Calendar</Link>
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <select className="filter-sel" value={filterPri} onChange={e => setFilterPri(e.target.value)}>
          <option value="ALL">Priority: All</option>
          <option value="HIGH">High</option>
          <option value="MEDIUM">Medium</option>
          <option value="LOW">Low</option>
        </select>
        <select className="filter-sel" value={filterAsgn} onChange={e => setFilterAsgn(e.target.value)}>
          <option value="ALL">Assignee: All</option>
          <option value="MINE">Mine</option>
          <option value="UNASSIGNED">Unassigned</option>
        </select>
      </div>

      {error && <div className="error-state"><span className="icon icon-sm">error</span><span>{error}</span><button onClick={load}><span className="icon icon-sm">refresh</span> Retry</button></div>}

      {/* Kanban columns */}
      <div className="kanban-board">
        {COLS.map(col => {
          const colTasks = visible.filter(t => t.status === col.key)
          return (
            <div key={col.key} className="kanban-col" style={{ borderTop: `4px solid ${col.color}` } as any}>
              <div className="kanban-col-header">
                <div className="kanban-col-header-left">
                  <span className="col-label">{col.label}</span>
                  <span className="col-badge" style={{ background: col.color + '22', color: col.color }}>{colTasks.length}</span>
                </div>
              </div>

              <div className="kanban-cards-container">
                {colTasks.length === 0 && (
                  <div className="empty-col-msg">No tasks</div>
                )}

                {colTasks.map(task => {
                  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'DONE'
                  return (
                    <div key={task.id} className="task-card"
                      onContextMenu={e => { e.preventDefault(); setCtx({ task, x: e.clientX, y: e.clientY }) }}>
                      <div className="tc-header">
                        <span className="tc-priority" style={{ color: PRI_COLOR[task.priority] }}>
                          <span className="icon" style={{fontSize: '14px'}}>flag</span>
                          {task.priority}
                        </span>
                        <div className="tc-actions">
                          <button className="tc-btn" title="Edit" onClick={() => router.push(`/${orgSlug}/tasks/${task.id}/edit`)}><span className="icon icon-sm">edit</span></button>
                          <button className="tc-btn tc-del" title="Delete" onClick={() => setDelConfirm(task)}><span className="icon icon-sm">delete</span></button>
                        </div>
                      </div>
                      <button className="tc-title" onClick={() => setDrawer(task)}>{task.title}</button>
                      {task.description && <p className="tc-desc">{task.description}</p>}
                      <div className="tc-footer">
                        <span className="tc-assignee">
                          {task.assignee ? (() => {
                            const display = task.assignee.name || task.assignee.email?.split('@')[0] || '?'
                            const initial = display.charAt(0).toUpperCase()
                            return (
                              <>
                                <div className="tc-avatar" style={{ color: col.color }}>{initial}</div>
                                <span className="tc-assignee-name">{display}</span>
                              </>
                            )
                          })() : (
                            <>
                              <div className="tc-avatar" style={{ background: 'transparent', border: '1px dashed var(--border)' }}>
                                <span className="icon" style={{ fontSize: '14px' }}>person</span>
                              </div>
                              Unassigned
                            </>
                          )}
                        </span>
                        {task.dueDate && (
                          <span className={`tc-due${isOverdue ? ' overdue' : ''}`}>
                            <span className="icon" style={{fontSize: '14px'}}>event</span>
                            {new Date(task.dueDate).toLocaleDateString('en', { month: 'short', day: 'numeric' })}
                          </span>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>

              <Link href={`/${orgSlug}/tasks/new?status=${col.key}`} className="add-task-btn"><span className="icon icon-sm">add</span> Add Task</Link>
            </div>
          )
        })}
      </div>

      {/* Right-click context menu */}
      {ctx && (
        <div className="ctx-menu" style={{ top: ctx.y, left: ctx.x }} onClick={e => e.stopPropagation()}>
          <button className="ctx-item" onClick={() => { router.push(`/${orgSlug}/tasks/${ctx.task.id}/edit`); setCtx(null) }}><span className="icon icon-sm">edit</span> Edit</button>
          <button className="ctx-item" onClick={() => { navigator.clipboard.writeText(ctx.task.id); setCtx(null) }}><span className="icon icon-sm">content_copy</span> Copy ID</button>
          <div className="ctx-divider" />
          <button className="ctx-item ctx-danger" onClick={() => { setDelConfirm(ctx.task); setCtx(null) }}><span className="icon icon-sm">delete</span> Delete</button>
        </div>
      )}

      {/* Task detail drawer */}
      {drawer && (
        <div className="drawer-overlay" onClick={() => setDrawer(null)}>
          <div className="drawer" onClick={e => e.stopPropagation()}>
            <div className="drawer-header">
              <h2 className="drawer-title">{drawer.title}</h2>
              <button className="btn-ghost" onClick={() => setDrawer(null)}><span className="icon icon-sm">close</span></button>
            </div>
            <div className="drawer-badges">
              <span className="badge" style={{ color: PRI_COLOR[drawer.priority] }}><span className="icon icon-sm">circle</span> {drawer.priority}</span>
              <span className="badge">{drawer.status}</span>
            </div>
            {drawer.description && <p className="drawer-desc">{drawer.description}</p>}
            <div className="drawer-meta">
              <span>Due: {drawer.dueDate ? new Date(drawer.dueDate).toLocaleDateString() : '—'}</span>
              <span>Created: {new Date(drawer.createdAt).toLocaleDateString()}</span>
            </div>
            <div className="drawer-footer">
              <Link href={`/${orgSlug}/tasks/${drawer.id}/edit`} className="btn-primary" onClick={() => setDrawer(null)}><span className="icon icon-sm">open_in_new</span> Edit Full Page</Link>
              <button className="btn-danger" onClick={() => { setDelConfirm(drawer); setDrawer(null) }}><span className="icon icon-sm">delete</span> Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirmation inline popup */}
      {delConfirm && (
        <div className="confirm-overlay" onClick={() => setDelConfirm(null)}>
          <div className="confirm-box" onClick={e => e.stopPropagation()}>
            <p>Delete <strong>"{delConfirm.title}"</strong>?</p>
            <p className="confirm-sub">This is logged in the audit trail.</p>
            <div className="confirm-actions">
              <button className="btn-ghost" onClick={() => setDelConfirm(null)}>Cancel</button>
              <button className="btn-danger" onClick={() => handleDelete(delConfirm.id)}>Yes, Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
