---
'@mastra/playground-ui': minor
---

The trace drawer can show Messages in its right-hand column instead of the side column. Pass `messagesInSpanColumn` to `TracesExplorer.Panel` (or compose `TracePanel.SpanColumn` with `TracePanel.Body`'s `keepSpanColumn`): the column opens on the conversation, switches to a span when one is picked in the tree, and a Messages / Span switch in its header goes back and forth. The side column then holds its other views, e.g. a review form, beside the conversation.
