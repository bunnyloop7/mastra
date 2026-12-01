---
'@mastra/playground-ui': minor
---

`TracesListView` and `TracesExplorer.List` take host columns and row selection, so a page can build its own table (for example a review list) on the traces list:

- `leadingColumns` render before Start, `trailingColumns` after the built-in columns. Each is `{ key, header, size, cell(trace) }`.
- `selection` (`{ selectedKeys, onToggle, onToggleAll }`) adds a checkbox column. Rows are keyed by `tracesListRowKey(trace)`. Column reordering is off while selection is on.

```tsx
<TracesExplorer.List
  leadingColumns={[{ key: 'status', header: 'Status', size: '7rem', cell: trace => statusOf(trace) }]}
  selection={{ selectedKeys, onToggle: trace => toggle(tracesListRowKey(trace)), onToggleAll }}
/>
```
