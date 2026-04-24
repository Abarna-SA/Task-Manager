'use client'
import type { ToastMsg } from './AppShell'

// Material Symbols ligatures for toast states
const ICONS: Record<ToastMsg['type'], string> = {
  success: 'check_circle',
  error:   'error',
  warn:    'warning',
}

export function Toast({ msg }: { msg: ToastMsg }) {
  return (
    <div className={`toast toast-${msg.type}`}>
      <span className="icon icon-md toast-icon icon-filled">{ICONS[msg.type]}</span>
      <span>{msg.text}</span>
    </div>
  )
}
