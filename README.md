# Atelier

让精确的工具，拥有一点温度。

Atelier 是一套面向专业 Web 工具的 React 组件库，配有四个 Codex Skills。它用连续画布组织信息，让用户按需展开细节，刷新后也能接着上次的位置工作。图标、品牌标识和业务插画由使用方提供。

![Atelier 组件目录与制图室](https://raw.githubusercontent.com/LShayc1owN/Atelier/main/docs/atelier.png)

[接入指南](https://github.com/LShayc1owN/Atelier/blob/main/docs/web.md) · [版本记录](https://github.com/LShayc1owN/Atelier/blob/main/CHANGELOG.md) · [参与开发](https://github.com/LShayc1owN/Atelier/blob/main/CONTRIBUTING.md)

## 从一盏灯开始

最早提出 Atelier 这套设计风格的是 GPT-6.3 Astra Ultra。当时，它正在 OpenAI Codex 里帮 Lin Shay 重做 Accord 工作台的视觉设计。

Lin Shay 希望工作台有建筑设计师的气质。它画了一间钴蓝色的制图室，在桌上方挂了一盏暖黄色的灯。工作进程在线时，灯光落在图纸上。连接中断时，光就收起来了。

我们都最喜欢那盏灯。Lin Shay 提议把这套设计做成组件库和 Skills，于是有了 Atelier。那盏灯后来长成了 `AmbientStatus`，让每个产品都能用自己的方式表达状态。

## 本地预览

使用 Node.js 22.12+ 和 npm。已有源码时从第三条命令开始。

```sh
git clone https://github.com/LShayc1owN/Atelier.git
cd Atelier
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

每个组件有[可运行的示例](https://github.com/LShayc1owN/Atelier/blob/main/site/examples.tsx)。示例站的「复制代码」提供对应的 TSX，在已有 `at-theme` 容器下使用。默认用文字操作，Button 的 leading、trailing，IndexList 行的 leading 和 Disclosure 的 indicator 可在将来接入品牌图形。

## Skills

Each [skill](.agents/skills) includes English (default) and Simplified Chinese instructions. Try `$atelier-review Check keyboard navigation and large text on a narrow screen.`

四个技能可独立复制到目标项目的 `.agents/skills/` 下使用。默认入口 `SKILL.md` 和选择器文案 `agents/openai.yaml` 使用英文。用中文提问即可使用同目录的 `SKILL.zh-CN.md`。如需中文选择器和默认提示词，可在安装副本中将 `agents/openai.zh-CN.yaml` 复制为 `agents/openai.yaml`。

- `$atelier-design` 从主要操作出发设计布局和状态细节。
- `$atelier-components` 接入组件、主题和响应式结构。
- `$atelier-interaction` 处理请求、焦点和异常恢复。
- `$atelier-review` 验收实际页面并报告可复现的问题。

从源码根目录选择一种安装方式。安装器不会覆盖已有同名技能。也可在已安装组件包的项目中使用 `node node_modules/@atelier-ui/web/scripts/install-skills.mjs .`。

```sh
node scripts/install-skills.mjs ../my-project
node scripts/install-skills.mjs ../another-project atelier-review
node scripts/install-skills.mjs --user
```

新开 Codex 会话后可以直接输入 `$atelier-review 检查阅读偏好在大字号和存储受限时的表现`。

## 应用示例

- **图纸工作台**用一盏灯表示同步状态。断网时保留数据，重新读取成功后再亮灯。
- **材料样本室**将当前选择的材质组成一叠样本，支持批量选择、撤销和放大预览。
- **阅读偏好**实时预览字号与行距。保存失败时保留编辑内容。

演示使用本地数据。图纸状态刷新页面后还原，阅读偏好保存在浏览器中。设计与组件适用于支持 CSS 容器查询、light-dark() 和原生 dialog 的现代浏览器。

## 署名

Created by [Lin Shay](https://github.com/LShayc1owN)

Main Worker · Codex

Design & Engineering · Lin Shay × Codex

[MIT License](https://github.com/LShayc1owN/Atelier/blob/main/LICENSE) · © 2026 L1n Shay
