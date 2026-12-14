---
name: atelier-interaction
description: Design or fix asynchronous interactions, request races, offline recovery, and focus management in Atelier and similar web workbenches. Use for problems with refreshes, filtering, switching items, retries, or dialogs.
---

# Atelier interaction and state

Use the user’s preferred language, defaulting to English. For Chinese, follow the [Simplified Chinese guide](SKILL.zh-CN.md).

Identify the item, the user’s intent, and the source of the data. Track the current selection, visible results, details, in-flight requests, and last successful snapshot separately. Cover the branches relevant to this workflow.

## Reads and writes

- On first load with no snapshot, show progress or an error with a retry action. During a refresh, keep the last successful snapshot for that same item visible. If the refresh fails, show when the data was last updated. When connectivity is unreliable, update the status text and visual cue together and check which actions require fresh data.
- For reads, consider `useResource(key, load)`. Keep `load` stable. It receives the key and an `AbortSignal`. Include the workspace, item, and version in the key when they affect which data to load. Pass the signal to `fetch` and throw on unsuccessful responses. Never flash the previous item’s data when switching. Test a slow A followed by a fast B, a request that ignores cancellation, unmounting, and repeated refreshes with the same key.
- Guard against duplicate writes in the event or form submission handler. The `loading` prop on `Button` preserves width and focus. The application still needs to prevent duplicate submissions. Distinguish submitted, confirmed, and unknown outcomes. After a timeout, check the outcome before retrying. A server operation may continue after the client stops waiting.
- Let users clear filters and search terms independently. If a refresh moves the selected item out of the results, keep its details visible and offer a way to locate it. If the item was deleted, explain what happened and move focus to a safe target.

## Preserve the user’s place

Give each item a stable ID. Preserve scroll position, edits, expanded sections, and focus across partial refreshes. Scope saved disclosure state to the relevant project or object and keep sensitive content out of storage. On narrow screens, return focus to the original item or, if it is hidden, to the filter control. Only the topmost dialog handles Escape. Restore focus to its trigger on close. Ignore the slash shortcut in editable fields, during input method composition, and when modifier keys are held.

## Verify recovery

Choose the path most likely to interrupt the user’s work. Reproduce it with controlled delays, a disconnected network, or a test service. Record the sequence of actions, visible feedback, recovery steps, and final selection. Identify which observations came from simulations and which were verified against the real service.
