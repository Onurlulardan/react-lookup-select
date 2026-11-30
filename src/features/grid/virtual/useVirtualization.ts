import React from 'react';
import { useCommitEffect } from '../../../shared/hooks/useCommitEffect';
import type { QueryState } from '../../query';
import type { VirtualizationConfig } from '../grid.types';

export function useVirtualization(
  itemCount: number,
  populated: boolean,
  virtualization: VirtualizationConfig,
  viewKey: QueryState | undefined,
  useThemeRowHeight: boolean,
) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const rowHeightProbeRef = React.useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = React.useState(0);
  const [viewportHeight, setViewportHeight] = React.useState(virtualization.containerHeight);
  const [themeRowHeight, setThemeRowHeight] = React.useState(0);
  const rowHeight = (useThemeRowHeight ? themeRowHeight : 0) ||
    (virtualization.rowHeight > 0 ? virtualization.rowHeight : 40);
  const overscan = Math.max(0, Math.floor(virtualization.overscan));
  const totalHeight = itemCount * rowHeight;

  useCommitEffect(() => {
    const container = containerRef.current;
    if (!populated || !container) return;
    const probe = rowHeightProbeRef.current;
    const window = container.ownerDocument.defaultView;
    const measure = () => {
      setViewportHeight(container.clientHeight || virtualization.containerHeight);
      if (probe) setThemeRowHeight(probe.getBoundingClientRect().height);
      setScrollTop(container.scrollTop);
    };
    measure();
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(measure);
    observer?.observe(container);
    if (probe) observer?.observe(probe);
    window?.addEventListener('resize', measure);
    return () => {
      observer?.disconnect();
      window?.removeEventListener('resize', measure);
    };
  }, [populated, virtualization.containerHeight, useThemeRowHeight]);

  const previousView = React.useRef(viewKey);
  useCommitEffect(() => {
    const container = containerRef.current;
    const previous = previousView.current;
    previousView.current = viewKey;
    if (!container) {
      setScrollTop(0);
      return;
    }
    const sortChanged = previous?.sortBy !== viewKey?.sortBy || previous?.sortDir !== viewKey?.sortDir;
    const focusedRow = container.ownerDocument.activeElement?.closest('[data-lookup-row]');
    const target = sortChanged && focusedRow && container.contains(focusedRow)
      ? Number(focusedRow.getAttribute('data-lookup-row')) * rowHeight
      : 0;
    container.scrollTop = target;
    setScrollTop(container.scrollTop);
  }, [viewKey, populated]);

  const clampedTop = Math.min(scrollTop, Math.max(0, totalHeight - viewportHeight));
  const startIndex = Math.max(0, Math.floor(clampedTop / rowHeight) - overscan);
  const endIndex = Math.min(itemCount - 1, Math.floor((clampedTop + viewportHeight) / rowHeight) + overscan);
  const isInRenderRange = (index: number) => index >= startIndex && index <= endIndex;

  const revealRow = (index: number) => {
    const container = containerRef.current;
    if (!container) return;
    const top = index * rowHeight;
    const bottom = top + rowHeight;
    const current = container.scrollTop;
    const height = container.clientHeight || viewportHeight;
    if (top < current) container.scrollTop = top;
    else if (bottom > current + height) container.scrollTop = bottom - height;
    setScrollTop(container.scrollTop);
  };

  return {
    containerRef, rowHeightProbeRef, rowHeight, totalHeight, setScrollTop,
    startIndex, endIndex, isInRenderRange, revealRow,
  };
}
