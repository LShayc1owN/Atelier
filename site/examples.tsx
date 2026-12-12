import { useState } from 'react'
import {
  AmbientStatus, Button, CopyButton, Dialog, Disclosure, EmptyState, FilterBar,
  Gallery, IndexList, Inspector, MetricGroup, Notice, PropertyList, SearchField,
  SplitView, Status, TextField, Timeline
} from '../src/index.js'

export function ButtonExample() {
  const [state, setState] = useState('ready')
  const [result, setResult] = useState('')
  const loading = state === 'loading'
  const disabled = state === 'disabled'
  return <div className="at-stack">
    <div className="at-actions">
      <Button loading={loading} disabled={disabled}
        onClick={() => setResult('图纸已保存')}>保存图纸</Button>
      <Button variant="secondary" disabled={disabled}
        onClick={() => setResult('已创建副本')}>另存为</Button>
      <Button variant="quiet" disabled={disabled}
        onClick={() => setResult('已取消修改')}>取消</Button>
      <Button variant="danger" disabled={disabled}
        onClick={() => setResult('图纸已移至废纸篓')}>删除</Button>
    </div>
    <div className="at-line">
      <FilterBar label="按钮状态" value={state}
        onValueChange={v => { setState(v); setResult('') }}
        options={[
          { value: 'ready', label: '默认' },
          { value: 'loading', label: '加载中' },
          { value: 'disabled', label: '禁用' }
        ]} />
      <span role="status">{result}</span>
    </div>
  </div>
}

export function TextFieldExample() {
  const [name, setName] = useState('北窗工作室')
  return <TextField label="项目名称" value={name} required
    onChange={e => setName(e.target.value)}
    hint="最多 12 个字符。"
    error={!name.trim() ? '填写项目名称' : name.length > 12 ? '名称过长，请缩短' : undefined} />
}

export function SearchFieldExample() {
  const [query, setQuery] = useState('')
  const names = ['制图桌', '曲木椅', '琺琅吊灯']
  return <div className="at-stack">
    <SearchField label="搜索家具" value={query} onValueChange={setQuery}
      placeholder="搜索家具" />
    <span role="status">{names.filter(n => n.includes(query)).join('、') || '没有找到家具'}</span>
  </div>
}

export function FilterBarExample() {
  const [types, setTypes] = useState(['plan'])
  const options = [
    { value: 'plan', label: '平面图', count: 2 },
    { value: 'section', label: '剖面图', count: 3 },
    { value: 'detail', label: '细部图', count: 6 }
  ]
  const count = options.filter(o => types.includes(o.value)).reduce((n, o) => n + o.count, 0)
  return <div className="at-stack">
    <FilterBar multiple label="图纸类型" value={types} onValueChange={setTypes} options={options} />
    <span role="status">已选 {count} 张图纸</span>
  </div>
}

export function CopyButtonExample() {
  return <div className="at-line">
    <code>STUDIO-0214-NORTH</code>
    <CopyButton variant="secondary" value="STUDIO-0214-NORTH">复制编号</CopyButton>
  </div>
}

export function StatusExample() {
  return <div className="at-actions">
    <Status tone="success">已归档</Status>
    <Status tone="info" active>正在绘制</Status>
    <Status tone="warning">待确认</Status>
    <Status tone="danger">同步失败</Status>
    <Status>草稿</Status>
  </div>
}

export function AmbientStatusExample() {
  const [online, setOnline] = useState(true)
  return <AmbientStatus state={online ? 'online' : 'offline'}
    label={online ? '设备在线' : '连接中断'} tone={online ? 'success' : 'warning'}
    scene={state => <div style={{
      position: 'absolute', inset: 0, transition: 'opacity var(--at-ambient)',
      background: 'radial-gradient(circle at 80% 0%, #ffda8444, transparent 45%)',
      opacity: state === 'online' ? 1 : 0
    }} />}
    action={<Button variant="quiet" onClick={() => setOnline(!online)}>
      {online ? '断开连接' : '重新连接'}
    </Button>}>
    <strong>北窗工作室</strong>
  </AmbientStatus>
}

export function NoticeExample() {
  const [failed, setFailed] = useState(true)
  return failed ? <Notice title="图纸上传失败" tone="danger" code="network_timeout"
    action={<Button variant="secondary" onClick={() => setFailed(false)}>重试</Button>}>
    已保留本地修改。恢复网络连接后可以重新上传。
  </Notice> : <Notice title="图纸已同步" announce="polite" tone="success"
    action={<Button variant="quiet" onClick={() => setFailed(true)}>再次模拟失败</Button>} />
}

export function EmptyStateExample() {
  const [query, setQuery] = useState('南窗')
  return <div className="at-stack">
    <SearchField label="搜索项目" value={query} onValueChange={setQuery} placeholder="搜索项目" />
    {'北窗工作室'.includes(query) ? <strong>北窗工作室</strong> :
      <EmptyState title="没有匹配的项目"
        action={<Button variant="secondary" onClick={() => setQuery('')}>清除搜索</Button>}>
        试试更短的关键词。
      </EmptyState>}
  </div>
}

export function DialogExample() {
  const [open, setOpen] = useState(false)
  const [saved, setSaved] = useState(false)
  return <div className="at-actions">
    <Button onClick={() => { setOpen(true); setSaved(false) }}>归档图纸</Button>
    <span role="status">{saved && '图纸已归档'}</span>
    <Dialog open={open} onOpenChange={setOpen} title="归档这张图纸？"
      actions={<>
        <Button variant="quiet" onClick={() => setOpen(false)}>取消</Button>
        <Button onClick={() => { setSaved(true); setOpen(false) }}>确认归档</Button>
      </>}>
      归档后可以在项目历史中找回。
    </Dialog>
  </div>
}

export function IndexListExample() {
  const [selected, setSelected] = useState('01')
  return <IndexList label="图纸索引" selected={selected} onSelect={setSelected}
    groups={[{ id: 'plans', title: '待确认', items: [
      { id: '01', title: '一层平面图', subtitle: '北窗工作室', meta: 'A-01' },
      { id: '02', title: '窗框大样', subtitle: '北窗工作室', meta: 'A-02' }
    ] }]} />
}

export function InspectorExample() {
  const [saved, setSaved] = useState(false)
  return <Inspector title="北窗工作室" meta="施工图 · A-01"
    status={<Status tone={saved ? 'success' : 'warning'}>{saved ? '已确认' : '待确认'}</Status>}
    actions={<Button variant="secondary" onClick={() => setSaved(!saved)}>
      {saved ? '撤销确认' : '确认'}
    </Button>}>
    <PropertyList items={[{ label: '出图比例', value: '1 ∶ 50' }]} />
  </Inspector>
}

export function SplitViewExample() {
  const [item, setItem] = useState('立面图')
  const [open, setOpen] = useState(false)
  return <SplitView detailOpen={open} onBack={() => setOpen(false)}
    index={<IndexList label="图纸" selected={item}
      onSelect={id => { setItem(id); setOpen(true) }}
      groups={[{ id: 'drafts', items: ['立面图', '剖面图'].map(id => ({ id, title: id })) }]} />}>
    <Inspector title={item} meta="图纸详情">
      <p>出图比例为 {item === '立面图' ? '1 ∶ 100' : '1 ∶ 50'}。</p>
    </Inspector>
  </SplitView>
}

export function MetricGroupExample() {
  return <MetricGroup items={[
    { label: '修改中', value: 3 },
    { label: '待确认', value: 2, attention: true },
    { label: '已归档', value: 18, unit: '/ 23' }
  ]} />
}

export function PropertyListExample() {
  return <PropertyList items={[
    { label: '项目编号', value: <code>AT-0621</code> },
    { label: '图纸尺寸', value: 'A3 · 420 × 297 mm' },
    { label: '制作说明', value: '橡木清漆，保留木材的自然纹理。' }
  ]} />
}

export function DisclosureExample() {
  return <Disclosure title="图纸参数" summary="2 项" storageKey="sample:drawing">
    <PropertyList items={[
      { label: '文件格式', value: 'PDF' },
      { label: '纸张', value: 'A3' }
    ]} />
  </Disclosure>
}

export function TimelineExample() {
  return <Disclosure title="制作记录" storageKey="sample:timeline" defaultOpen>
    <Timeline items={[
      { id: 'draw', title: '绘制立面图', time: '10:24', status: <Status tone="success">完成</Status> },
      { id: 'proof', current: true, title: '校对尺寸', time: '10:30',
        status: <Status tone="info" active>进行中</Status>,
        content: <Disclosure title="校对范围">门窗洞口与室内净高</Disclosure> }
    ]} />
  </Disclosure>
}

export function GalleryExample() {
  const images = ['一层平面', '南立面'].map((caption, i) => {
    const paths = i ? 'M40 130V64L150 24L260 64V130ZM100 130V78H144V130M180 78H220V108H180Z'
      : 'M40 28H260V132H40ZM120 28V72M120 100V132M120 80H190M220 80H260'
    const drawing = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 160">
      <path stroke="#7091d6" stroke-width="3" fill="none" d="${paths}"/></svg>`
    return { caption, alt: caption + '线稿', src: 'data:image/svg+xml,' + encodeURIComponent(drawing) }
  })
  return <Gallery images={images} />
}
