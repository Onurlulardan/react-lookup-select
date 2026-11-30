import React from 'react';
import { canSelectRow, getPageSelection } from '../internal/core';
import { ColumnDef, ValueMapper, SelectMode } from '../internal/types';

/**
 * Grid component - Simple table + column render
 */

interface GridProps<T> {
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
}: GridProps<T>) {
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
        <table className="lookup-select__table">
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

  const isEligible = (row: T) => canSelectRow(row, mapper, selectableRow);
  const pageSelection = mode === 'multiple'
    ? getPageSelection(data, (row) => mapper.getId(row), isEligible, isRowSelected)
    : undefined;
  const rowOccurrences = new Map<string | number, number>();

  return (
    <div className={`lookup-select__grid ${className || ''}`} style={style}>
      <table
        className="lookup-select__table"
        role="grid"
        aria-label="Record list"
        aria-rowcount={data.length}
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

                    aria-label="Select all"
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
              >
                <div className="lookup-select__table-header-content">
                  {column.title}
                  {column.sortable && (
                    <button
                      type="button"
                      className="lookup-select__sort-button"
                      aria-label={`Sort by ${column.title} column`}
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
            const occurrence = rowOccurrences.get(rowId) ?? 0;
            rowOccurrences.set(rowId, occurrence + 1);
            const selected = isRowSelected(row);
            const disabled = !selected && !isEligible(row);

            return (
              <tr
                key={`${typeof rowId}:${rowId}:${occurrence}`}
                className={`
                  lookup-select__table-row
                  ${selected ? 'lookup-select__table-row--selected' : ''}
                  ${disabled ? 'lookup-select__table-row--disabled' : ''}
                `}
                onClick={disabled ? undefined : () => {
                  onRowClick?.(row);
                  onRowToggle(row);
                }}
                role={disabled ? undefined : 'button'}
                tabIndex={disabled ? undefined : 0}
                onKeyDown={(e) => {
                  if (disabled || e.target !== e.currentTarget || e.ctrlKey || e.metaKey) return;
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onRowToggle(row);
                  }
                }}
                aria-label={
                  disabled ? undefined : `Select ${mapper.getText(row)} row`
                }
              >
                {/* Checkbox cell for multiple mode */}
                {mode === 'multiple' && (
                  <td className="lookup-select__table-cell lookup-select__table-cell--checkbox">
                    <div className="lookup-select__checkbox" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={() => onRowToggle(row)}
                        disabled={disabled}
                        aria-label={`Select ${mapper.getText(row)}`}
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
                    <td key={cellKey} className="lookup-select__table-cell">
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
