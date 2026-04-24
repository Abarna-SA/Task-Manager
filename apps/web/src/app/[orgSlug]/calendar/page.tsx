'use client'
import { useEffect, useState, useMemo } from 'react'
import { useOrgSlug } from '@/lib/use-org-slug'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { api } from '@/lib/api-client'

// ─── constants ───────────────────────────────────────────────────────────────
const PRI_COLOR: Record<string, string> = { HIGH: '#ef4444', MEDIUM: '#f59e0b', LOW: '#6366f1' }
const STATUS_COLOR: Record<string, string> = { TODO: '#6366f1', IN_PROGRESS: '#f59e0b', DONE: '#10b981' }
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['January','February','March','April','May','June',
                'July','August','September','October','November','December']

// ─── helpers ─────────────────────────────────────────────────────────────────
function isoDate(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
}
function taskDueOn(task: any, dateStr: string) {
  if (!task.dueDate) return false
  return isoDate(new Date(task.dueDate)) === dateStr
}

// ─── component ───────────────────────────────────────────────────────────────
export default function CalendarPage() {
  const orgSlug = useOrgSlug()
  const router   = useRouter()
  const today    = new Date()
  const [tasks,    setTasks]    = useState<any[]>([])
  const [loading,  setLoading]  = useState(true)
  const [error,    setError]    = useState('')
  const [year,     setYear]     = useState(today.getFullYear())
  const [month,    setMonth]    = useState(today.getMonth())          // 0-indexed
  const [selected, setSelected] = useState<string | null>(null)       // 'YYYY-MM-DD'
  const [drawer,   setDrawer]   = useState(false)

  // ── fetch all tasks (up to 50) ───────────────────────────────────────────
  useEffect(() => {
    api.tasks.list('limit=50')
      .then(d => setTasks(d.tasks ?? []))
      .catch(e => {
        if (e.message?.includes('Session')) router.push('/login')
        else setError(e.message)
      })
      .finally(() => setLoading(false))
  }, [])

  // ── calendar grid computation ────────────────────────────────────────────
  const { cells, firstDay, daysInMonth } = useMemo(() => {
    const first    = new Date(year, month, 1)
    const firstDay = first.getDay()                    // 0=Sun
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    // prefix empty cells + day cells
    const cells = [
      ...Array(firstDay).fill(null),
      ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
    ]
    return { cells, firstDay, daysInMonth }
  }, [year, month])

  function prevMonth() {
    if (month === 0) { setMonth(11); setYear(y => y - 1) }
    else setMonth(m => m - 1)
  }
  function nextMonth() {
    if (month === 11) { setMonth(0); setYear(y => y + 1) }
    else setMonth(m => m + 1)
  }

  function openDay(day: number) {
    const ds = `${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`
    setSelected(ds); setDrawer(true)
  }

  const selectedTasks = selected
    ? tasks.filter(t => taskDueOn(t, selected))
    : []

  // ─── render ────────────────────────────────────────────────────────────────
  return (
    <div className="page">
      {/* ── header ── */}
      <div className="page-header">
        <h1 className="page-title">Calendar</h1>
        <Link href={`/${orgSlug}/tasks/new`} className="btn-primary"><span className="icon icon-sm" style={{marginRight:6}}>add</span>New Task</Link>
      </div>

      {/* ── view tabs ── */}
      <div className="view-tabs">
        <Link href={`/${orgSlug}/board`}    className="view-tab"><span className="icon icon-sm">view_kanban</span> Board</Link>
        <Link href={`/${orgSlug}/list`}     className="view-tab"><span className="icon icon-sm">format_list_bulleted</span> List</Link>
        <button className="view-tab active"><span className="icon icon-sm">calendar_month</span> Calendar</button>
      </div>

      {error && (
        <div className="error-state"><span className="icon icon-sm">error</span><span>{error}</span><button onClick={() => window.location.reload()}><span className="icon icon-sm">refresh</span> Retry</button></div>
      )}

      {/* ── month nav ── */}
      <div className="cal-nav">
        <button className="cal-nav-btn" onClick={prevMonth}><span className="icon icon-md">chevron_left</span></button>
        <span className="cal-month-label">{MONTHS[month]} {year}</span>
        <button className="cal-nav-btn" onClick={nextMonth}><span className="icon icon-md">chevron_right</span></button>
        <button
          className="cal-today-btn"
          onClick={() => { setYear(today.getFullYear()); setMonth(today.getMonth()) }}
        >
          Today
        </button>
      </div>

      {/* ── skeleton while loading ── */}
      {loading ? (
        <div className="cal-grid">
          {DAYS.map(d => (
            <div key={d} className="cal-day-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div className="sk sk-h12" style={{ width: 28 }} />
            </div>
          ))}
          {Array(35).fill(null).map((_, i) => (
            <div key={i} className="sk-cal-cell">
              <div className="sk sk-cal-num" />
              {i % 5 === 0 && <div className="sk sk-cal-chip" style={{ width: '80%' }} />}
              {i % 7 === 2 && <div className="sk sk-cal-chip" style={{ width: '65%' }} />}
              {i % 11 === 3 && <div className="sk sk-cal-chip" style={{ width: '70%' }} />}
            </div>
          ))}
        </div>
      ) : (
        /* ── calendar grid ── */
        <div className="cal-grid">
          {DAYS.map(d => <div key={d} className="cal-day-header">{d}</div>)}
          {cells.map((day, idx) => {
            if (day === null) return <div key={`e-${idx}`} className="cal-cell cal-empty" />
            const ds       = `${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`
            const dayTasks = tasks.filter(t => taskDueOn(t, ds))
            const isToday  = ds === isoDate(today)
            const isSel    = ds === selected && drawer
            return (
              <div
                key={ds}
                className={`cal-cell${isToday ? ' cal-today' : ''}${isSel ? ' cal-selected' : ''}`}
                onClick={() => openDay(day)}
              >
                <span className={`cal-day-num${isToday ? ' today-num' : ''}`}>{day}</span>
                <div className="cal-chips">
                  {dayTasks.slice(0, 3).map(t => (
                    <span
                      key={t.id}
                      className="cal-chip"
                      style={{ borderLeft: `3px solid ${PRI_COLOR[t.priority]}` }}
                      title={t.title}
                    >
                      {t.title.length > 18 ? t.title.slice(0, 17) + '…' : t.title}
                    </span>
                  ))}
                  {dayTasks.length > 3 && (
                    <span className="cal-chip cal-chip-more">+{dayTasks.length - 3} more</span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* ── day detail drawer ── */}
      {drawer && selected && (
        <>
          <div className="drawer-overlay" onClick={() => setDrawer(false)} />
          <aside className="drawer">
            <div className="drawer-header">
              <h2 className="drawer-title">
                {new Date(selected + 'T12:00:00').toLocaleDateString('en', {
                  weekday: 'long', month: 'long', day: 'numeric'
                })}
              </h2>
            <div className="drawer-close" style={{cursor:'pointer'}} onClick={() => setDrawer(false)}>
              <span className="icon icon-md">close</span>
            </div>
            </div>

            <div className="drawer-body">
              {selectedTasks.length === 0 ? (
                <div className="empty-state" style={{ padding: '2rem 0' }}>
                  <span className="icon icon-xl empty-icon">calendar_today</span>
                  <p>No tasks due this day</p>
                  <Link
                    href={`/${orgSlug}/tasks/new`}
                    className="btn-primary"
                    onClick={() => setDrawer(false)}
                  >
                    + Add Task
                  </Link>
                </div>
              ) : (
                <div className="drawer-task-list">
                  {selectedTasks.map(t => (
                    <div key={t.id} className="drawer-task-item">
                      <div className="dti-top">
                        <span className="dti-title">{t.title}</span>
                        <span
                          className="status-chip"
                          style={{
                            background: STATUS_COLOR[t.status] + '22',
                            color: STATUS_COLOR[t.status],
                          }}
                        >
                          {t.status}
                        </span>
                      </div>
                      {t.description && (
                        <p className="dti-desc">{t.description.slice(0, 120)}</p>
                      )}
                      <div className="dti-meta">
                        <span
                          className="pri-dot"
                          style={{ color: PRI_COLOR[t.priority] }}
                        >
                          ● {t.priority}
                        </span>
                      </div>
                      <Link
                        href={`/${orgSlug}/tasks/${t.id}/edit`}
                        className="btn-ghost dti-edit"
                        onClick={() => setDrawer(false)}
                      >
                        ✏ Edit
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="drawer-footer">
              <Link
                href={`/${orgSlug}/tasks/new`}
                className="btn-primary"
                style={{ width: '100%', justifyContent: 'center' }}
                onClick={() => setDrawer(false)}
              >
                + New Task for this Day
              </Link>
            </div>
          </aside>
        </>
      )}
    </div>
  )
}
