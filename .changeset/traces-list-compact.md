---
'@mastra/playground-ui': minor
---

`TracesExplorer.List` and `TracesListView` take `compact`: Input and Output shrink further, and Name keeps enough room to read in full, wrapping a long name (such as `Code Agent › tool › execute_command`) onto a second line instead of cutting it off. A host that adds its own columns (such as review status) fits them on screen.

```tsx
<TracesExplorer.List compact leadingColumns={status} trailingColumns={progress} />
```

`TracesDataList.NameCell` takes `wrap` for the same two-line name.
