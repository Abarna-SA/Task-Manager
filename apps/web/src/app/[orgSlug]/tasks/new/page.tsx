'use client'
import { Suspense } from 'react'
import { useState, useEffect } from 'react'
import { useOrgSlug } from '@/lib/use-org-slug'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { api } from '@/lib/api-client'
import { toast } from '@/lib/use-toast'

type Member = { id: string; name: string | null; email: string; role: string }

function NewTaskPageInner() {
  const orgSlug = useOrgSlug()
  const router  = useRouter()
  const sp      = useSearchParams()

  const [form, setForm] = useState({
    title: '', description: '', status: sp.get('status') ?? 'TODO',
    priority: 'MEDIUM', assignedTo: '', dueDate: '',
  })
  const [error,          setError]          = useState('')
  const [saving,         setSaving]         = useState(false)
  const [members,        setMembers]        = useState<Member[]>([])
  const [membersLoading, setMembersLoading] = useState(true)

  useEffect(() => {
    api.tasks.members()
      .then((res: any) => setMembers(res?.data ?? []))
      .catch(() => {})
      .finally(() => setMembersLoading(false))
  }, [])

  if (membersLoading) return (
    <div className="page">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 24 }}>
        <div className="sk sk-h12" style={{ width: 100 }} />
        <div className="sk sk-h28" style={{ width: 100 }} />
      </div>
      <div className="sk-task-form">
        <div className="sk-task-panel">
          <div className="sk sk-h12" style={{ width: 90 }} />
          <div className="sk-form-field">
            <div className="sk sk-h12" style={{ width: 50 }} />
            <div className="sk sk-form-input" />
          </div>
          <div className="sk-form-field">
            <div className="sk sk-h12" style={{ width: 80 }} />
            <div className="sk sk-form-textarea" />
          </div>
          <div className="sk-form-actions">
            <div className="sk sk-form-btn" style={{ width: 80 }} />
            <div className="sk sk-form-btn" style={{ width: 120 }} />
          </div>
        </div>
        <div className="sk-task-panel">
          <div className="sk sk-h12" style={{ width: 90 }} />
          {['Status','Priority','Assignee','Due Date'].map(f => (
            <div key={f} className="sk-form-field">
              <div className="sk sk-h12" style={{ width: 60 }} />
              <div className="sk sk-form-input" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(p => ({ ...p, [k]: e.target.value }))

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!form.title.trim()) { setError('Title is required'); return }
    setError(''); setSaving(true)
    try {
      await api.tasks.create({
        ...form,
        dueDate:    form.dueDate    ? new Date(form.dueDate).toISOString() : undefined,
        assignedTo: form.assignedTo || undefined,
      })
      toast('Task created successfully', 'success')
      router.push(`/${orgSlug}/board`)
    } catch (e: any) {
      setError(e.message)
      toast(e.message, 'error')
    } finally { setSaving(false) }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div className="page-back">
          <Link href={`/${orgSlug}/board`} className="back-link">
            <span className="icon icon-sm">arrow_back</span> Back to Board
          </Link>
          <h1 className="page-title">New Task</h1>
        </div>
      </div>

      {error && (
        <div className="error-state" style={{ marginBottom: 16 }}>
          <span className="icon icon-sm">error</span><span>{error}</span>
        </div>
      )}

      <form className="task-form" onSubmit={handleCreate}>
        <div className="task-form-grid">
          {/* Left — Task Details */}
          <div className="task-form-main">
            <div className="form-section-title">TASK DETAILS</div>

            <label className="form-label">Title *
              <input id="task-title" className="form-input" value={form.title}
                onChange={set('title')} placeholder="Task title" required />
            </label>

            <label className="form-label">Description
              <textarea id="task-desc" className="form-textarea" rows={5} value={form.description}
                onChange={set('description')} placeholder="Describe this task…" />
            </label>

            <div className="form-actions">
              <Link href={`/${orgSlug}/board`} className="btn-ghost">Cancel</Link>
              <button id="btn-create-task" type="submit" className="btn-primary" disabled={saving}>
                {saving
                  ? <><span className="icon icon-sm">hourglass_empty</span> Creating…</>
                  : <><span className="icon icon-sm">add_task</span> Create Task</>
                }
              </button>
            </div>
          </div>

          {/* Right — Properties */}
          <div className="task-form-side">
            <div className="form-section-title">PROPERTIES</div>

            <label className="form-label">Status
              <select id="task-status" className="form-select" value={form.status} onChange={set('status')}>
                <option value="TODO">To Do</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="DONE">Done</option>
              </select>
            </label>

            <label className="form-label">Priority
              <select id="task-priority" className="form-select" value={form.priority} onChange={set('priority')}>
                <option value="HIGH">High</option>
                <option value="MEDIUM">Medium</option>
                <option value="LOW">Low</option>
              </select>
            </label>

            <label className="form-label">Assignee
              <select
                id="task-assignee"
                className="form-select"
                value={form.assignedTo}
                onChange={set('assignedTo')}
              >
                <option value="">— Unassigned —</option>
                {members.map(m => (
                  <option key={m.id} value={m.id}>
                    {m.name ? `${m.name} (${m.email})` : m.email}
                    {m.role === 'ADMIN' ? ' · Admin' : ' · Member'}
                  </option>
                ))}
              </select>
            </label>

            <label className="form-label">Due Date
              <input id="task-due" type="date" className="form-input" value={form.dueDate}
                onChange={set('dueDate')} />
            </label>
          </div>
        </div>
      </form>
    </div>
  )
}

export default function NewTaskPage() {
  return (
    <Suspense fallback={<div className="page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}><div className="spinner" /></div>}>
      <NewTaskPageInner />
    </Suspense>
  )
}
