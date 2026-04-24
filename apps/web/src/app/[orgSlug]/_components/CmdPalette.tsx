'use client'
import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'

export function CmdPalette({ orgSlug, onClose }: { orgSlug: string; onClose: () => void }) {
  const router  = useRouter()
  const ref     = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')

  const base = `/${orgSlug}`

  const ALL_ACTIONS = [
    { icon: 'add_task',             label: 'New Task',      shortcut: '⌘N', href: `${base}/tasks/new` },
    { icon: 'dashboard',            label: 'Dashboard',     shortcut: '',   href: `${base}/dashboard` },
    { icon: 'view_kanban',          label: 'Board View',    shortcut: '',   href: `${base}/board` },
    { icon: 'format_list_bulleted', label: 'List View',     shortcut: '',   href: `${base}/list` },
    { icon: 'calendar_month',       label: 'Calendar',      shortcut: '',   href: `${base}/calendar` },
    { icon: 'group',                label: 'Members',       shortcut: '',   href: `${base}/members` },
    { icon: 'policy',               label: 'Audit Log',     shortcut: '',   href: `${base}/audit` },
    { icon: 'settings',             label: 'Settings',      shortcut: '',   href: `${base}/settings` },
  ]

  const actions = ALL_ACTIONS.filter(a =>
    !query || a.label.toLowerCase().includes(query.toLowerCase())
  )

  useEffect(() => { ref.current?.focus() }, [])
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])

  return (
    <div className="cmd-overlay" onClick={onClose}>
      <div className="cmd-box" onClick={e => e.stopPropagation()}>
        <div className="cmd-search-row">
          <span className="icon icon-md cmd-search-icon">search</span>
          <input
            ref={ref}
            className="cmd-input"
            placeholder="Type a command or search…"
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </div>
        <div className="cmd-divider" />
        <div className="cmd-section-label">QUICK ACTIONS</div>
        {actions.map((a, i) => (
          <button key={i} className="cmd-item" onClick={() => { router.push(a.href); onClose() }}>
            <span className="icon icon-md cmd-item-icon">{a.icon}</span>
            <span className="cmd-item-label">{a.label}</span>
            {a.shortcut && <kbd className="cmd-shortcut">{a.shortcut}</kbd>}
          </button>
        ))}
        {actions.length === 0 && (
          <div style={{ padding: '16px 20px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            No results for "{query}"
          </div>
        )}
      </div>
    </div>
  )
}
