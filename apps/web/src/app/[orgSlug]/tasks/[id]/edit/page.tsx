'use client'
import { useEffect, useState, useCallback, useRef } from 'react'
import { useOrgSlug } from '@/lib/use-org-slug'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { api } from '@/lib/api-client'
import { toast } from '@/lib/use-toast'

type Member = { id: string; name: string | null; email: string; role: string }

// ── Friendly field labels ──────────────────────────────────────────────────
const FIELD_LABEL: Record<string, string> = {
  title: 'title', description: 'description', status: 'status',
  priority: 'priority', assignedTo: 'assignee', dueDate: 'due date',
}
const STATUS_LABEL: Record<string, string> = { TODO: 'To Do', IN_PROGRESS: 'In Progress', DONE: 'Done' }
const PRI_LABEL:    Record<string, string> = { HIGH: 'High', MEDIUM: 'Medium', LOW: 'Low' }

function friendlyVal(key: string, val: any, members: Member[]): string {
  if (val === null || val === undefined || val === '') return '—'
  if (key === 'status')     return STATUS_LABEL[val] ?? val
  if (key === 'priority')   return PRI_LABEL[val] ?? val
  if (key === 'assignedTo') {
    const m = members.find(m => m.id === val)
    return m ? (m.name || m.email) : val
  }
  if (key === 'dueDate')    return new Date(val).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' })
  if (key === 'description') {
    const preview = String(val).slice(0, 40)
    return preview.length < String(val).length ? `"${preview}…"` : `"${preview}"`
  }
  return String(val)
}

/** Parse oldValues/newValues — only return fields that actually changed */
function parseChanges(log: any, members: Member[]): string[] {
  const lines: string[] = []
  const old = log.oldValues ?? {}
  const nxt = log.newValues ?? {}
  const descV = typeof nxt._descriptionVersion === 'number' ? nxt._descriptionVersion : null

  for (const key of Object.keys(nxt)) {
    if (key.startsWith('_')) continue
    const from = friendlyVal(key, old[key], members)
    const to   = friendlyVal(key, nxt[key], members)

    // Skip if nothing actually changed (guards legacy logs that stored all fields)
    if (from === to) continue

    if (key === 'description') {
      if (descV !== null) {
        lines.push(`description → v${descV} (was v${descV - 1})`)
      } else {
        lines.push('description updated')
      }
    } else {
      lines.push(`${FIELD_LABEL[key] ?? key}: ${from} → ${to}`)
    }
  }
  return lines
}

function fmtTime(d: string) {
  return new Date(d).toLocaleString('en', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export default function EditTaskPage({ params }: { params: { id: string } }) {
  const orgSlug = useOrgSlug()
  const router  = useRouter()

  const [task,       setTask]       = useState<any>(null)
  const [logs,       setLogs]       = useState<any[]>([])
  const [form,       setForm]       = useState<any>(null)
  const [origForm,   setOrigForm]   = useState<any>(null)   // baseline for dirty check
  const [errors,     setErrors]     = useState<Record<string,string>>({})
  const [error,      setError]      = useState('')
  const [saving,     setSaving]     = useState(false)
  const [loaded,     setLoaded]     = useState(false)
  const [delConfirm, setDelConfirm] = useState(false)
  const [members,      setMembers]      = useState<Member[]>([])
  const [descExpanded,  setDescExpanded]  = useState(false)   // show v-history panel
  const [expandedLogs,  setExpandedLogs]  = useState<Set<string>>(new Set()) // accordion

  const toggleLog = (id: string) =>
    setExpandedLogs(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s })

  // dirty = form differs from what was last saved
  const isDirty = form && origForm && JSON.stringify(form) !== JSON.stringify(origForm)

  // Warn on browser close/refresh if dirty
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (isDirty) { e.preventDefault(); e.returnValue = '' }
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [isDirty])

  useEffect(() => {
    Promise.all([
      api.tasks.get(params.id),
      api.tasks.members().catch(() => ({ data: [] }))
    ]).then(([res, membersRes]: any[]) => {
      const t = res?.data ?? res
      setTask(t)
      setMembers(membersRes?.data ?? [])
      const f = {
        title:       t.title       ?? '',
        description: t.description ?? '',
        status:      t.status      ?? 'TODO',
        priority:    t.priority    ?? 'MEDIUM',
        assignedTo:  t.assignedTo  ?? '',
        dueDate:     t.dueDate ? t.dueDate.slice(0, 10) : '',
        version:     t.version     ?? 1,
      }
      setForm(f)
      setOrigForm(f)
      api.tasks.logs(params.id)
        .then((l: any) => setLogs(l?.logs ?? l?.data ?? []))
        .catch(() => {})
    }).catch((e: any) => {
      setError(e.message)
      toast(e.message, 'error')
    }).finally(() => setLoaded(true))
  }, [params.id])

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm((p: any) => ({ ...p, [k]: e.target.value }))
    if (errors[k]) setErrors(prev => { const n = {...prev}; delete n[k]; return n })
  }

  function validate(): boolean {
    const e: Record<string, string> = {}
    if (!form.title?.trim())  e.title = 'Title is required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function handleSave(ev: React.FormEvent) {
    ev.preventDefault()
    if (!validate()) return
    setError(''); setSaving(true)
    try {
      await api.tasks.update(params.id, {
        ...form,
        dueDate:    form.dueDate ? new Date(form.dueDate).toISOString() : undefined,
        assignedTo: form.assignedTo || undefined,
        version:    Number(form.version),
      })
      // refresh logs after save
      const [updated, freshLogs] = await Promise.all([
        api.tasks.get(params.id),
        api.tasks.logs(params.id).catch(() => ({ logs: [] }))
      ])
      const t = (updated as any)?.data ?? updated
      const newF = { ...form, version: t.version }
      setForm(newF); setOrigForm(newF)
      setTask(t)
      setLogs((freshLogs as any)?.logs ?? (freshLogs as any)?.data ?? logs)
      toast('Task updated successfully', 'success')
    } catch (e: any) {
      const msg = e.message?.includes('version') || e.message?.includes('conflict')
        ? 'Task was updated by someone else. Refresh and try again.'
        : e.message
      setError(msg)
      toast(msg, 'error')
    } finally { setSaving(false) }
  }

  async function handleDelete() {
    try {
      await api.tasks.delete(params.id)
      toast('Task deleted', 'warn')
      router.push(`/${orgSlug}/board`)
    } catch (e: any) { setError(e.message); toast(e.message, 'error') }
  }

  if (!loaded) return (
    <div className="page">
      {/* page-back */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 24 }}>
        <div className="sk sk-h12" style={{ width: 100 }} />
        <div className="sk sk-h28" style={{ width: 140 }} />
      </div>
      {/* two-panel skeleton */}
      <div className="sk-task-form">
        {/* Main panel */}
        <div className="sk-task-panel">
          <div className="sk sk-h12" style={{ width: 90 }} />
          {/* Title field */}
          <div className="sk-form-field">
            <div className="sk sk-h12" style={{ width: 50 }} />
            <div className="sk sk-form-input" />
          </div>
          {/* Description field */}
          <div className="sk-form-field">
            <div className="sk sk-h12" style={{ width: 80 }} />
            <div className="sk sk-form-textarea" />
          </div>
          {/* Activity section */}
          <div className="sk sk-h12" style={{ width: 70, marginTop: 8 }} />
          {[1,2,3].map(i => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
              <div className="sk" style={{ width: 8, height: 8, borderRadius: '50%' }} />
              <div className="sk sk-h12" style={{ width: `${35 + i * 12}%` }} />
              <div className="sk sk-h12" style={{ width: 60, marginLeft: 'auto' }} />
            </div>
          ))}
          {/* Actions */}
          <div className="sk-form-actions">
            <div className="sk sk-form-btn" style={{ width: 100 }} />
            <div className="sk sk-form-btn" style={{ width: 80 }} />
            <div className="sk sk-form-btn" style={{ width: 120 }} />
          </div>
        </div>
        {/* Properties panel */}
        <div className="sk-task-panel">
          <div className="sk sk-h12" style={{ width: 90 }} />
          {['Status', 'Priority', 'Assignee', 'Due Date'].map(f => (
            <div key={f} className="sk-form-field">
              <div className="sk sk-h12" style={{ width: 60 }} />
              <div className="sk sk-form-input" />
            </div>
          ))}
          <div className="sk sk-h24" style={{ borderRadius: 6 }} />
        </div>
      </div>
    </div>
  )

  if (error && !task) return (
    <div className="page">
      <div className="error-state">
        <span className="icon icon-sm">error</span>
        <span>{error}</span>
        <Link href={`/${orgSlug}/board`}><span className="icon icon-sm">arrow_back</span> Back</Link>
      </div>
    </div>
  )

  if (!task || !form) return null

  const assignedMember   = members.find(m => m.id === form.assignedTo)
  // Build description version history from audit logs
  const descLogs = logs.filter((l: any) => l.newValues?.description !== undefined)
  // v1 = task.description at creation, subsequent edits are v2, v3...
  const descVersions = [
    { v: 1, content: (() => {
        // Walk backwards through desc logs to find original
        let content = task.description ?? ''
        for (let i = descLogs.length - 1; i >= 0; i--) {
          content = descLogs[i].oldValues?.description ?? content
        }
        return content
      })(), createdAt: task.createdAt, who: null },
    ...descLogs.map((l: any, i: number) => ({
      v: i + 2,
      content:   l.newValues.description ?? '',
      createdAt: l.createdAt,
      who:       l.actionBy?.email?.split('@')[0] ?? 'system',
    }))
  ]

  return (
    <div className="page">
      {/* Page header with unsaved indicator */}
      <div className="page-header">
        <div className="page-back">
          <Link href={`/${orgSlug}/board`} className="back-link">
            <span className="icon icon-sm">arrow_back</span> Back to Board
          </Link>
          <h1 className="page-title">
            Edit Task
            {isDirty && (
              <span className="unsaved-badge">
                <span className="icon icon-sm" style={{ fontSize: 12 }}>fiber_manual_record</span>
                Unsaved changes
              </span>
            )}
          </h1>
        </div>
      </div>

      {error && (
        <div className="error-state" style={{ marginBottom: 16 }}>
          <span className="icon icon-sm">error</span><span>{error}</span>
        </div>
      )}

      <form className="task-form" onSubmit={handleSave}>
        <div className="task-form-grid">

          {/* ── Left — Task Details ───────────────────────────────────────── */}
          <div className="task-form-main">
            <div className="form-section-title">TASK DETAILS</div>

            {/* Title */}
            <label className="form-label">
              Title <span style={{ color: 'var(--danger)' }}>*</span>
              <input
                className={`form-input${errors.title ? ' input-error' : ''}`}
                value={form.title} onChange={set('title')}
                placeholder="Task title"
              />
              {errors.title && <span className="field-error">{errors.title}</span>}
            </label>

            {/* Description + version history */}
            <label className="form-label">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                <span>Description</span>
                {descVersions.length > 1 && (
                  <button type="button" className="desc-history-toggle"
                    onClick={() => setDescExpanded(x => !x)}>
                    <span className="icon icon-sm">history</span>
                    {descExpanded ? 'Hide history' : `v${descVersions.length} · ${descVersions.length - 1} revision${descVersions.length > 2 ? 's' : ''}`}
                  </button>
                )}
              </div>
              <textarea className="form-textarea" rows={5}
                value={form.description} onChange={set('description')}
                placeholder="Describe this task…" />
            </label>

            {/* Description version history panel */}
            {descExpanded && descVersions.length > 1 && (
              <div className="desc-history-panel">
                <div className="desc-history-title">
                  <span className="icon icon-sm">history</span> Description History
                </div>
                {[...descVersions].reverse().map(dv => (
                  <div key={dv.v} className={`desc-version-row${dv.v === descVersions.length ? ' desc-version-current' : ''}`}>
                    <div className="desc-version-header">
                      <span className="desc-version-badge">v{dv.v}</span>
                      {dv.v === descVersions.length && <span className="desc-version-current-label">current</span>}
                      <span className="desc-version-meta">
                        {dv.who ? `@${dv.who}` : 'Created'} · {fmtTime(dv.createdAt)}
                      </span>
                    </div>
                    <div className="desc-version-content">
                      {dv.content || <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>Empty</span>}
                    </div>
                    {dv.v < descVersions.length && (
                      <button type="button" className="desc-restore-btn"
                        onClick={() => { setForm((p: any) => ({ ...p, description: dv.content })); toast(`Restored to v${dv.v}`, 'success') }}>
                        <span className="icon icon-sm">restore</span> Restore v{dv.v}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* ── Activity (Jira-style field diffs) ──────────────────────── */}
            <div className="form-section-title" style={{ marginTop: 24 }}>ACTIVITY</div>
            <div className="activity-log">
              {logs.length === 0 && <p className="text-muted">No activity yet.</p>}
              {logs.slice(0, 8).map((l: any) => {
                const changes   = l.action === 'UPDATED' ? parseChanges(l, members) : []
                const hasDetail = changes.length > 0
                const isOpen    = expandedLogs.has(l.id)

                return (
                  <div key={l.id} className="act-accordion">
                    {/* ── Header row — always visible ── */}
                    <div
                      className={`act-accordion-header${hasDetail ? ' act-clickable' : ''}`}
                      onClick={() => hasDetail && toggleLog(l.id)}
                    >
                      <span className={`act-dot act-${l.action?.toLowerCase()}`} />
                      <div className="act-header">
                        <span className="act-who">@{l.actionBy?.email?.split('@')[0] ?? 'system'}</span>
                        <span className="act-what">
                          {l.action === 'CREATED' ? ' created this task' :
                           l.action === 'DELETED' ? ' deleted this task' :
                           changes.length > 0 ? ` changed ${changes.length} field${changes.length > 1 ? 's' : ''}` :
                           ' updated (no changes recorded)'}
                        </span>
                        <span className="act-time"> · {fmtTime(l.createdAt)}</span>
                      </div>
                      {hasDetail && (
                        <span className={`act-chevron icon icon-sm${isOpen ? ' act-chevron-open' : ''}`}>
                          expand_more
                        </span>
                      )}
                    </div>

                    {/* ── Change detail — only shown when expanded ── */}
                    {hasDetail && isOpen && (
                      <ul className="act-changes">
                        {changes.map((c, i) => (
                          <li key={i} className="act-change-line">
                            <span className="icon act-change-icon">edit</span>
                            {c}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )
              })}
              <Link href={`/${orgSlug}/audit`} className="act-all-link">
                View full audit log <span className="icon icon-sm">arrow_forward</span>
              </Link>
            </div>

            {/* ── Actions ──────────────────────────────────────────────────── */}
            <div className="form-actions" style={{ marginTop: 24 }}>
              <button type="button" className="btn-danger" onClick={() => setDelConfirm(true)} title="Delete Task">
                <span className="icon icon-sm">delete</span>
              </button>
              <Link href={`/${orgSlug}/board`} className="btn-ghost">Cancel</Link>
              <button type="submit" className="btn-primary" disabled={saving || !isDirty}>
                {saving
                  ? <><span className="icon icon-sm">hourglass_empty</span> Saving…</>
                  : <><span className="icon icon-sm">save</span> Save Changes</>
                }
              </button>
            </div>
          </div>

          {/* ── Right — Properties ───────────────────────────────────────── */}
          <div className="task-form-side">
            <div className="form-section-title">PROPERTIES</div>

            <label className="form-label">Status
              <select className="form-select" value={form.status} onChange={set('status')}>
                <option value="TODO">To Do</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="DONE">Done</option>
              </select>
            </label>

            <label className="form-label">Priority
              <select className="form-select" value={form.priority} onChange={set('priority')}>
                <option value="HIGH">High</option>
                <option value="MEDIUM">Medium</option>
                <option value="LOW">Low</option>
              </select>
            </label>

            <label className="form-label">Assignee
              <select className="form-select" value={form.assignedTo} onChange={set('assignedTo')}>
                <option value="">— Unassigned —</option>
                {members.map(m => (
                  <option key={m.id} value={m.id}>
                    {m.name ? `${m.name} (${m.email})` : m.email}
                    {m.role === 'ADMIN' ? ' · Admin' : ' · Member'}
                  </option>
                ))}
              </select>
              {assignedMember && (
                <span className="input-hint" style={{ marginTop: 6 }}>
                  Assigned to {assignedMember.name || assignedMember.email} · {assignedMember.role}
                </span>
              )}
            </label>

            <label className="form-label">Due Date
              <input type="date" className="form-input" value={form.dueDate} onChange={set('dueDate')} />
            </label>

            <div className="version-info">
              version: {form.version} <span className="text-muted">(auto-managed)</span>
              {descVersions.length > 1 && (
                <span className="text-muted" style={{ display: 'block', marginTop: 4 }}>
                  description: v{descVersions.length}
                </span>
              )}
            </div>
          </div>
        </div>
      </form>

      {delConfirm && (
        <div className="confirm-overlay" onClick={() => setDelConfirm(false)}>
          <div className="confirm-box" onClick={e => e.stopPropagation()}>
            <p>Delete <strong>"{task.title}"</strong>?</p>
            <p className="confirm-sub">This action is logged in the audit trail.</p>
            <div className="confirm-actions">
              <button className="btn-ghost" onClick={() => setDelConfirm(false)}>Cancel</button>
              <button className="btn-danger" onClick={handleDelete}>
                <span className="icon icon-sm">delete</span> Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
