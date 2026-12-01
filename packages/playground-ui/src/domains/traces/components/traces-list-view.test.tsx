// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TracesListView } from './traces-list-view';
import type { TracesListViewTrace } from './traces-list-view';

const scrollToIndex = vi.fn();

// jsdom has no layout, so the real virtualizer would render zero rows.
// Render every row instead and spy on scrollToIndex.
vi.mock('@tanstack/react-virtual', () => ({
  useVirtualizer: ({ count }: { count: number }) => ({
    getVirtualItems: () =>
      Array.from({ length: count }, (_, index) => ({ index, key: index, start: index * 36, end: (index + 1) * 36 })),
    getTotalSize: () => count * 36,
    measureElement: () => {},
    scrollToIndex,
  }),
}));

const makeTrace = (i: number): TracesListViewTrace => ({
  traceId: `trace-${i}`,
  name: `trace ${i}`,
  createdAt: new Date('2026-08-25T10:00:00Z'),
});

const renderList = () => {
  const traces = [makeTrace(0), makeTrace(1), makeTrace(2)];
  render(<TracesListView traces={traces} onTraceClick={vi.fn()} />);
  return traces;
};

const row = (i: number) => screen.getByRole('button', { name: new RegExp(`trace ${i}`) });

afterEach(() => {
  cleanup();
  scrollToIndex.mockClear();
});

describe('TracesListView horizontal overflow', () => {
  it('fades the left and right edges of the scroll viewport when columns overflow', () => {
    const { container } = render(<TracesListView traces={[makeTrace(0)]} onTraceClick={vi.fn()} />);
    const grid = container.querySelector<HTMLElement>('[style*="grid-template-columns"]');
    const viewport = grid?.closest<HTMLElement>('[data-slot="scroll-area-viewport"], [class*="mask-"]');

    expect(viewport?.style.getPropertyValue('--scroll-area-fade-right')).toBe('1.25rem');
    expect(viewport?.style.getPropertyValue('--scroll-area-fade-left')).toBe('1.25rem');
  });
});

describe('TracesListView keyboard navigation', () => {
  it('uses roving tabindex so only one row is tabbable', () => {
    renderList();

    expect(row(0).tabIndex).toBe(0);
    expect(row(1).tabIndex).toBe(-1);
    expect(row(2).tabIndex).toBe(-1);
  });

  it('moves focus with arrow keys and scrolls the virtualizer to the target index', () => {
    renderList();
    row(0).focus();

    fireEvent.keyDown(row(0), { key: 'ArrowDown' });
    expect(document.activeElement).toBe(row(1));
    expect(scrollToIndex).toHaveBeenCalledWith(1);

    fireEvent.keyDown(row(1), { key: 'End' });
    expect(document.activeElement).toBe(row(2));
    expect(scrollToIndex).toHaveBeenCalledWith(2);

    fireEvent.keyDown(row(2), { key: 'Home' });
    expect(document.activeElement).toBe(row(0));
    expect(scrollToIndex).toHaveBeenCalledWith(0);
  });
});

describe('TracesListView host columns and selection', () => {
  const traces = [makeTrace(0), makeTrace(1)];
  const status = {
    key: 'reviewStatus',
    header: 'Review status',
    size: '7rem',
    cell: (trace: TracesListViewTrace) => (trace.traceId === 'trace-0' ? 'Pending' : 'Complete'),
  };
  const assignee = { key: 'assignee', header: 'Assigned to', size: '8rem', cell: () => 'Priya' };

  it('renders leading columns before Start and trailing columns last', () => {
    render(
      <TracesListView traces={traces} onTraceClick={vi.fn()} leadingColumns={[status]} trailingColumns={[assignee]} />,
    );

    const headers = screen.getAllByText(/Review status|Start|Assigned to/).map(el => el.textContent);
    expect(headers).toEqual(['Review status', 'Start', 'Assigned to']);
    expect(row(0).textContent).toMatch(/^Pending.*Priya$/);
    expect(row(1).textContent).toContain('Complete');
  });

  it('adds checkboxes that toggle rows without opening them', () => {
    const onToggle = vi.fn();
    const onToggleAll = vi.fn();
    const onTraceClick = vi.fn();
    render(
      <TracesListView
        traces={traces}
        onTraceClick={onTraceClick}
        selection={{ selectedKeys: new Set(['trace-1:']), onToggle, onToggleAll }}
      />,
    );

    const first = screen.getByRole('checkbox', { name: 'Select trace 0' });
    expect(first.getAttribute('aria-checked')).toBe('false');
    expect(screen.getByRole('checkbox', { name: 'Select trace 1' }).getAttribute('aria-checked')).toBe('true');
    expect(screen.getByRole('checkbox', { name: 'Select all traces' }).getAttribute('aria-checked')).toBe('mixed');

    fireEvent.click(first);
    expect(onToggle).toHaveBeenCalledWith(traces[0], false);
    expect(onTraceClick).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('checkbox', { name: 'Select all traces' }));
    expect(onToggleAll).toHaveBeenCalled();

    fireEvent.click(row(0));
    expect(onTraceClick).toHaveBeenCalledWith(traces[0]);
  });
});

describe('TracesListView with Start and Outcome hidden', () => {
  it('draws neither header', () => {
    render(
      <TracesListView
        traces={[makeTrace(0)]}
        onTraceClick={vi.fn()}
        columnPreferences={{
          visibleColumns: ['input'],
          customColumns: [],
          metadataKeys: [],
          hiddenColumns: ['startTime', 'outcome'],
        }}
      />,
    );

    expect(screen.queryByText('Start')).toBeNull();
    expect(screen.queryByText('Outcome')).toBeNull();
    expect(screen.queryByText('Stop reason')).toBeNull();
    expect(screen.getByText('Input')).toBeTruthy();
  });
});

describe('TracesListView compact names', () => {
  const long = { ...makeTrace(0), name: 'Code Agent › tool › execute_command' };

  it('wraps a long name onto two lines instead of cutting it off', () => {
    render(<TracesListView traces={[long]} onTraceClick={vi.fn()} compact />);
    const name = screen.getByText(long.name);
    expect(name.className).toContain('line-clamp-2');
    // List cells don't wrap by default.
    expect(name.className).toContain('whitespace-normal');
    expect(name.className).not.toContain('truncate');
    expect(name.getAttribute('title')).toBe(long.name);
  });

  it('keeps one truncated line outside compact lists', () => {
    render(<TracesListView traces={[long]} onTraceClick={vi.fn()} />);
    expect(screen.getByText(long.name).className).toContain('truncate');
  });
});
