'use client'

import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { Button } from './controls.js'

export interface IndexItem {
  id: string
  title: ReactNode
  subtitle?: ReactNode
  meta?: ReactNode
  status?: ReactNode
  leading?: ReactNode
}

export interface IndexGroup {
  id: string
  title?: ReactNode
  items: readonly IndexItem[]
}

export interface IndexListProps {
  label: string
  groups: readonly IndexGroup[]
  selected?: string
  onSelect: (id: string) => void
  empty?: ReactNode
}

export function IndexList({ label, groups, selected, onSelect, empty }: IndexListProps) {
  const visible = groups.filter(group => group.items.length)
  return <div className="at-index" role="group" aria-label={label}>
    {visible.length ? visible.map(group => <div key={group.id}>
      {group.title && <div className="at-group-title">{group.title}<span>{group.items.length}</span></div>}
      <ul>
        {group.items.map(item => <li key={item.id}>
          <button type="button" className="at-index-item" aria-current={item.id === selected || undefined}
            onClick={() => onSelect(item.id)}>
            {item.leading}
            <span className="at-index-body">
              <span className="at-line"><strong>{item.title}</strong>{item.status}</span>
              {(item.subtitle || item.meta) && <span className="at-line at-index-meta">
                <span>{item.subtitle}</span>{item.meta}
              </span>}
            </span>
          </button>
        </li>)}
      </ul>
    </div>) : empty}
  </div>
}

export interface InspectorProps {
  title: ReactNode
  status?: ReactNode
  meta?: ReactNode
  actions?: ReactNode
  children: ReactNode
}

export function Inspector({ title, status, meta, actions, children }: InspectorProps) {
  return <div className="at-inspector">
    <div>
      <div className="at-line">
        <div className="at-inspector-title"><h2>{title}</h2>{status}</div>
        {actions && <div className="at-actions">{actions}</div>}
      </div>
      {meta && <div className="at-meta">{meta}</div>}
    </div>
    {children}
  </div>
}

export interface SplitViewProps {
  index: ReactNode
  children: ReactNode
  detailOpen: boolean
  onBack: () => void
  backLabel?: string
}

/** CSS owns the responsive breakpoint, including when embedded in another layout. */
export function SplitView({ index, children, detailOpen, onBack, backLabel = '返回列表' }: SplitViewProps) {
  const panel = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const lastScroll = useRef(0)
  const previous = useRef(detailOpen)
  useEffect(() => {
    const changed = previous.current !== detailOpen
    previous.current = detailOpen
    if (!changed || !panel.current || !list.current) return
    if (detailOpen && !list.current.getClientRects().length) {
      const back = panel.current.querySelector('button')
      back?.focus({ preventScroll: true })
      panel.current.scrollIntoView({ block: 'start' })
    } else if (!detailOpen && !panel.current.getClientRects().length) {
      window.scrollTo({ top: lastScroll.current, behavior: 'instant' })
      const active = list.current.querySelector<HTMLElement>('[aria-current="true"]')
      const target = active ?? list.current.querySelector<HTMLElement>('input,button') ?? list.current
      target.focus({ preventScroll: true })
      target.scrollIntoView({ block: 'nearest' })
    }
  }, [detailOpen])
  return <div className="at-split" data-view={detailOpen ? 'detail' : 'index'}>
    <div className="at-split-grid">
      <div className="at-split-index" ref={list} tabIndex={-1}
        onClickCapture={() => { lastScroll.current = window.scrollY }}>
        {index}
      </div>
      <div className="at-split-detail" ref={panel}>
        <Button variant="quiet" className="at-back" onClick={onBack}>{backLabel}</Button>
        {children}
      </div>
    </div>
  </div>
}
