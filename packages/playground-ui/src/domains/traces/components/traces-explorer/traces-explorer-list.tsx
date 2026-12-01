import { useEffect } from 'react';
import { TracesListView } from '../traces-list-view';
import type { TracesListExtraColumn, TracesListSelection, TracesListViewTrace } from '../traces-list-view';
import { selectedRowIndex } from './traces-explorer-actions';
import type { TracesSortField } from './traces-explorer-actions';
import {
  useTraceUsageColumns,
  useTracesConfig,
  useTracesFilters,
  useTracesList,
  useTracesListFetching,
  useTracesSelection,
} from './traces-explorer-context';
import type { TracesExplorerUsage } from './traces-explorer-data';
import { useTracesFilterBar } from './use-traces-filter-bar';
import { useInView } from '@/hooks/use-in-view';

export type TracesExplorerListProps = {
  /** Token and estimated-cost totals by trace id, for the usage columns (Studio: `useTracesUsageQuery`). */
  usage?: TracesExplorerUsage;
  /** Host columns before Start, e.g. a review status. */
  leadingColumns?: readonly TracesListExtraColumn[];
  /** Host columns after the built-in ones. */
  trailingColumns?: readonly TracesListExtraColumn[];
  /** Checkbox selection of rows, for bulk actions. */
  selection?: TracesListSelection;
  /** Narrower Name and Input/Output columns, to make room for host columns. */
  compact?: boolean;
};

export function TracesExplorerList({
  usage,
  leadingColumns,
  trailingColumns,
  selection,
  compact,
}: TracesExplorerListProps) {
  const { listId, withTimeToFirstChunkSort, withTimeToFirstTokenSort } = useTracesConfig();
  const { rows, isLoading, isFetchingNextPage, hasNextPage, sort, onSortChange } = useTracesList();
  const { filtersApplied } = useTracesFilters();
  const { onFilterByField } = useTracesFilterBar();
  const { selection: openSelection, selectRow, closeTrace } = useTracesSelection();
  const { displayedPreferences } = useTraceUsageColumns();
  const { inView, setRef: setEndOfListElement } = useInView();
  const sortableFields: TracesSortField[] = ['startedAt'];
  if (withTimeToFirstChunkSort) sortableFields.push('timeToFirstChunkMs');
  if (withTimeToFirstTokenSort) sortableFields.push('timeToFirstTokenMs');

  // Clicking the open row closes it; any other row opens, a span row on its span.
  const openRow = rows[selectedRowIndex(rows, openSelection)];
  const handleTraceClick = (trace: TracesListViewTrace) => {
    if (trace === openRow) closeTrace();
    else selectRow(trace);
  };

  return (
    <>
      <TracesListView
        listId={listId}
        traces={rows}
        isLoading={isLoading}
        isFetchingNextPage={isFetchingNextPage}
        hasNextPage={hasNextPage}
        setEndOfListElement={setEndOfListElement}
        filtersApplied={filtersApplied}
        featuredTraceId={openRow?.traceId}
        featuredSpanId={openRow?.spanId}
        columnPreferences={displayedPreferences}
        usageByTraceId={usage}
        sort={sort}
        sortableFields={sortableFields}
        onSortChange={onSortChange}
        onFilterByField={onFilterByField}
        onTraceClick={handleTraceClick}
        leadingColumns={leadingColumns}
        trailingColumns={trailingColumns}
        selection={selection}
        compact={compact}
      />
      <LoadMoreWhenInView inView={inView} />
    </>
  );
}

/**
 * Asks the host for the next page while the end of the list is in view, the list has one, and no
 * request is in flight. Its own component so a fetch flip re-renders it alone, not the list.
 */
function LoadMoreWhenInView({ inView }: { inView: boolean }) {
  const { hasNextPage, error, onLoadMore } = useTracesList();
  const isFetching = useTracesListFetching();
  const shouldLoad = inView && hasNextPage && !isFetching && !error;
  useEffect(() => {
    if (shouldLoad) onLoadMore();
  }, [shouldLoad, onLoadMore]);
  return null;
}
