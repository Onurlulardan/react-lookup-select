import { useEffect, useRef, useState } from 'react';
import type { FocusEvent, KeyboardEvent, MouseEvent } from 'react';
import { useCommitEffect } from '../internal/state';

const interactive = 'button, a[href], input, select, textarea, label, summary, [contenteditable]:not([contenteditable="false"]), [role="button"], [role="link"], [role="checkbox"], [tabindex]';

export function isNestedControl(event: MouseEvent<HTMLElement>) {
  const target = event.target as Element;
  if (!event.currentTarget.contains(target)) return true;
  const control = target.closest?.(interactive);
  return Boolean(control && control !== event.currentTarget && event.currentTarget.contains(control));
}

export function isConfirmShortcut(event: Pick<KeyboardEvent, 'key' | 'ctrlKey' | 'metaKey' | 'altKey'>) {
  return event.key === 'Enter' && (event.ctrlKey || event.metaKey) && !event.altKey;
}

/** Focus belongs to the row; embedded controls retain their native keyboard behavior. */
export function useRowNavigation<T>(
  rows: T[],
  keys: string[],
  enabled: boolean[],
  reveal?: (index: number) => void,
  rendered?: (index: number) => boolean,
) {
  const gridRef = useRef<HTMLElement | null>(null);
  const pendingFocus = useRef<string | null>(null);
  const rowHadFocus = useRef(false);
  const [activeKey, setActiveKey] = useState<string>();
  const [focusedKey, setFocusedKey] = useState<string>();
  const retainedIndex = keys.findIndex((key, i) => key === focusedKey && enabled[i]);
  const isMounted = (index: number) => index === retainedIndex || !rendered || rendered(index);
  const activeIndex = keys.findIndex((key, i) => key === activeKey && enabled[i] && isMounted(i));
  const tabIndex = retainedIndex >= 0 ? retainedIndex
    : activeIndex >= 0 ? activeIndex
      : enabled.findIndex((allowed, i) => allowed && isMounted(i));

  const focusRow = (index: number) => {
    pendingFocus.current = keys[index];
    setActiveKey(keys[index]);
    reveal?.(index);
    const node = gridRef.current?.querySelector<HTMLElement>(`[data-lookup-row="${index}"]`);
    if (node) {
      pendingFocus.current = null;
      node.focus({ preventScroll: Boolean(reveal) });
    }
  };

  const navigate = (event: KeyboardEvent<HTMLElement>, index: number) => {
    if (event.defaultPrevented || event.target !== event.currentTarget ||
        event.ctrlKey || event.metaKey || event.altKey || event.nativeEvent.isComposing) return;
    const key = event.key;
    if (key !== 'Home' && key !== 'End' && key !== 'ArrowDown' && key !== 'ArrowUp') return;
    event.preventDefault();
    const step = key === 'End' || key === 'ArrowUp' ? -1 : 1;
    const edge = step === 1 ? 0 : rows.length - 1;
    let next = index < 0 || key === 'Home' || key === 'End' ? edge : index + step;
    while (next >= 0 && next < rows.length) {
      if (enabled[next]) {
        focusRow(next);
        return;
      }
      next += step;
    }
  };

  useCommitEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const doc = grid.ownerDocument;
    const active = doc.activeElement;
    const requested = pendingFocus.current;
    const index = requested === null ? tabIndex : keys.indexOf(requested);
    if (index < 0 || !enabled[index]) {
      pendingFocus.current = null;
      if (rowHadFocus.current && (active === doc.body || grid.contains(active))) {
        const next = tabIndex >= 0 ? grid.querySelector<HTMLElement>(`[data-lookup-row="${tabIndex}"]`) : null;
        (next ?? grid).focus({ preventScroll: true });
      }
      return;
    }
    const activeRow = active?.matches('[data-lookup-row]') ? active : null;
    const activeRowIndex = activeRow && grid.contains(activeRow)
      ? Number(activeRow.getAttribute('data-lookup-row'))
      : -1;
    if (requested !== null || active === grid || (rowHadFocus.current &&
        (active === doc.body || (activeRowIndex >= 0 && !enabled[activeRowIndex])))) {
      const node = grid.querySelector<HTMLElement>(`[data-lookup-row="${index}"]`);
      if (node) {
        pendingFocus.current = null;
        node.focus({ preventScroll: Boolean(reveal) });
      }
    }
  });

  return {
    retainedIndex,
    gridProps: {
      ref: (node: HTMLElement | null) => { gridRef.current = node; },
      tabIndex: tabIndex < 0 ? 0 : -1,
      onKeyDown: (event: KeyboardEvent<HTMLElement>) => navigate(event, -1),
      onFocus: (event: FocusEvent<HTMLElement>) => {
        const row = event.target.closest('[data-lookup-row]');
        rowHadFocus.current = Boolean(row && event.currentTarget.contains(row));
        if (!rowHadFocus.current) setFocusedKey(undefined);
      },
      onBlur: (event: FocusEvent<HTMLElement>) => {
        const related = event.relatedTarget;
        if (related && (!event.currentTarget.contains(related) || !related.closest('[data-lookup-row]'))) {
          rowHadFocus.current = false;
          setFocusedKey(undefined);
          pendingFocus.current = null;
        }
      },
    },
    rowProps: (index: number, toggle: (row: T) => void) => ({
      'data-lookup-row': index,
      tabIndex: enabled[index] ? index === tabIndex ? 0 : -1 : undefined,
      onFocus: (event: FocusEvent<HTMLElement>) => {
        if (event.currentTarget.contains(event.target) && enabled[index]) {
          setActiveKey(keys[index]);
          setFocusedKey(keys[index]);
        }
      },
      onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
        if (event.defaultPrevented || event.target !== event.currentTarget ||
            event.ctrlKey || event.metaKey || event.altKey || event.nativeEvent.isComposing) return;
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          if (!event.repeat && enabled[index]) toggle(rows[index]);
          return;
        }
        navigate(event, index);
      },
    }),
  };
}

export function getRowKeys<T>(rows: T[], getId: (row: T) => string | number) {
  const occurrences = new Map<string | number, number>();
  return rows.map((row) => {
    const id = getId(row);
    const occurrence = occurrences.get(id) ?? 0;
    occurrences.set(id, occurrence + 1);
    return `${typeof id}:${id}:${occurrence}`;
  });
}

/** Keep the live region mounted and populate it only for the active dialog. */
export function useScreenReaderAnnouncements(active: boolean, selection: string, status: string) {
  const [messages, setMessages] = useState({ selection: '', status: '' });
  useEffect(() => {
    setMessages((previous) => {
      const next = active ? { selection, status } : { selection: '', status: '' };
      return previous.selection === next.selection && previous.status === next.status ? previous : next;
    });
  }, [active, selection, status]);
  return messages;
}

