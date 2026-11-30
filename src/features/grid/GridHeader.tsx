import React from 'react';
import { getGridHeaderState } from './grid-header-state';
import type { GridProps } from './grid.types';

export function GridHeader<T>({
  data, columns, mode, mapper, selectableRow, isRowSelected,
  onPageToggle, currentSort, onSort, selectAllLabel, sortColumnLabel,
}: Pick<GridProps<T>, 'data' | 'columns' | 'mode' | 'mapper' | 'selectableRow' |
  'isRowSelected' | 'onPageToggle' | 'currentSort' | 'onSort'> & {
    selectAllLabel: string;
    sortColumnLabel: (title: string) => string;
  }) {
  const { pageSelection, handleSort, getSortIcon, getAriaSort } = getGridHeaderState({
    data, mode, mapper, selectableRow, isRowSelected, currentSort, onSort,
  });

  return (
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
            aria-sort={getAriaSort(String(column.key))}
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
  );
}
