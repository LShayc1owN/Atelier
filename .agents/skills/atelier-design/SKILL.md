---
name: atelier-design
description: Design the information hierarchy, workflows, layout, and visual language of an Atelier-style web product. Use when turning requirements into an interface or giving a workbench, editor, or admin page a distinctive design.
---

# Atelier interface design

Use the user’s preferred language, defaulting to English. For Chinese, follow the [Simplified Chinese guide](SKILL.zh-CN.md).

Start with the existing interface, the user’s task, and the data. What does the user need to see first? What can they do next? How will they know it worked? Preserve the product’s branding and terminology. Explain how those answers shape the layout. If the user asks for implementation, carry it through in the existing project.

## Let the workflow shape the layout

- For dense tasks, put the index and details on one canvas. Keep search, filters, and the match count with the index. Keep the title, status, and next action with the selected item. Add columns only for side-by-side comparisons.
- When something fails, show the cause, the impact, and a way to recover first. Reveal explanations and diagnostic details on demand. Keep blockers visible even when details are collapsed.
- For a short settings page, group related fields, align them, and show save feedback in one place. In a library, give the content most of the space. Avoid repeating the same overview or three columns of metric cards across screens.
- Start with the narrowest layout. Let users return from details to their previous place in the list. Test real copy, including long titles and items with identical names, at larger text sizes.

## Give a meaningful detail a distinctive role

Choose one visible object that belongs to this product. Define the state it represents, when it changes, and what it shows if the data becomes unavailable. A drafting-room lamp can reflect connectivity. A filmstrip in a media library can change with the selection. Keep the detail static if there is no reliable signal. Always state the status in text as well. Use branding, icons, and illustrations supplied by the product team.

Start with a warm white or charcoal canvas, system fonts, tabular numerals, and fine rules. Distinguish body text from supporting text through weight and spacing. Reserve cobalt blue for focus, selection, and primary actions unless the product calls for a different accent. Try a 4px spacing scale, 9–12px corner radii for controls and rows, and 16px for large panels. Add a panel boundary only when the content needs to be read separately.

## Before delivery

Walk through one real task from entry to action, result, and recovery. Hide the brand name. Can a user still recognize the product by its data, sequence of actions, and details? Explain the choice of visual cue, key states, and narrow-screen behavior. Flag assumptions that still need product input.
