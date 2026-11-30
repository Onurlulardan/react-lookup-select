import React from 'react';
import { canSelectRow, getPageSelection } from '../internal/core';
import { getRowKeys, isNestedControl, useRowNavigation } from '../hooks/useAccessibility';
import { useCommitEffect } from '../internal/state';
import type { QueryState, VirtualizationConfig } from '../internal/types';
import type { GridProps } from './Grid';

interface VirtualGridProps<T> extends GridProps<T> {
  virtualization: VirtualizationConfig;
  viewKey?: QueryState;
  useThemeRowHeight?: boolean;
}

export function VirtualGrid<T>(props: VirtualGridProps<T>) {
  const {
    data,
    columns,
    mode,
    mapper,
    onPageToggle,
    onRowToggle,
    isRowSelected,
    selectableRow,
    loading,
    error,
    onRetry,
    emptyText,
    className,
    style,
    currentSort,
    onSort,
    virtualization,
    viewKey,
    useThemeRowHeight = false,
    selectAllLabel = 'Select all',
    selectRowLabel = (text) => 'Select ' + text,
    sortColumnLabel = (title) => 'Sort by ' + title,
  } = props;

  const containerRef = React.useRef<HTMLDivElement>(null);
  const rowHeightProbeRef = React.useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = React.useState(0);
  const [viewportHeight, setViewportHeight] = React.useState(virtualization.containerHeight);
  const [themeRowHeight, setThemeRowHeight] = React.useState(0);
  const rowHeight = (useThemeRowHeight ? themeRowHeight : 0) ||
    (virtualization.rowHeight > 0 ? virtualization.rowHeight : 40);
  const overscan = Math.max(0, Math.floor(virtualization.overscan));
  const totalHeight = data.length * rowHeight;
  const populated = !loading && !error && data.length > 0;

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

  useCommitEffect(() => {
    const container = containerRef.current;
    if (container) container.scrollTop = 0;
    setScrollTop(0);
  }, [viewKey, populated]);

  const clampedTop = Math.min(scrollTop, Math.max(0, totalHeight - viewportHeight));
  const startIndex = Math.max(0, Math.floor(clampedTop / rowHeight) - overscan);
  const endIndex = Math.min(data.length - 1, Math.floor((clampedTop + viewportHeight) / rowHeight) + overscan);
  const isRendered = (index: number) => index >= startIndex && index <= endIndex;
  const isEligible = (row: T) => canSelectRow(row, mapper, selectableRow);
  const keys = getRowKeys(data, (row) => mapper.getId(row));
  const enabled = data.map((row) => isRowSelected(row) || isEligible(row));

  const navigation = useRowNavigation(data, keys, enabled, (index) => {
    const container = containerRef.current;
    if (!container) return;
    const top = index * rowHeight;
    const bottom = top + rowHeight;
    const current = container.scrollTop;
    const height = container.clientHeight || viewportHeight;
    if (top < current) container.scrollTop = top;
    else if (bottom > current + height) container.scrollTop = bottom - height;
    setScrollTop(container.scrollTop);
  }, isRendered);

  const visibleIndices: number[] = [];
  for (let index = startIndex; index <= endIndex; index++) visibleIndices.push(index);
  const focusedIndex = keys.indexOf(navigation.focusedKey ?? '');
  if (focusedIndex >= 0 && !isRendered(focusedIndex)) {
    visibleIndices.push(focusedIndex);
    visibleIndices.sort((left, right) => left - right);
  }


  // Loading state
  if (loading) {
    return (
      <div className="lookup-select__grid-state">
        <div className="lookup-select__loading">
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="lookup-select__grid-state">
        <div className="lookup-select__error">
          <p>Error: {error}</p>
          {onRetry && (
            <button
              type="button"
              className="lookup-select__button lookup-select__button--secondary"
              onClick={onRetry}
            >
              Retry
            </button>
          )}
        </div>
      </div>
    );
  }

  // Empty state
  if (data.length === 0) {
    return (
      <div className="lookup-select__grid-state">
        <div className="lookup-select__empty">
          <p>{emptyText}</p>
        </div>
      </div>
    );
  }

  const handleSort = (columnKey: string) => {
    if (onSort) {
      const newSortDir =
        currentSort?.sortBy === columnKey && currentSort.sortDir === 'asc'
          ? 'desc'
          : 'asc';
      onSort(columnKey, newSortDir);
    }
  };

  const getSortIcon = (columnKey: string) => {
    if (currentSort?.sortBy !== columnKey) {
      return '↕'; // Both directions
    }
    return currentSort.sortDir === 'asc' ? '↑' : '↓';
  };

  const pageSelection = mode === 'multiple'
    ? getPageSelection(data, (row) => mapper.getId(row), isEligible, isRowSelected)
    : undefined;

  return (
    <div
      {...navigation.gridProps}
      role="grid" aria-label="Record list" aria-rowcount={data.length + 1}
      aria-multiselectable={mode === 'multiple'}
      className={`lookup-select__virtual-grid ${className || ''}`}
      style={style}
    >
      {/* Header */}
      <div className="lookup-select__grid-header" role="presentation">
        <table className="lookup-select__table" role="presentation">
          <thead role="rowgroup">
            <tr role="row" aria-rowindex={1}>
              {pageSelection && (
                <th role="columnheader" className="lookup-select__header-cell lookup-select__header-cell--checkbox">
                  <input
                    type="checkbox"
                    className="lookup-select__checkbox"
                    checked={pageSelection.checked}
                    disabled={pageSelection.eligibleRows.length === 0}
                    ref={(input) => {
                      if (input) input.indeterminate = pageSelection.indeterminate;
                    }}
                    onChange={onPageToggle}

                    aria-label={selectAllLabel}
                  />
                </th>
              )}
              {columns.map((column) => (
                <th
                  key={String(column.key)}
                  role="columnheader"
                  aria-sort={currentSort?.sortBy === String(column.key)
                     ? currentSort.sortDir === 'desc' ? 'descending' : 'ascending'
                     : undefined}
                  className={`lookup-select__header-cell ${column.sortable ? 'lookup-select__header-cell--sortable' : ''}`}
                  style={{ width: column.width }}
                >
                  <div className="lookup-select__header-content">
                    <span>{column.title}</span>
                    {column.sortable && onSort && (
                      <button
                        type="button"
                        className="lookup-select__sort-button"
                        aria-label={sortColumnLabel(column.title)}
                        onClick={() => handleSort(String(column.key))}
                      >
                        {getSortIcon(String(column.key))}
                      </button>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
        </table>
      </div>

      <div
        ref={containerRef}
        className="lookup-select__virtual-container"
        role="presentation"
        style={{ maxHeight: virtualization.containerHeight }}
        onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
      >
        {useThemeRowHeight && (
          <div ref={rowHeightProbeRef} className="lookup-select__virtual-row-height" aria-hidden="true" />
        )}
        <div className="lookup-select__virtual-content" role="rowgroup" style={{ height: totalHeight }}>
          {visibleIndices.map((index) => {
            const row = data[index];
            const toggle = () => onRowToggle(row);
            const selected = isRowSelected(row);
            const disabled = !enabled[index];
            return (
              <div
                key={keys[index]}
                className={`lookup-select__virtual-row ${selected ? 'lookup-select__row--selected lookup-select__virtual-row--selected' : ''} ${disabled ? 'lookup-select__row--disabled lookup-select__virtual-row--disabled' : ''}`}
                style={{ top: index * rowHeight, height: rowHeight }}
                role="row"
                aria-rowindex={index + 2}
                aria-selected={selected}
                aria-disabled={disabled || undefined}
                {...navigation.rowProps(index, onRowToggle)}
                onClick={disabled ? undefined : (event) => {
                  if (!isNestedControl(event)) toggle();
                }}
              >
                <table className="lookup-select__table" role="presentation">
                  <tbody role="presentation">
                    <tr role="presentation">
                      {mode === 'multiple' && (
                        <td role="gridcell" className="lookup-select__cell lookup-select__cell--checkbox">
                          <input
                            type="checkbox"
                            className="lookup-select__checkbox"
                            checked={selected}
                            disabled={disabled}
                            tabIndex={-1}
                            aria-label={selectRowLabel(mapper.getText(row))}
                            onChange={toggle}
                          />
                        </td>
                      )}
                      {columns.map((column) => (
                        <td
                          key={String(column.key)}
                          role="gridcell"
                          className="lookup-select__cell"
                          style={{ width: column.width }}
                        >
                          {column.render
                            ? column.render(row, index)
                            : String(row[column.key as keyof T] ?? '')}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
