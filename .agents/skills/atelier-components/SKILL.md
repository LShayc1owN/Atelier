---
name: atelier-components
description: Build or migrate web interfaces with React components, TypeScript types, and CSS variables from @atelier-ui/web. Use to integrate Atelier, reuse components, customize themes, or work on the library itself.
---

# Atelier component integration

Use the user’s preferred language, defaulting to English. For Chinese, follow the [Simplified Chinese guide](SKILL.zh-CN.md).

Check the target project’s package manager, React version, and stylesheet entry point. Prefer the installed version’s exports and type declarations. In the library, read `src/index.ts` and the relevant source files. In a consumer project, check `dist/*.d.ts` in `@atelier-ui/web`. If the package is missing, use a release archive supplied by the user or run `npm ci` and `npm pack` in a local source checkout. Install the resulting `.tgz` in the target project. The package may be unpublished. Non-React projects can load just `tokens.css` and use native semantic controls.

Load the stylesheet once at the application entry point. Add `at-theme` to the outer app container and keep the root font size scalable. The theme follows the system by default. Set `data-theme="light"` or `data-theme="dark"` to override it locally. Customize semantic variables such as `--at-accent` and `--at-selected` first, then check contrast in both themes. Keep stateful client components inside a client boundary.

```tsx
import { useState } from 'react'
import { SearchField, IndexList, EmptyState } from '@atelier-ui/web'
import '@atelier-ui/web/style.css'

export function Files({ rows }: { rows: { id: string; title: string }[] }) {
  const [query, search] = useState('')
  const [selected, select] = useState('')
  const items = rows.filter(r => r.title.includes(query.trim()))
  return <div className="at-theme">
    <SearchField label="Search files" clearLabel="Clear" value={query} onValueChange={search} shortcut />
    <IndexList label="Files" selected={selected} onSelect={select}
      groups={[{ id: 'files', items }]} empty={<EmptyState title="No matching files" />} />
  </div>
}
```

## Compose the interface

- Use `Button`, `CopyButton`, `TextField`, `SearchField`, and `FilterBar` for input and actions. Enable `shortcut` only on the main search field on each page. In `multiple` mode, `FilterBar` takes a string array. Leave the optional `leading` and `trailing` slots on `Button` and the `leading` slot on `IndexList` rows empty unless needed.
- Give each `IndexList` item an `id` unique across groups. Pass the list to the `index` prop of `SplitView` and render `Inspector` as its child. Update `selected` and `detailOpen` together on selection. Have `onBack` close only the narrow-screen detail view. Follow the product’s rules for keeping a selection when filtering.
- Use `Status` for short text, `Notice` for recovery actions, and `EmptyState` when there is no initial data. In `AmbientStatus`, the `scene` callback receives the state and returns a noninteractive scene. Provide accessible status text in `label` and put controls in `action`.
- Pass `items` to `MetricGroup`, `PropertyList`, and `Timeline`. Put supporting evidence in `Disclosure` and scope `storageKey` by project and item. Control `Dialog` with `open` and `onOpenChange`. Give each `Gallery` image a unique `src`, meaningful `alt` text, and a `caption`.
- Keep permissions, request URLs, storage policies, scenes, and brand graphics in the application.

Verify that CSS loads at the real entry point, type checks pass, and theme switching, keyboard controls, and navigation back from details work on narrow screens. When changing the library, update its examples and tests.
