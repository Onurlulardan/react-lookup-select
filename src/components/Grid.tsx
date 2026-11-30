import React from 'react';
import { canSelectRow, getPageSelection } from '../internal/core';
import { ColumnDef, ValueMapper, SelectMode } from '../internal/types';
import { getRowKeys, isNestedControl, useRowNavigation } from '../hooks/useAccessibility';

/**
 * Grid component - Simple table + column render
 */

export interface GridProps<T> {
  data: T[];
  columns: ColumnDef<T>[];
  mode: SelectMode;
  mapper: ValueMapper<T>;
  onPageToggle: () => void;
  onRowToggle: (row: T) => void;
  onRowClick?: (row: T) => void;
  isRowSelected: (row: T) => boolean;
  selectableRow?: (row: T) => boolean;
  onSort?: (sortBy: string, sortDir: 'asc' | 'desc') => void;
  currentSort?: { sortBy?: string; sortDir?: 'asc' | 'desc' };
  loading?: boolean;
  error?: string;
  emptyText?: string;
  onRetry?: () => void;
  className?: string;
  style?: React.CSSProperties;
  selectAllLabel?: string;
  selectRowLabel?: (text: string) => string;
  sortColumnLabel?: (title: string) => string;
  loadingText?: string;
  errorPrefix?: string;
  retryText?: string;
  gridLabel?: string;
  rowClassName?: string;
  rowStyle?: React.CSSProperties;
  cellClassName?: string;
  cellStyle?: React.CSSProperties;
}

export function Grid<T>({
  data,
  columns,
  mode,
  mapper,
  onPageToggle,
  onRowToggle,
  onRowClick,
  isRowSelected,
  selectableRow,
  onSort,
  currentSort,
  loading = false,
  error,
  emptyText = 'No records found',
  onRetry,
  className,
  style,
  selectAllLabel = 'Select all',
  selectRowLabel = (text) => `Select ${text}`,
  sortColumnLabel = (title) => `Sort by ${title}`,
  loadingText = 'Loading...',
  errorPrefix = 'Error:',
  retryText = 'Retry',
  gridLabel = 'Record list',
  rowClassName,
  rowStyle,
  cellClassName,
  cellStyle,
}: GridProps<T>) {
  const isEligible = (row: T) => canSelectRow(row, mapper, selectableRow);
  const keys = getRowKeys(data, (row) => mapper.getId(row));
  const enabled = data.map((row) => isRowSelected(row) || isEligible(row));
  const navigation = useRowNavigation(data, keys, enabled);
  const handleSort = (columnKey: string) => {
    if (!onSort) return;

    const currentSortBy = currentSort?.sortBy;
    const currentSortDir = currentSort?.sortDir;

    let newSortDir: 'asc' | 'desc' = 'asc';

    if (currentSortBy === columnKey) {
      // Same column - toggle direction
      newSortDir = currentSortDir === 'asc' ? 'desc' : 'asc';
    }

    onSort(columnKey, newSortDir);
  };

  const getSortIcon = (columnKey: string) => {
    if (currentSort?.sortBy !== columnKey) {
      return '↕'; // Both directions
    }

    return currentSort.sortDir === 'asc' ? '↑' : '↓';
  };

  // Loading state - skeleton rows
  if (loading) {
    return (
      <div className={`lookup-select__grid ${className || ''}`} style={style}>
        <span className="lookup-select__sr-only">{loadingText}</span>
        <table className="lookup-select__table" aria-hidden="true">
          <thead>
            <tr>
              {mode === 'multiple' && (
                <th className="lookup-select__header-cell lookup-select__header-cell--checkbox" />
              )}
              {columns.map((column) => (
                <th key={String(column.key)} className="lookup-select__header-cell">
                  {column.title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 5 }).map((_, i) => (
              <tr key={i} className="lookup-select__grid-row lookup-select__grid-row--skeleton">
                {mode === 'multiple' && (
                  <td className="lookup-select__cell" />
                )}
                {columns.map((col, j) => (
                  <td key={j} className="lookup-select__cell">
                    <div className="lookup-select__skeleton-line" />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  // Error state with retry
  if (error) {
    return (
      <div className={`lookup-select__grid-state ${className ?? ''}`} style={style}>
        <div className="lookup-select__error">
          <p>{errorPrefix} {error}</p>
          {onRetry && (
            <button
              type="button"
              className="lookup-select__button lookup-select__button--secondary"
              onClick={onRetry}
            >
              {retryText}
            </button>
          )}
        </div>
      </div>
    );
  }

  // Empty state
  if (data.length === 0) {
    return (
      <div className={`lookup-select__grid-state ${className ?? ''}`} style={style}>
        <div className="lookup-select__empty">
          <p>{emptyText}</p>
        </div>
      </div>
    );
  }

  const pageSelection = mode === 'multiple'
    ? getPageSelection(data, (row) => mapper.getId(row), isEligible, isRowSelected)
    : undefined;

  return (
    <div className={`lookup-select__grid ${className || ''}`} style={style}>
      <table
        {...navigation.gridProps}
        className="lookup-select__table"
        role="grid"
        aria-label={gridLabel}
        aria-rowcount={data.length + 1}
        aria-multiselectable={mode === 'multiple'}
      >
        <thead className="lookup-select__table-head">
          <tr>
            {/* Checkbox column for multiple mode */}
            {pageSelection && (
              <th className="lookup-select__table-header lookup-select__table-header--checkbox">
                <div className="lookup-select__checkbox">
                  <input
                    type="checkbox"
                    checked={pageSelection.checked}
                    disabled={pageSelection.eligibleRows.length === 0}
                    ref={(input) => {
                      if (input) input.indeterminate = pageSelection.indeterminate;
                    }}
                    onChange={onPageToggle}

                    aria-label={selectAllLabel}
                  />
                </div>
              </th>
            )}

            {/* Column headers */}
            {columns.map((column) => (
              <th
                key={
                  typeof column.key === 'string'
                    ? column.key
                    : String(column.key)
                }
                className="lookup-select__table-header"
                style={{ width: column.width }}
                scope="col"
                aria-sort={currentSort?.sortBy === String(column.key)
                  ? currentSort?.sortDir === 'desc' ? 'descending' : 'ascending'
                  : undefined}
              >
                <div className="lookup-select__table-header-content">
                  {column.title}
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

        <tbody className="lookup-select__table-body">
          {data.map((row, rowIndex) => {
            const rowId = mapper.getId(row);
            const selected = isRowSelected(row);
            const disabled = !enabled[rowIndex];

            return (
              <tr
                key={keys[rowIndex]}
                {...navigation.rowProps(rowIndex, onRowToggle)}
                aria-selected={selected}
                aria-disabled={disabled || undefined}
                style={rowStyle}
                className={`
                  lookup-select__table-row
                  ${selected ? 'lookup-select__table-row--selected' : ''}
                  ${disabled ? 'lookup-select__table-row--disabled' : ''}
                  ${rowClassName ?? ''}
                `}
                onClick={disabled ? undefined : (event) => {
                  if (isNestedControl(event)) return;
                  onRowClick?.(row);
                  onRowToggle(row);
                }}
              >
                {/* Checkbox cell for multiple mode */}
                {mode === 'multiple' && (
                  <td role="gridcell" className={`lookup-select__table-cell lookup-select__table-cell--checkbox ${cellClassName ?? ''}`} style={cellStyle}>
                    <div className="lookup-select__checkbox" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={() => onRowToggle(row)}
                        disabled={disabled}
                        tabIndex={-1}
                        aria-label={selectRowLabel(mapper.getText(row))}
                      />
                    </div>
                  </td>
                )}

                {/* Data cells */}
                {columns.map((column) => {
                  const cellKey = `${rowId}-${typeof column.key === 'string' ? column.key : String(column.key)}`;
                  let cellContent;

                  if (column.render) {
                    cellContent = column.render(row, rowIndex);
                  } else {
                    const value = row[column.key as keyof T];
                    cellContent = value?.toString() || '';
                  }

                  return (
                    <td key={cellKey} role="gridcell" className={`lookup-select__table-cell ${cellClassName ?? ''}`} style={cellStyle}>
                      {cellContent}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Loading Spinner component
 */
export function LoadingSpinner() {
  return (
    <div className="lookup-select__loading-spinner">
      <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
        <circle
          cx="10"
          cy="10"
          r="8"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="12.566"
          strokeDashoffset="12.566"
        >
          <animate
            attributeName="stroke-dasharray"
            dur="1.5s"
            values="0 12.566;6.283 6.283;0 12.566"
            repeatCount="indefinite"
          />
          <animate
            attributeName="stroke-dashoffset"
            dur="1.5s"
            values="0;-6.283;-12.566"
            repeatCount="indefinite"
          />
        </circle>
      </svg>
    </div>
  );
}
