import type { ReactNode } from 'react'
import { AmbientStatus, Button } from '../src/index.js'
import studio from './studio.svg?raw'

// Keep both layers in the sample. The library knows nothing about the studio.
const drawing = (lit: boolean) => 'data:image/svg+xml;charset=utf-8,' +
  encodeURIComponent(studio.replaceAll('#on:target', lit ? '#on' : '#off'))
const off = drawing(false)
const on = drawing(true)

export function Studio({ online, onToggle, children, busy, reconnecting }: {
  online: boolean
  onToggle: () => void
  busy?: boolean
  reconnecting?: boolean
  children: ReactNode
}) {
  return <div className="studio">
    <AmbientStatus state={online ? 'online' : 'offline'}
      label={reconnecting ? '正在重新连接' : online ? '工作室在线' : '连接已断开'} tone={online ? 'success' : 'warning'}
      scene={state => <div className="drawing">
        <img src={off} alt="" />
        <img src={on} alt="" style={{ opacity: state === 'online' ? 1 : 0 }} />
      </div>}
      action={<Button variant="quiet" loading={busy} onClick={onToggle}>
        {online ? '模拟离线' : '重新连接'}
      </Button>}>
      {children}
    </AmbientStatus>
  </div>
}
