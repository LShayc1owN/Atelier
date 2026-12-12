import { useState } from 'react'
import {
  AmbientStatus, Button, FilterBar, Gallery, Notice, SearchField, TextField
} from '../src/index.js'
import { Workbench } from './workbench.js'
import './scenarios.css'

export function Scenarios({ view }: { view: string }) {
  const links = [['examples', '图纸工作台'], ['materials', '素材库'], ['settings', '个人设置']]
  return <>
    <nav className="scenarios" aria-label="应用示例">
      {links.map(([page, title]) => <a key={page} href={'#' + page}
        aria-current={view === page ? 'page' : undefined}>{title}</a>)}
    </nav>
    {view === 'materials' ? <Library /> : view === 'settings' ? <Settings /> : <Workbench />}
  </>
}

// Deterministic material studies. The very same swatches appear in the selection fan.
function sample(kind: string, color: string, ink: string, seed: number) {
  function random() {
    seed = seed * 16807 % 2147483647
    return seed / 2147483647
  }
  const repeat = (count: number, draw: (i: number) => string) =>
    Array.from({ length: count }, (_, i) => draw(i)).join('')
  const strokes = kind === '木材' ? repeat(180, i => {
    const x = i * 3 - 40
    const d = Math.sin(i / 12) * 28 + random() * 9
    return `<path d="M${x} -10q${d} 80 0 155t${d / 2} 145" stroke="${ink}" fill="none"
      stroke-width="${random() * 2.8}" opacity="${.12 + random() * .48}"/>`
  }) : kind === '石材' ? repeat(420, () => {
    const size = random() * 9 + 1
    return `<path d="M0 0l1 -1 1 .5 .2 .9 -.8 .7 -1 -.3Z"
      transform="translate(${random() * 420} ${random() * 280}) scale(${size}) rotate(${random() * 360})"
      fill="${random() > .6 ? '#fdf0d9' : ink}" opacity="${.15 + random() * .7}"/>`
  }) : repeat(96, i => `<path stroke="${ink}" stroke-width="${random() * 2 + 1}"
    d="M${i * 5} 0v280M0 ${i * 4}h420" opacity="${random() * .55}"/>`)
  return 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 280">
    <rect fill="${color}" width="420" height="280"/>${strokes}</svg>`)
}

const materials = [
  ['白蜡木', '木材', '#d7b897', '#805133'],
  ['水磨石', '石材', '#bfd0c1', '#254542'],
  ['靛蓝棉布', '织物', '#345772', '#bacfde'],
  ['胡桃木', '木材', '#755344', '#301915'],
  ['赤陶骨料', '石材', '#c47c63', '#542518'],
  ['本色亚麻', '织物', '#d6ccaa', '#6c5537']
].map(([name, kind, color, ink], id) => ({ name, kind, id, src: sample(kind, color, ink, id + 1) }))

function Library() {
  const [selected, setSelected] = useState([0, 1, 2])
  const [filter, setFilter] = useState('全部')
  const [query, setQuery] = useState('')
  const [snapshot, setSnapshot] = useState<number[]>()
  const picked = materials.filter(m => selected.includes(m.id))
  const visible = materials.filter(m => (filter === '全部' || m.kind === filter) && m.name.includes(query.trim()))
  const update = (ids: number[]) => { setSelected(ids); setSnapshot(undefined) }
  return <div className="materials">
    <AmbientStatus state={picked.length ? 'selected' : 'empty'}
      label={picked.length ? `已选 ${picked.length} 份样本` : '尚未选择样本'}
      scene={() => <div className="fan">
        {picked.map((m, i) => <img alt="" key={m.id} src={m.src} style={{
          transform: `rotate(${(i - (picked.length - 1) / 2) * 14}deg)`
        }} />)}
      </div>}
      action={<Button variant="quiet" disabled={!picked.length} onClick={() => {
        setSnapshot(selected)
        setSelected([])
      }}>清空选材</Button>}>
      <h1>材料样本室</h1>
      <p>北窗书房 · 选材方案</p>
    </AmbientStatus>
    {snapshot && <Notice title="选材已清空" announce="polite"
      action={<Button variant="secondary" onClick={() => update(snapshot)}>撤销</Button>} />}
    <div className="at-line">
      <FilterBar label="材质" value={filter} onValueChange={setFilter}
        options={['全部','木材','石材','织物'].map(label => ({label, value:label}))} />
      <SearchField label="搜索材料" value={query} onValueChange={setQuery} placeholder="搜索材料" shortcut />
      <Button variant="secondary" disabled={!visible.length} onClick={() =>
        update([...new Set([...selected, ...visible.map(m => m.id)])])}>选择当前结果</Button>
    </div>
    {visible.length ? <div className="swatches">
      {visible.map(m => <div key={m.id}>
        <Gallery images={[{src:m.src, alt: m.name + '纹理大图', caption:m.name}]} />
        <label><input type="checkbox" checked={selected.includes(m.id)} onChange={event =>
          update(event.target.checked ? [...selected, m.id] : selected.filter(id => id !== m.id))} />
          选择{m.name}</label>
      </div>)}
    </div> : <Notice title="没有匹配的材料" action={<Button onClick={() => {
      setQuery(''); setFilter('全部')
    }}>清除筛选</Button>} />}
  </div>
}

const defaults = { name: '林间', size: 'normal', spacing: 'loose' }
function readSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem('atelier:reading') || 'null')
    if (typeof saved?.name === 'string' && saved.name.trim() && saved.name.length <= 30 && ['normal','large'].includes(saved.size) &&
      ['normal','loose'].includes(saved.spacing)) return saved as typeof defaults
  } catch { /* Empty or restricted storage. */ }
  return defaults
}

function Settings() {
  const [saved, setSaved] = useState(readSettings)
  const [draft, setDraft] = useState(saved)
  const [message, report] = useState('')
  function change(values: Partial<typeof defaults>) {
    setDraft({ ...draft, ...values })
    report('')
  }
  const valid = draft.name.trim().length > 0
  const changed = draft.name !== saved.name || draft.spacing !== saved.spacing || draft.size !== saved.size
  return <div className="preferences">
    <form onSubmit={event => {
      event.preventDefault()
      if (!valid) return
      try {
        localStorage.setItem('atelier:reading', JSON.stringify(draft))
        setSaved(draft)
        report('偏好已保存到此浏览器')
      } catch { report('无法保存，请检查浏览器的存储权限。当前编辑仍保留。') }
    }}>
      <h1>阅读偏好</h1>
      <TextField label="笔记署名" maxLength={30} value={draft.name}
        error={!valid && '填写笔记署名'} onChange={e => change({name:e.target.value})} />
      <div className="at-line"><strong>正文字号</strong>
        <FilterBar label="正文字号" value={draft.size} onValueChange={size => change({size})}
          options={[{value:'normal',label:'标准'},{value:'large',label:'大字'}]} />
      </div>
      <div className="at-line"><strong>行间距</strong>
        <FilterBar label="行间距" value={draft.spacing} onValueChange={spacing => change({spacing})}
          options={[{value:'normal',label:'紧凑'},{value:'loose',label:'舒展'}]} />
      </div>
      <div className="at-actions">
        <Button type="submit" disabled={!valid}>保存偏好</Button>
        <Button variant="quiet" onClick={() => { setDraft(saved); report('已恢复上次保存的设置') }}>还原</Button>
      </div>
      <span className="at-note" role="status">{message || (changed && '更改尚未保存')}</span>
    </form>
    <article data-size={draft.size} data-spacing={draft.spacing}>
      <small>笔记预览</small>
      <h2>光线落在窗台上</h2>
      <p>午后，书桌边的木纹渐渐清晰。把椅子往窗前挪一点，刚好能在纸上接住最后一片阳光。</p>
      <p>明天再来，把窗框的影子也画进去。</p>
      <small>{draft.name}</small>
    </article>
  </div>
}
