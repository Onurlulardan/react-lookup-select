import React from 'react';
import { canSelectRow, getPageSelection } from '../../selection';
import type { GridProps } from '../grid.types';

export function VirtualGridHeader<T>({
  data, columns, mode, mapper, selectableRow, isRowSelected, onPageToggle, currentSort, onSort,
  selectAllLabel, sortColumnLabel,
}: Pick<GridProps<T>, 'data' | 'columns' | 'mode' | 'mapper' | 'selectableRow' | 'isRowSelected' |
  'onPageToggle' | 'currentSort' | 'onSort'> & {
  selectAllLabel: string;
  sortColumnLabel: (title: string) => string;
}) {
  const isEligible = (row: T) => canSelectRow(row, mapper, selectableRow);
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
  );
}
