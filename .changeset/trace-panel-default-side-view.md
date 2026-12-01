---
'@mastra/playground-ui': minor
---

`TracesExplorer.Panel` takes a `defaultSideView`, so a host can open its traces on a given side view, such as Review on a review list.

```tsx
<TracesExplorer.Panel trace={trace} renderReview={renderReview} defaultSideView="review" />
```
