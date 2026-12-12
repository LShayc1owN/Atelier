import * as demos from './examples.js'
import source from './examples.tsx?raw'

export const groups = [
  { id: 'input', title: '输入与操作', short: '操作' },
  { id: 'feedback', title: '状态与反馈', short: '反馈' },
  { id: 'layout', title: '列表与布局', short: '布局' },
  { id: 'data', title: '数据展示', short: '展示' }
]

type Entry = [
  name: keyof typeof demos extends `${infer N}Example` ? N : never,
  label: string, category: string, description: string,
  props: Record<string, string>
]
const entries: Entry[] = [
  ['Button', '按钮', 'input', '用主次层级区分操作。提交期间保留原有宽度和键盘焦点。', {
    variant: 'primary · secondary · quiet · danger',
    loading: '显示等待反馈，阻止重复点击。默认为 false。',
    disabled: '使用原生禁用状态，跳过键盘焦点。',
    'leading / trailing': '文字前后的可选内容，留空时不占空间。'
  }],
  ['TextField', '文本输入', 'input', '将标签、提示和错误关联到同一个输入框。清空名称或输入过长的内容试试。', {
    label: '必填。始终显示的字段名称。', hint: '简短的输入规则。', error: '校验失败时替换提示并标记输入无效。'
  }],
  ['SearchField', '搜索框', 'input', '按 Esc 只清空关键词。全局斜杠快捷键留给页面的主搜索框。', {
    'value / onValueChange': '受控搜索词和更新函数。', label: '供屏幕阅读器使用的名称。', shortcut: '启用 / 聚焦。输入法组合、其他输入框和弹窗内不会抢走焦点。'
  }],
  ['FilterBar', '筛选栏', 'input', '单选时可用方向键切换。下方示例支持多选，可按空格切换当前选项。', {
    options: '每项包括 value、label，可带 count 和 disabled。', multiple: '默认单选。多选时 value 和回调参数均为字符串数组。'
  }],
  ['CopyButton', '复制按钮', 'input', '在原位置确认复制结果。浏览器拒绝访问剪贴板时提示手动选择。', {
    value: '写入剪贴板的完整文本。', 'successLabel / errorLabel': '复制成功或失败时短暂显示的文字。'
  }],
  ['Status', '状态标记', 'feedback', '小圆点辅助扫读，文字说明状态。仅对仍在进行的工作开启动效。', {
    tone: 'neutral · info · success · warning · danger', active: '让状态点轻微呼吸，跟随系统减少动态效果设置。'
  }],
  ['AmbientStatus', '环境状态', 'feedback', '让界面的一处细节回应真实状态。示例用光线表示连接，状态始终有可读的文字。', {
    state: '由产品定义的状态字符串。', scene: '接收 state，返回不参与交互的场景。', 'label / tone': '可读状态和语义颜色。', action: '恢复连接等可选操作。'
  }],
  ['Notice', '提示与恢复', 'feedback', '先说明发生了什么，再给出下一步操作。错误码供需要排查的人核对。', {
    'title / tone': '原因和严重程度。', 'code / action': '可选的技术标识和恢复入口。', announce: '动态消息可选 polite 或 assertive。'
  }],
  ['EmptyState', '空状态', 'feedback', '区分尚无内容、筛选无匹配和加载失败，给出对应的恢复操作。', {
    title: '当前没有内容的原因。', busy: '首次加载期间展示进度。', action: '清除筛选、新建或重试。'
  }],
  ['Dialog', '对话框', 'feedback', '原生模态窗口限制焦点范围，按 Esc 关闭后回到触发按钮。', {
    'open / onOpenChange': '受控开关。保持组件挂载，更新 open 即可。', 'title / actions': '窗口名称和可选操作区。', wide: '用于图纸等较宽内容。'
  }],
  ['IndexList', '分组列表', 'layout', '分组展示可选对象。选中项保留可读名称，副标题和编号区分同名条目。', {
    groups: '按组传入 id、title 和 items。各行 id 需跨组唯一。', 'selected / onSelect': '当前条目 ID 和选中回调。', empty: '全部分组为空时显示。'
  }],
  ['Inspector', '详情面板', 'layout', '标题与关键状态并排，元数据和操作跟随当前对象。', {
    title: '当前对象的名称。', 'status / meta / actions': '状态、元数据和操作区，均可留空。'
  }],
  ['SplitView', '双栏视图', 'layout', '按容器宽度排版。空间不足时切为单栏，选中条目进入详情，返回时恢复列表焦点。', {
    index: '列表区域。children 为详情。', 'detailOpen / onBack': '窄屏详情是否可见，以及返回列表的回调。', backLabel: '返回按钮文案。'
  }],
  ['MetricGroup', '指标组', 'data', '把同一时刻的读数放在一条基线上，单位与分母降低字重。', {
    items: '每项含唯一 label、value，可选 unit。', 'items[].attention': '附加暖色标记。标签仍需写明异常含义。'
  }],
  ['PropertyList', '属性列表', 'data', '按名称和值对齐，窄空间自动改为上下排列。', {
    items: '由 label 和 value 组成。label 唯一，value 可放任意 React 内容。'
  }],
  ['Disclosure', '折叠区', 'data', '整行可操作。设置存储键后，刷新页面仍记得上一次展开的位置。', {
    'title / summary': '标题与收起时仍可见的摘要。', 'defaultOpen / storageKey': '默认展开状态和可选的本地记忆键。', indicator: '可替换展开与收起文字，接收布尔值。'
  }],
  ['Timeline', '时间线', 'data', '突出当前阶段。历史记录和技术凭据可以分别折叠。', {
    items: '每项有唯一 id 和 title，可带 time、status 与 content。', 'items[].current': '把当前阶段标记为 aria-current="step"。'
  }],
  ['Gallery', '图片预览', 'data', '点按缩略图查看大图，按 Esc 回到原图。加载失败时只重试对应的图片。', {
    images: '每张图片传入唯一 src、替代文字 alt 和标题 caption。', labels: '自定义加载、重试、失败、关闭文案。'
  }]
]

export const catalog = entries.map(([name, label, group, description, props]) => {
  const id = `${name}Example` as const
  const example = source.split('export function ' + id + '()')[1].split('\nexport function')[0].trim()
  const components = entries.map(([key]) => key).filter(key => example.includes('<' + key))
  const code = [
    '// 在应用外层容器添加 className="at-theme"。',
    example.includes('useState(') && "import { useState } from 'react'",
    `import { ${components.join(', ')} } from '@atelier-ui/web'`,
    "import '@atelier-ui/web/style.css'"
  ].filter(Boolean).join('\n') + `\n\nexport function ${id}() ${example}`
  return { name, label, group, description, props, Demo: demos[id], code }
})
