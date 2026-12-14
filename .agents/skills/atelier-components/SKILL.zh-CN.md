---
name: atelier-components
description: 在 Web 项目用 @atelier-ui/web 的 React 组件、TypeScript 类型和 CSS 变量搭建或迁移界面。适用于接入 Atelier、复用已有组件、主题覆盖及组件库内开发。
---

# Atelier 组件接入

检查目标项目包管理器、React 版本和现有样式入口。优先使用已安装版本的导出与声明。在组件库内读 src/index.ts 及相关文件；消费端读 @atelier-ui/web 的 dist/*.d.ts。找不到包时优先用用户给的发行压缩包或本地源码执行 npm ci 和 npm pack，再在目标项目安装生成的 tgz。不要假定已发布到 npm。非 React 项目可以只加载 tokens.css，使用原生语义控件。

在应用入口加载一次样式，给最外层应用容器加 at-theme，保持根字号可缩放。默认跟随系统，用 data-theme="light" 或 "dark" 局部固定。先覆盖 --at-accent、--at-selected 等语义变量，再检查两套外观的对比度。使用客户端状态的组件放在客户端边界内。

```tsx
import { useState } from 'react'
import { SearchField, IndexList, EmptyState } from '@atelier-ui/web'
import '@atelier-ui/web/style.css'

export function Files({ rows }: { rows: { id: string; title: string }[] }) {
  const [query, search] = useState('')
  const [selected, select] = useState('')
  const items = rows.filter(r => r.title.includes(query.trim()))
  return <div className="at-theme">
    <SearchField label="搜索文件" value={query} onValueChange={search} shortcut />
    <IndexList label="文件" selected={selected} onSelect={select}
      groups={[{ id: 'files', items }]} empty={<EmptyState title="没有匹配文件" />} />
  </div>
}
```

## 组合与边界

- 操作使用 Button、CopyButton、TextField、SearchField、FilterBar。每个页面只给主搜索启用 shortcut。FilterBar 的 multiple 模式使用字符串数组。给 Button 的 leading、trailing 和 IndexList 行的 leading 传可选内容，默认留空。
- IndexList 的 id 在各组间唯一。SplitView 的 index 放索引，子内容放 Inspector。选择时同步 selected 和 detailOpen，onBack 只关闭窄屏详情。筛选是否保留当前对象由产品决定。
- Status 给短文字。Notice 提供恢复操作。首次无数据选择 EmptyState。AmbientStatus 的 scene 接收状态值并返回非交互场景，label 提供无障碍状态，操作放 action。
- MetricGroup、PropertyList、Timeline 使用 items。把凭据放进 Disclosure，storageKey 按项目和对象隔离。Dialog 通过 open 与 onOpenChange 控制，Gallery 使用唯一 src、alt 和 caption。
- 业务权限、请求地址、存储策略、场景和品牌图形留在应用层。

在实际入口检查 CSS 已加载，类型通过，切换主题、键盘操作和窄屏返回均生效。库内改动同步更新示例与测试。
