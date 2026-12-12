# Atelier

让精确的工具，拥有一点温度。

面向专业 Web 工具的 React 组件库与四个 Codex Skills。原型来自 Accord 制图工作室，提取了连续画布、可折叠的信息层级和保留操作位置的交互。组件库不含图标、品牌标识或业务插画。示例里的灯由连接状态控制。

## 本地预览

使用 Node.js 22.12+ 和 npm，在仓库根目录运行以下命令。

```sh
npm ci
npm run dev
```

运行 `npm run build` 后可以双击 `showcase/Atelier.html` 离线体验。需要构建 npm 包时运行 `npm pack`。

## 接入

在 React 18.2+ 或 19 项目中安装生成的 `atelier-ui-web-0.1.0.tgz`。消费项目不需要复制示例站。

```sh
npm install ./atelier-ui-web-0.1.0.tgz
```

```tsx
import { Button, Status } from '@atelier-ui/web'
import '@atelier-ui/web/style.css'

export function Draft({ save, saving }: { save: () => void; saving: boolean }) {
  return <div className="at-theme">
    <div className="at-actions">
      <Button loading={saving} onClick={save}>保存图纸</Button>
      <Status tone="info">{saving ? '正在保存' : '草稿'}</Status>
    </div>
  </div>
}
```

样式入口已经包含变量。将 `at-theme` 放在应用容器上，默认跟随系统。可用 `data-theme="light"` 和 `data-theme="dark"` 固定外观。非 React 页面可单独引入 `@atelier-ui/web/tokens.css`。源码和示例均使用 UTF-8。

## 组件

| 用途 | 公开导出 |
| --- | --- |
| 输入与操作 | Button、TextField、SearchField、FilterBar、CopyButton |
| 状态与反馈 | Status、AmbientStatus、Notice、EmptyState、Dialog |
| 列表与布局 | IndexList、Inspector、SplitView |
| 数据展示 | MetricGroup、PropertyList、Disclosure、Timeline、Gallery |
| 异步读取 | useResource |

每个组件有[可运行的示例](site/examples.tsx)。示例站的「复制代码」提供对应的 TSX，在已有 `at-theme` 容器下使用。默认用文字操作，Button 的 leading、trailing，IndexList 行的 leading 和 Disclosure 的 indicator 可在将来接入品牌图形。

## Skills

四个目录位于 [.agents/skills](.agents/skills)，可独立复制到目标项目的 `.agents/skills/` 下使用。

- `$atelier-design` 从主要操作出发设计布局和状态细节。
- `$atelier-components` 接入组件、主题和响应式结构。
- `$atelier-interaction` 处理请求、焦点和异常恢复。
- `$atelier-review` 验收实际页面并报告可复现的问题。

## 署名

Created by [Lin Shay](https://github.com/LShayc1owN)

Main Worker · Codex

Design & Engineering · Lin Shay × Codex

[MIT License](LICENSE) · © 2026 L1n Shay
