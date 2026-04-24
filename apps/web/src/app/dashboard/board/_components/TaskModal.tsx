'use client'
import { useState } from 'react'
import { api } from '@/lib/api-client'

export function TaskModal({ task, onClose, onSaved }: {
  task: any | null; onClose: () => void; onSaved: () => void
}) {
  const isEdit = !!task
  const [form, setForm] = useState({
    title:       task?.title       ?? '',
    description: task?.description ?? '',
    status:      task?.status      ?? 'TODO',
    priority:    task?.priority    ?? 'MEDIUM',
    assignedTo:  task?.assignedTo  ?? '',
    dueDate:     task?.dueDate ? task.dueDate.slice(0, 10) : '',
    version:     task?.version     ?? 1
  })
  const [error, setError]   = useState('')
  const [saving, setSaving] = useState(false)

  const set = (k: string) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm(p => ({ ...p, [k]: e.target.value }))

  async function handleSave() {
    if (!form.title.trim()) { setError('Title is required'); return }
    setError(''); setSaving(true)
    try {
      const payload = {
        ...form,
        dueDate:    form.dueDate ? new Date(form.dueDate).toISOString() : undefined,
        assignedTo: form.assignedTo || undefined,
        version:    Number(form.version)
      }
      if (isEdit) {
        await api.tasks.update(task.id, payload)
      } else {
        await api.tasks.create(payload)
      }
      onSaved()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{isEdit ? 'Edit Task' : 'New Task'}</h2>
          <button id="btn-close-modal" className="btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>

        {error && <div className="error-banner" style={{ margin: '0 24px 0' }}>{error}</div>}

        <div className="modal-body">
          <label>Title *
            <input id="task-title" value={form.title} onChange={set('title')} required />
          </label>
          <label>Description
            <textarea id="task-desc" value={form.description} onChange={set('description')} rows={3} />
          </label>
          <div className="form-row">
            <label>Status
              <select id="task-status" value={form.status} onChange={set('status')}>
                <option value="TODO">TODO</option>
                <option value="IN_PROGRESS">IN PROGRESS</option>
                <option value="DONE">DONE</option>
              </select>
            </label>
            <label>Priority
              <select id="task-priority" value={form.priority} onChange={set('priority')}>
                <option value="LOW">LOW</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HIGH">HIGH</option>
              </select>
            </label>
          </div>
          <label>Due Date
            <input id="task-due" type="date" value={form.dueDate} onChange={set('dueDate')} />
          </label>
        </div>

        <div className="modal-footer">
          <button id="btn-cancel-modal" className="btn-ghost" onClick={onClose}>Cancel</button>
          <button id="btn-save-task" className="btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Task'}
          </button>
        </div>
      </div>
    </div>
  )
}
