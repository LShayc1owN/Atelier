# 参与 Atelier

先从需要改善的具体操作入手。报告问题时附上浏览器、主题、容器宽度、复现步骤、预期和实际结果。使用虚构数据，截图中去除私人信息。

## 本地验证

```sh
npm ci
npm run dev
```

日常验证运行 `npm run check` 和 `npm test`。默认使用本机 Chrome。可通过 `npx playwright install webkit` 安装测试引擎，再运行 `ATELIER_BROWSER=webkit npm test`。发布前运行 `npm run verify:package`。它会从 npm 获取 React 和类型，创建两个临时消费项目并在完成后清理。

## 修改范围

- 公共组件放在 `src/`，示例放在 `site/`。公开类型与导出同步更新。样式使用 `at-` 前缀并限制在组件或主题根内。不要把场景数据或图标依赖带入库。
- 新组件需要能操作的示例、关键交互测试和窄屏检查。提供可见名称与焦点，检查减少动态效果。异步测试包含迟到响应或失败恢复。
- 更新 Skills 时同时核对触发描述、目录名和默认提示。每个目录需可独立复制，并在不加载其余技能时完成自己的任务。
- 提交前执行 `git diff --check`。请勿提交 node_modules、构建目录、测试跟踪、私人路径或凭据。
