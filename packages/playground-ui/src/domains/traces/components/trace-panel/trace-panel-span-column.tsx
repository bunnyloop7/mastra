import { useState } from 'react';
import type { ReactNode } from 'react';
import { useTracePanel } from './trace-panel-context';
import { TracePanelSpanDetail } from './trace-panel-span-detail';
import type { TracePanelSpanDetailProps } from './trace-panel-span-detail';
import { DataPanel } from '@/ds/components/DataPanel';
import { Tab, TabList, Tabs } from '@/ds/components/Tabs';
import { Txt } from '@/ds/components/Txt';
import { IconChatBubble7 } from '@/ds/icons/central/IconChatBubble7';
import { IconCodeTree } from '@/ds/icons/central/IconCodeTree';
import { Icon } from '@/ds/icons/Icon';

type SpanColumnView = 'messages' | 'span';

export interface TracePanelSpanColumnProps extends TracePanelSpanDetailProps {
  /** The trace's conversation, typically `TracePanel.Messages`. */
  messages: ReactNode;
}

/**
 * The right-hand column as Messages or the open span, switched from its header. It opens on Messages;
 * picking a span in the tree shows that span, and closing the span goes back to Messages. Pair it with
 * `TracePanel.Body`'s `keepSpanColumn`, so the column stays while no span is open.
 */
export function TracePanelSpanColumn({ messages, ...spanDetail }: TracePanelSpanColumnProps) {
  const { selectedSpanId } = useTracePanel();
  const [view, setView] = useState<SpanColumnView>(selectedSpanId ? 'span' : 'messages');
  // A span picked in the tree is what the reader wants to see; closing it leaves the conversation.
  const [shownSpanId, setShownSpanId] = useState(selectedSpanId);
  if (shownSpanId !== selectedSpanId) {
    setShownSpanId(selectedSpanId);
    setView(selectedSpanId ? 'span' : 'messages');
  }

  const viewSwitch = (
    <Tabs<SpanColumnView> defaultTab={view} value={view} onValueChange={setView}>
      <TabList variant="pill-ghost" size="sm" className="shrink-0">
        <Tab value="messages">
          <Icon size="xs">
            <IconChatBubble7 />
          </Icon>
          <span>Messages</span>
        </Tab>
        <Tab value="span">
          <Icon size="xs">
            <IconCodeTree />
          </Icon>
          <span>Span</span>
        </Tab>
      </TabList>
    </Tabs>
  );

  if (view === 'span' && selectedSpanId) return <TracePanelSpanDetail {...spanDetail} headerLead={viewSwitch} />;

  return (
    <section aria-label={view === 'span' ? 'Span' : 'Messages'} className="flex min-h-0 flex-1 flex-col">
      <DataPanel.Header className="flex-nowrap">{viewSwitch}</DataPanel.Header>
      {view === 'span' ? (
        <div className="p-4">
          <Txt variant="body-sm" tone="muted">
            Pick a span in the tree to see it here.
          </Txt>
        </div>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">{messages}</div>
      )}
    </section>
  );
}
