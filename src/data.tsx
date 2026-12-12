'use client'

import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Button } from './controls.js'
import { Dialog } from './feedback.js'

export interface Metric {
  label: string
  value: ReactNode
  unit?: ReactNode
  attention?: boolean
}
export function MetricGroup({ items }: { items: readonly Metric[] }) {
  return <dl className="at-metrics">
    {items.map(({ label, value, unit, attention }) => <div key={label}>
      <dt>{label}</dt>
      <dd data-attention={attention || undefined}>{value}{unit && <small>{unit}</small>}</dd>
    </div>)}
  </dl>
}

export interface Property {
  label: string
  value: ReactNode
}
export function PropertyList({ items }: { items: readonly Property[] }) {
  return <dl className="at-properties">
    {items.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
  </dl>
}

export interface TimelineItem {
  id: string
  title: ReactNode
  status?: ReactNode
  time?: ReactNode
  content?: ReactNode
  current?: boolean
}

export function Timeline({ items }: { items: readonly TimelineItem[] }) {
  return <ol className="at-timeline">
    {items.map(({ id, title, status, time, content, current }) =>
      <li key={id} aria-current={current ? 'step' : undefined}>
        <div className="at-line"><strong>{title}</strong>{status}</div>
        {time && <div className="at-meta">{time}</div>}
        {content && <div className="at-event">{content}</div>}
      </li>)}
  </ol>
}

export interface GalleryImage {
  src: string
  alt: string
  caption: string
}

export interface GalleryProps {
  images: readonly GalleryImage[]
  labels?: { loading: string; retry: string; failed: string; close: string }
}

function Picture({ image, onPreview, labels }: {
  image: GalleryImage
  labels: Required<GalleryProps>['labels']
  onPreview?: () => void
}) {
  const [state, setState] = useState<'loading' | 'loaded' | 'failed'>('loading')
  const retry = useRef(false)
  const trigger = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!retry.current || state === 'loading') return
    retry.current = false
    if (document.activeElement === document.body) trigger.current?.focus()
  }, [state])
  if (state === 'failed') return <div className="at-image-error" role="status">
    {labels.failed}
    <Button variant="secondary" onClick={() => {
      retry.current = true
      setState('loading')
    }}>{labels.retry}</Button>
  </div>
  const picture = <img src={image.src} alt={image.alt} onError={() => setState('failed')}
    onLoad={() => setState('loaded')} />
  return <>
    {state === 'loading' && <span role="status">{labels.loading}</span>}
    {onPreview ? <button ref={trigger} type="button" onClick={event => {
      // WebKit does not automatically focus buttons on pointer activation.
      event.currentTarget.focus({ preventScroll: true })
      onPreview()
    }} disabled={state !== 'loaded'}>
      {picture}
    </button> : picture}
  </>
}

export function Gallery({ images, labels = {
  loading: '正在加载', retry: '重试', failed: '图片加载失败', close: '关闭'
} }: GalleryProps) {
  const [preview, setPreview] = useState<string>()
  const selected = images.find(image => image.src === preview)
  useEffect(() => {
    // An image removed by a filter must not reopen when the filter clears.
    if (!selected && preview !== undefined) setPreview(undefined)
  }, [preview, selected])
  return <div className="at-gallery">
    {images.map(image => <figure key={image.src}>
      <Picture image={image} labels={labels} onPreview={() => setPreview(image.src)} />
      <figcaption>{image.caption}</figcaption>
    </figure>)}
    <Dialog wide title={selected?.caption} open={!!selected} closeLabel={labels.close}
      onOpenChange={() => setPreview(undefined)}>
      {selected && <Picture key={selected.src} image={selected} labels={labels} />}
    </Dialog>
  </div>
}
