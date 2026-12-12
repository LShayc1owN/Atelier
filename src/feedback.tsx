'use client'

import { useEffect, useId, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Button } from './controls.js'

export type Tone = 'neutral' | 'info' | 'success' | 'warning' | 'danger'

export interface StatusProps {
  tone?: Tone
  active?: boolean
  children: ReactNode
}

export function Status({ tone = 'neutral', active, children }: StatusProps) {
  return <span className="at-status" data-tone={tone} data-active={active || undefined}>{children}</span>
}

export interface NoticeProps {
  title: ReactNode
  tone?: Tone
  code?: string
  children?: ReactNode
  action?: ReactNode
  announce?: 'polite' | 'assertive'
}

export function Notice({ title, tone = 'info', code, children, action, announce }: NoticeProps) {
  return <div className="at-notice" data-tone={tone}
    role={announce === 'assertive' ? 'alert' : announce ? 'status' : undefined}>
    <div className="at-line"><strong>{title}</strong>{code && <code>{code}</code>}</div>
    {children && <div>{children}</div>}
    {action && <div className="at-actions">{action}</div>}
  </div>
}

export interface EmptyStateProps {
  title: ReactNode
  children?: ReactNode
  action?: ReactNode
  busy?: boolean
}

export function EmptyState({ title, children, action, busy }: EmptyStateProps) {
  return <div className="at-empty" role="status" aria-busy={busy}>
    {busy && <span className="at-progress" aria-hidden="true" />}
    <strong>{title}</strong>
    {children && <div>{children}</div>}
    {action}
  </div>
}

export interface AmbientStatusProps {
  state: string
  label: string
  tone?: Tone
  scene: (state: string) => ReactNode
  action?: ReactNode
  children?: ReactNode
}

/** The scene is decorative. All meaningful status must also appear in label. */
export function AmbientStatus({ state, label, tone, scene, action, children }: AmbientStatusProps) {
  return <div className="at-ambient" data-state={state}>
    <div className="at-ambient-scene" aria-hidden="true">{scene(state)}</div>
    <div className="at-ambient-content">
      {children}
      <div className="at-ambient-line">
        <span role="status"><Status tone={tone}>{label}</Status></span>
        {action}
      </div>
    </div>
  </div>
}

export interface DisclosureProps {
  title: ReactNode
  summary?: ReactNode
  children: ReactNode
  defaultOpen?: boolean
  storageKey?: string
  onOpenChange?: (open: boolean) => void
  expandLabel?: string
  collapseLabel?: string
  indicator?: (open: boolean) => ReactNode
}

export function Disclosure({
  title, summary, children, defaultOpen = false, storageKey, onOpenChange,
  expandLabel = '展开', collapseLabel = '收起', indicator
}: DisclosureProps) {
  const [open, setOpen] = useState(defaultOpen)
  const contentId = useId()
  useEffect(() => {
    let saved = null
    try {
      if (storageKey) saved = localStorage.getItem('atelier:disclosure:' + storageKey)
    } catch { /* Private browsing can restrict storage. */ }
    setOpen(saved == null ? defaultOpen : saved === 'true')
  }, [storageKey, defaultOpen])
  function toggle() {
    setOpen(!open)
    if (storageKey) {
      try { localStorage.setItem('atelier:disclosure:' + storageKey, String(!open)) }
      catch { /* The current component still retains its state. */ }
    }
    onOpenChange?.(!open)
  }
  return <div className="at-disclosure">
    <button type="button" aria-expanded={open} aria-controls={contentId} onClick={toggle}>
      <strong>{title}</strong>
      {summary && <span className="at-summary">{summary}</span>}
      <span className="at-indicator">{indicator ? indicator(open) : open ? collapseLabel : expandLabel}</span>
    </button>
    <div hidden={!open} id={contentId}>{children}</div>
  </div>
}

export interface DialogProps {
  title: ReactNode
  children: ReactNode
  open: boolean
  onOpenChange: (open: boolean) => void
  actions?: ReactNode
  closeLabel?: string
  wide?: boolean
}

export function Dialog({ title, children, open, onOpenChange, actions, closeLabel = '关闭', wide }: DialogProps) {
  const element = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  useEffect(() => {
    const dialog = element.current
    if (!open || !dialog) return
    const trigger = document.activeElement
    dialog.showModal()
    return () => {
      dialog.close()
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true })
    }
  }, [open])
  return <dialog ref={element} className="at-dialog" data-wide={wide || undefined}
    aria-labelledby={titleId} onCancel={event => {
      event.preventDefault()
      onOpenChange(false)
    }}>
    <div className="at-line">
      <h2 id={titleId}>{title}</h2>
      <Button variant="quiet" onClick={() => onOpenChange(false)}>{closeLabel}</Button>
    </div>
    {children}
    {actions && <div className="at-actions">{actions}</div>}
  </dialog>
}
