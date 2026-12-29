# Interface and design system

## Design read

Personal bucket-list app for people planning meaningful experiences. The visual language pairs an editorial, topographic landing page with a focused personal console: calm green-gray surfaces, deep leaf-green accents, deliberate whitespace, and no urgency or productivity scoring.

**Design dials:** variance 5/10, motion 3/10, density 4/10. Motion is limited to brief entrance, hover, and illustrative movement and respects reduced-motion preferences.

## Information architecture

- **Landing page (`/`):** product explanation, offline/privacy principles, install action, and a link to the console.
- **Console (`/console/`):** local-data charts, planned/completed and category filters, search, entry list, and add/edit dialog.
- **Data menu:** download a backup, restore a backup, and view/request storage protection.

## Main screen model

```text
Landing: restrained top navigation → editorial copy and custom route-map artwork → product principles → install invitation.

Console: compact top navigation → page title, local storage/data actions → completion and category charts → combined status/kind filters, search, and the list → local-storage reminder.
```

## Visual tokens

- **Palette:** misted green-gray surface, deep leaf-green accent, neutral ink, restrained warm yellow only in the empty-state landscape.
- **Theme:** respect system light/dark preference with the same semantic hierarchy in each mode.
- **Typography:** platform system sans stack for reliable rendering without network font requests.
- **Shape:** restrained rounded chart panels, tighter controls, and square-edged editorial spacing; no sidebar or repeated feature-card grid.
- **Motion:** animated route illustration, brief hover/press feedback, and a skeleton while reading local storage. All motion is disabled or reduced by `prefers-reduced-motion`.
- **Layout:** asymmetric, wide landing hero and centered fluid console; one-column chart and mobile navigation adaptations below 760px.

## Interaction and accessibility rules

- All form controls have a visible label above the field. Errors are inline and announced.
- Add and edit dialogs have an initial focused field, Escape-to-close, and a backdrop close action.
- Buttons have visible focus, readable text, and a clear disabled state while saving.
- Completion state is expressed by both a checked control and text styling, not color alone.
- The connection label describes the current browser signal as a hint, not proof of internet access.
- Storage and backup copy distinguishes device-local storage from a durable backup.
- Empty states show one clear action. Loading and storage failure are distinct states.
- Mobile navigation and category filters remain reachable through horizontal scrolling; forms fit within the viewport.

## Content voice

Warm, direct, and pressure-free. Prefer “ideas,” “done,” and “when, if you know.” Avoid streaks, rankings, guilt, urgency, or promises that data can never be lost.
