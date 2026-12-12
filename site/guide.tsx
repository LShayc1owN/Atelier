import { CopyButton, PropertyList } from '../src/index.js'

export function Guide() {
  const tokens = [
    ['paper', '画布'], ['ink', '标题'], ['text', '正文'], ['muted', '辅助文字'],
    ['line', '分隔线'], ['surface', '控件底色'], ['accent', '强调'], ['selected', '选中'],
    ['success', '成功'], ['warning', '等待'], ['danger', '错误'], ['blueprint', '蓝图']
  ]
  return <article className="guide">
    <h1>设计规范</h1>
    <p>一张连续的画布，用留白、对齐和细线划分工作区域。让需要做决定的内容先进入视野。</p>
    <section><h2>语义颜色</h2>
      <p>切换页首外观查看实际颜色。点击色样复制 CSS 变量。</p>
      <div className="palette">{tokens.map(([key, label]) =>
        <CopyButton key={key} value={`var(--at-${key})`}>
          <span className="swatch" style={{ background: `var(--at-${key})` }} />
          {label} <code>--at-{key}</code>
        </CopyButton>)}</div>
    </section>
    <section><h2>文字与尺度</h2>
      <PropertyList items={[
        { label: '标题', value: <strong className="type-heading">北窗工作室</strong> },
        { label: '正文', value: '保留木材的自然纹理。' },
        { label: '编号与时间', value: <code>AT-0621　12:38:14</code> },
        { label: '间距', value: '以 4px 为基础单位。控件、列表行、大面板的圆角分别为 9、12、16px。' },
        { label: '操作高度', value: '桌面至少 40px，触屏或窄屏至少 44px。' },
        { label: '动效', value: '交互反馈 160ms，状态切换 240ms，环境光 380ms。尊重减少动态效果设置。' }
      ]} />
    </section>
    <section><h2>阅读顺序</h2><p>先说发生了什么和现在能做什么。将诊断原因放在操作附近，原始参数与历史凭据按需展开。对话框关闭后，键盘焦点回到触发处。</p></section>
  </article>
}

export function Skills() {
  const skills = [
    ['atelier-design', '界面设计', '为个人书架设计一个低密度的阅读空间，让阅读进度影响一处细节。'],
    ['atelier-components', '组件接入', '用 Atelier 实现可搜索的图纸索引，保留桌面双栏和窄屏返回。'],
    ['atelier-interaction', '交互与状态', '处理刷新失败、快速切换项目与请求过期，保留用户正在查看的内容。'],
    ['atelier-review', '设计验收', '检查当前页面的键盘路径、窄屏大字、深色外观与恢复操作，给出可复现的问题。']
  ]
  return <article className="guide">
    <h1>Codex Skills</h1>
    <p>四个技能可以独立使用。将仓库 <code>.agents/skills/</code> 下需要的目录放进目标项目的同名路径，再在 Codex 中打开项目。</p>
    {skills.map(([id, label, prompt]) => <section key={id}>
      <div className="at-line"><h2>{label} <code>{'$' + id}</code></h2>
        <CopyButton variant="secondary" value={'$' + id + ' ' + prompt}>复制指令</CopyButton>
      </div>
      <p>{prompt}</p>
    </section>)}
  </article>
}
