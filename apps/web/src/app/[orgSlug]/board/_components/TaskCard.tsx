'use client'

const PRIORITY_COLOR: Record<string, string> = {
  HIGH: '#e05252', MEDIUM: '#e09352', LOW: '#4caf7d'
}

export function TaskCard({ task, onEdit, onDelete }: {
  task: any; onEdit: () => void; onDelete: () => void
}) {
  return (
    <div className="task-card" id={`task-${task.id}`}>
      <div className="task-card__header">
        <span className="priority-badge"
          style={{ background: PRIORITY_COLOR[task.priority] ?? '#666' }}>
          {task.priority}
        </span>
        {task.dueDate && (
          <span className="due-chip">
            {new Date(task.dueDate).toLocaleDateString()}
          </span>
        )}
      </div>

      <h3 className="task-card__title">{task.title}</h3>

      {task.description && (
        <p className="task-card__desc">{task.description}</p>
      )}

      {task.assignee && (
        <div className="task-card__assignee">
          <span className="assignee-dot" />
          {task.assignee.email}
        </div>
      )}

      <div className="task-card__actions">
        <button id={`btn-edit-${task.id}`} className="btn-ghost btn-sm" onClick={onEdit}>
          Edit
        </button>
        <button id={`btn-delete-${task.id}`} className="btn-danger btn-sm" onClick={onDelete}>
          ✕
        </button>
      </div>
    </div>
  )
}
