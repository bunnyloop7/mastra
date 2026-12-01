---
'@mastra/playground-ui': minor
---

Added a Review view to the trace panel's side column, so a host can put its own review UI (for example annotations together with the trace's feedback and scores) next to the spans:

- `TracePanel.Side` takes `review` and `reviewCount`; the Review tab sits after Messages and before Feedback and Scores. Opening Scores (for example once a scorer started) lands on Review when the side column offers Review but no Scores.
- `TraceSpanPanelView` takes `reviewTabSlot` and `reviewTabBadge`.
- `TracesExplorer.Panel` takes `renderReview`, called with the trace id, its displayed root span, whether feedback is on, the feedback options, and `onScoreSelect`.

```tsx
<TracesExplorer.Panel
  trace={trace}
  renderReview={({ traceId, rootSpan, onScoreSelect }) => (
    <MyReview traceId={traceId} rootSpan={rootSpan} onScoreSelect={onScoreSelect} />
  )}
/>
```
