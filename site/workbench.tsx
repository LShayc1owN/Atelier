import { useCallback, useRef, useState } from 'react'
import {
  Button, CopyButton, Disclosure, EmptyState, FilterBar, IndexList, Inspector, MetricGroup,
  Notice, PropertyList, SearchField, SplitView, Status, Timeline, useResource
} from '../src/index.js'
import { Studio } from './studio.js'

const phases = [
  { value: 'review', label: '待确认', tone: 'warning' },
  { value: 'working', label: '绘制中', tone: 'info' },
  { value: 'done', label: '已完成', tone: 'success' }
] as const
const sheets = [
  { id: 'A-103', name: '北窗书房', type: '窗框大样', phase: 0, time: '10:42', scale: '1 ∶ 5' },
  { id: 'A-104', name: '南岸住宅', type: '楼梯节点', phase: 0, time: '10:32', scale: '1 ∶ 10' },
  { id: 'A-102', name: '北窗书房', type: '西立面图', phase: 1, time: '10:21', scale: '1 ∶ 50' },
  { id: 'A-101', name: '北窗书房', type: '一层平面图', phase: 2, time: '10:08', scale: '1 ∶ 100' },
  { id: 'B-201', name: '南岸住宅', type: '一层平面图', phase: 2, time: '09:51', scale: '1 ∶ 100' },
  { id: 'B-202', name: '南岸住宅', type: '二层平面图', phase: 2, time: '09:37', scale: '1 ∶ 100' }
]

export function Workbench() {
  const [selected, select] = useState(sheets[0].id)
  const [query, search] = useState('')
  const [filter, setFilter] = useState('all')
  const [detail, showDetail] = useState(false)
  const [approved, approve] = useState<string[]>([])
  const offline = useRef(false)
  const loader = useCallback(async (_key: string, signal: AbortSignal) => {
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(resolve, 700)
      signal.addEventListener('abort', () => { clearTimeout(timer); reject(signal.reason) }, { once: true })
    })
    if (offline.current) throw new Error('offline')
    return { time: new Date().toLocaleTimeString('zh-CN'), sheets }
  }, [])
  const { data, error, loading, refresh } = useResource('drawings', loader)
  // Don't clear the offline state on retry until a fresh snapshot arrives.
  const [disconnectedAt, setDisconnectedAt] = useState<typeof data>()
  function connect(lost: boolean) {
    if (lost) setDisconnectedAt(data)
    offline.current = lost
    refresh()
  }
  if (!data) return <EmptyState busy={loading} title={loading ? '正在读取图纸' : '无法读取图纸'}
    action={!loading && <Button onClick={() => connect(false)}>重试</Button>} />
  const rows = data.sheets.map(s => approved.includes(s.id) ? { ...s, phase: 2 } : s)
  const current = rows.find(s => s.id === selected)!
  const status = (index: number) => <Status tone={phases[index].tone} active={index === 1}>{phases[index].label}</Status>
  const visible = rows.filter(s => [s.id, s.name, s.type, phases[s.phase].label].join(' ').toLowerCase()
    .includes(query.trim().toLowerCase()) && (filter === 'all' || filter === phases[s.phase].value))
  function reset() { setFilter('all'); search('') }
  const metrics = phases.map((p, i) => ({
    label: p.label, value: rows.filter(s => s.phase === i).length, attention: !i && rows.some(s => !s.phase)
  }))
  const stale = Boolean(error) || data === disconnectedAt
  return <div className="desk" data-detail={detail}>
    <Studio online={!stale} busy={loading} reconnecting={stale && loading && !offline.current} onToggle={() => connect(!stale)}>
      <h1>图纸工作台</h1>
      <MetricGroup items={[{ label: '全部图纸', value: rows.length }, ...metrics]} />
    </Studio>
    {stale && <Notice title="暂时无法同步" tone="warning" announce="polite"
      action={<Button variant="secondary" loading={loading} onClick={() => connect(false)}>重试</Button>}>
      正在显示 {data.time} 的图纸。重新连接后可以继续确认。
    </Notice>}
    <SplitView detailOpen={detail} onBack={() => showDetail(false)} backLabel="返回图纸"
      index={<>
        <div className="at-line index-heading"><h2>图纸索引 <small>{visible.length}</small></h2>
          <Button variant="quiet" loading={loading} onClick={refresh}>刷新</Button>
        </div>
        <SearchField label="搜索图纸" shortcut value={query} onValueChange={search} placeholder="搜索项目、图纸或编号" />
        <FilterBar label="图纸状态" value={filter} onValueChange={setFilter}
          options={[{ value: 'all', label: '全部' }, ...phases]} />
        <IndexList label="图纸" selected={selected} onSelect={id => { select(id); showDetail(true) }}
          empty={<EmptyState title="没有匹配的图纸" action={<Button onClick={reset}>清除条件</Button>} />}
          groups={phases.map((p, i) => ({
            id: p.value, title: p.label,
            items: visible.filter(s => s.phase === i).map(s => ({
              id: s.id, title: s.type, subtitle: s.name + ' · ' + s.id,
              meta: <time>{s.time}</time>, status: status(i)
            }))
          }))} />
      </>}>
      <Inspector title={current.type} status={status(current.phase)}
        actions={current.phase === 0
          ? <Button disabled={stale} onClick={() => approve(ids => [...ids, selected])}>确认图纸</Button>
          : approved.includes(selected) && <Button variant="secondary" disabled={stale}
            onClick={() => approve(ids => ids.filter(id => id !== selected))}>撤销确认</Button>}
        meta={<>{current.name}　<code>{current.id}</code> <CopyButton value={current.id}>复制编号</CopyButton></>}>
        {!visible.some(s => s.id === selected) && <Notice title="当前图纸已移出筛选范围"
          action={<Button variant="secondary" onClick={reset}>在列表中显示</Button>} />}
        {current.phase === 0 && <Notice title="请核对节点尺寸" tone="warning">
          确认图纸比例与现场测量记录一致后，选择「确认图纸」归档。
        </Notice>}
        <PropertyList items={[
          { label: '出图比例', value: current.scale },
          { label: '页面规格', value: 'A3 · 横向' },
          { label: '数据来源', value: '本地演示，刷新页面后还原' }
        ]} />
        <Disclosure title="制作时间线" defaultOpen storageKey={'desk:' + selected}>
          <Timeline items={[
            { id: 'draft', title: '绘制图纸', time: current.time, current: current.phase === 1,
              status: current.phase === 1 ? status(1) : status(2) },
            ...(current.phase === 1 ? [] : [{
              id: 'check', title: '校核尺寸', current: true, status: status(current.phase),
              content: <Disclosure title="查看记录" storageKey={'receipt:' + selected}>
                <code>{current.id} · {current.name} · {current.scale}</code>
              </Disclosure>
            }])
          ]} />
        </Disclosure>
      </Inspector>
    </SplitView>
  </div>
}
