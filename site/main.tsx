import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Button, CopyButton, EmptyState, FilterBar, IndexList, Inspector, Notice,
  PropertyList, SearchField, SplitView
} from '../src/index.js'
import '../src/tokens.css'
import '../src/components.css'
import '../src/layout.css'
import './site.css'
import { catalog, groups } from './catalog.js'
import { Studio } from './studio.js'
import { Scenarios } from './scenarios.js'
import { Guide, Skills } from './guide.js'

const pages = { components: '组件库', examples: '应用示例', guide: '设计规范', skills: 'Skills' }
type Page = keyof typeof pages | 'materials' | 'settings'
const themes = [
  { value: 'system', label: '自动' },
  { value: 'light', label: '浅色' },
  { value: 'dark', label: '深色' }
]

function currentPage(): Page {
  const key = location.hash.slice(1)
  return (Object.hasOwn(pages, key) || key === 'settings' || key === 'materials') ? key as Page : 'components'
}

function App() {
  const [page, setPage] = useState(currentPage)
  const section = page === 'materials' || page === 'settings' ? 'examples' : page
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem('atelier:theme') || 'system' } catch { return 'system' }
  })
  useEffect(() => {
    const onHash = () => { setPage(currentPage()); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem('atelier:theme', theme) } catch { /* session only */ }
  }, [theme])
  useEffect(() => { document.title = `Atelier · ${pages[section]}` }, [page])
  return <>
    <a className="skip" href="#content" onClick={e => {
      e.preventDefault()
      document.getElementById('content')?.focus()
    }}>跳到主要内容</a>
    <header className="top">
      <a className="wordmark" href="#components">Atelier</a>
      <span className="version">v0.1.0</span>
      <nav aria-label="主导航">{Object.entries(pages).map(([key, label]) =>
        <a href={'#' + key} key={key} aria-current={section === key ? 'page' : undefined}>{label}</a>)}</nav>
      <div className="theme"><FilterBar label="外观" options={themes} value={theme} onValueChange={setTheme} /></div>
    </header>
    <main id="content" tabIndex={-1}>
      {page === 'components' && <Library />}
      {section === 'examples' && <Scenarios view={page} />}
      {page === 'guide' && <Guide />}
      {page === 'skills' && <Skills />}
    </main>
    <footer className="at-line"><span>Atelier · Web 组件库</span>
      <span>Lin Shay　 Main Worker · Codex</span>
    </footer>
  </>
}

function Library() {
  const [online, setOnline] = useState(true)
  const [query, search] = useState('')
  const [filter, setFilter] = useState('all')
  const [name, setName] = useState('Button')
  const [detail, showDetail] = useState(false)
  const current = catalog.find(c => c.name === name)!
  const { Demo } = current
  const results = catalog.filter(c => (filter === 'all' || c.group === filter) &&
    (c.label + ' ' + c.name).toLowerCase().includes(query.trim().toLowerCase()))
  const reset = () => { setFilter('all'); search('') }
  return <div className="desk" data-detail={detail}>
    <Studio online={online} onToggle={() => setOnline(!online)}>
      <h1>让精确的工具，<br />拥有一点温度。</h1>
    </Studio>
    <SplitView detailOpen={detail} onBack={() => showDetail(false)} backLabel="返回组件索引"
      index={<>
        <div className="index-heading at-line"><h2>组件索引 <small aria-live="polite">{results.length}</small></h2></div>
        <SearchField label="搜索组件" placeholder="搜索组件名称" shortcut value={query} onValueChange={search} />
        <FilterBar label="组件分类" value={filter} onValueChange={setFilter}
          options={[{ value: 'all', label: '全部' }, ...groups.map(g => ({ value: g.id, label: g.short }))]} />
        <IndexList label="组件索引" selected={name}
          onSelect={id => { setName(id); showDetail(true) }}
          empty={<EmptyState title="没有匹配的组件" action={<Button variant="secondary" onClick={reset}>清除条件</Button>}>
            试试中文名或英文组件名。
          </EmptyState>}
          groups={groups.map(g => ({
            id: g.id, title: g.title, items: results.filter(c => c.group === g.id)
              .map(c => ({ id: c.name, title: c.label, status: <code>{c.name}</code> }))
          }))} />
      </>}>
      <Inspector title={<>{current.label} <code>{name}</code></>} meta={current.description}
        actions={<CopyButton variant="secondary" value={current.code}>复制代码</CopyButton>}>
        {!results.includes(current) && <Notice title="当前组件不在筛选结果中"
          action={<Button variant="secondary" onClick={reset}>显示全部组件</Button>} />}
        <section className="demo" aria-label="交互预览"><Demo /></section>
        <section>
          <div className="at-line section-heading"><h3>示例代码</h3><code>React · TSX</code></div>
          <pre className="source" tabIndex={0} aria-label="示例代码" role="region"><code>{color(current.code)}</code></pre>
        </section>
        <section><div className="section-heading"><h3>常用属性</h3></div>
          <PropertyList items={Object.entries(current.props).map(([key, value]) => ({ label: key, value }))} />
        </section>
      </Inspector>
    </SplitView>
  </div>
}

function color(code: string) {
  return code.split(/('[^'\n]*'|"[^"\n]*"|\b(?:import|from|export|function|const|return|true|false)\b|\b[A-Z][A-Za-z]+\b)/g)
    .map((part, i) => i % 2 ? <span key={i} className={/^['"]/.test(part) ? 'str' : /^[A-Z]/.test(part) ? 'tag' : 'keyword'}>{part}</span> : part)
}
document.documentElement.className = 'at-theme'
createRoot(document.getElementById('app')!).render(<App />)
