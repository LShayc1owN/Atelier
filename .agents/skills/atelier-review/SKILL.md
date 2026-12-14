---
name: atelier-review
description: Review an Atelier web interface, component, or release candidate for design and interaction issues. Use for visual walkthroughs, accessibility regression checks, and pre-release reviews. Report reproducible findings with evidence.
---

# Atelier design review

Use the user’s preferred language, defaulting to English. For Chinese, follow the [Simplified Chinese guide](SKILL.zh-CN.md).

Confirm the review target, primary action, available test data, and supported environments. Exercise the running interface first, then use the source to explain issues. Leave files unchanged for review-only requests. When asked to fix an issue, rerun the failing path after the change.

## Minimum walkthrough

1. Complete the main task on desktop and at 320px wide. Try light and dark themes and raise the root font size to 162.5% or the product’s supported maximum. Check readability and horizontal overflow with long names, error codes, empty data, and duplicate names. Inspect scroll containers separately for clipping.
2. Use only the keyboard to search, select one or more items, open details, collapse sections, use dialogs, and return. Check visible focus, input method composition, which control handles Escape, and where focus lands after closing. Use 44px for touch targets and 40px for desktop targets as reference sizes. Verify reduced motion, contrast, labels, and status announcements. Automated scans cover only part of keyboard behavior.
3. Force a failed refresh, out-of-order responses, and changes to filtered results. Verify that the correct item remains readable, users cannot accidentally trigger critical actions, and recovery does not duplicate submissions. A refresh should preserve reading position and disclosure state.
4. Check whether the current item, problem, and primary action are clear at a glance. Look for unnecessary cards, redundant labels, decorative metrics, and information conveyed by color alone. Verify that any visual status cue stays in sync with the text and underlying data.
5. For a release review, install the actual archive in a clean consumer project. Check public exports, CSS, types, and examples. Verify discovery of each skill. List the browsers tested and any gaps in coverage.

## Report findings by impact

For each issue, give its location, reproduction steps, expected and actual behavior, user impact, and smallest effective fix. Prioritize blocked core tasks, actions on the wrong item, data loss, keyboard traps, and installation failures. If you find no blockers, state what you tested and which risks remain unknown.
