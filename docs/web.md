# 接入 Web 项目

## 容器和主题

在需要的应用容器使用 `className="at-theme"`。控件默认继承该范围内的字体、焦点与重置规则。`style.css` 已包含 `tokens.css`，按需选择一个入口。使用明暗自适应的 `light-dark()`、容器查询与原生 `dialog`，目标为支持这些特性的现代浏览器。

```css
.my-library.at-theme {
  --at-accent: light-dark(#226251, #9ee3c5);
  --at-selected: light-dark(#deeee7, #17392e);
  --at-ambient-background: linear-gradient(100deg, #164438, #315f50);
  --at-ambient-ink: white;
  --at-grid: transparent;
}
```

`--at-paper`、`--at-ink` 用于主画布和标题。`--at-text`、`--at-muted` 为正文和辅助信息。`--at-line`、`--at-surface` 组织连续区域。`--at-target` 跟随指针和屏幕，默认为 40px，触屏为 44px。`--at-fast`、`--at-change`、`--at-ambient` 在减少动态效果下变为零。完整定义见 [tokens.css](../src/tokens.css)。

## 查询、选择和详情

输入用受控值。FilterBar 的单选值为字符串，多选模式是字符串数组。主搜索启用 shortcut 即可使用斜杠。Esc 不会清空筛选。索引行、对话框和折叠标题含原生按钮，请将其他交互入口放在行外。列表条目使用稳定且跨组唯一的 id。SplitView 根据容器决定是否显示双栏，选择时将 detailOpen 设为 true，返回时只更新 detailOpen。保留选中的 id，列表才能恢复焦点。数据更新后的行为见 [工作台](../site/workbench.tsx)。

## 异步读取

```tsx
import { useResource, EmptyState, Notice, Button } from '@atelier-ui/web'

type Plan = { name: string }

async function readPlan(key: string, signal: AbortSignal): Promise<Plan> {
  const response = await fetch('/plans/' + encodeURIComponent(key), { signal })
  if (!response.ok) throw new Error(String(response.status))
  return response.json()
}

export function PlanTitle({ id }: { id: string }) {
  const { data, loading, error, refresh } = useResource(id, readPlan)
  const retry = <Button loading={loading} onClick={refresh}>重试</Button>
  if (!data) return <EmptyState busy={loading}
    title={loading ? '读取中' : '无法读取图纸'} action={!loading && retry} />
  return <>
    {error != null && <Notice title="刷新失败" action={retry}>保留了上次读取的图纸。</Notice>}
    <h2>{data.name}</h2>
  </>
}
```

挂载、key 改变和 refresh 会触发读取。单独改变加载函数不会重新获取。将影响数据身份的条件都纳入 key，避免显示错误的缓存。刷新保留同一 key 的快照，失败可以重试。cancel 会停止当前等待并忽略过期结果。取消客户端等待无法撤销已经到达服务器的写入，写操作由业务层处理。

## 可访问性与插槽

- 只需要文字操作时无需传入图形。自定义 leading、trailing 或 indicator 时保留按钮的可读名称。图标资源不在本包内。
- AmbientStatus 的 scene 是装饰层。交互入口放 action，状态文字用 label。提供颜色以外的状态说明。
- Dialog 用 open、onOpenChange 保持受控。Gallery 图片的 src 是身份，alt 说明图像，caption 是预览标题。Disclosure 的 storageKey 要按业务对象隔离，未提供时只保留组件内状态。
- 复制依赖浏览器剪贴板权限。访问失败时同步呈现可手动选择的文本。离线 HTML 的持久化与复制能力依赖浏览器对本地文件的支持。

## 应用示例

- [图纸工作台](../site/workbench.tsx) 支持筛选、归档与撤销、模拟断开和恢复、按对象折叠时间线。
- [材料样本室和个人设置](../site/scenarios.tsx) 展示批量选择、预览、实时排版与本地保存。
- [组件示例](../site/examples.tsx) 中的组件演示和离线预览使用同一份实现。
