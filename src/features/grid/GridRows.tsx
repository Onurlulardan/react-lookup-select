import React from 'react';
import { isNestedControl } from '../../shared/accessibility/interaction';
import type { GridProps } from './grid.types';
import type { useRowNavigation } from './useGridNavigation';

type RowProps<T> = Pick<GridProps<T>,
  'data' | 'mapper' | 'columns' | 'mode' | 'onRowToggle' | 'onRowClick' | 'isRowSelected' |
  'rowClassName' | 'rowStyle' | 'cellClassName' | 'cellStyle'
> & {
  rowProps: ReturnType<typeof useRowNavigation<T>>['rowProps'];
  keys: string[];
  enabled: boolean[];
  selectRowLabel: (text: string) => string;
};

export function GridRows<T>({
  data, mapper, columns, mode, onRowToggle, onRowClick, isRowSelected, rowClassName, rowStyle,
  cellClassName, cellStyle, rowProps, keys, enabled, selectRowLabel,
}: RowProps<T>) {
  return (
        <tbody className="lookup-select__table-body">
          {data.map((row, rowIndex) => {
            const rowId = mapper.getId(row);
            const selected = isRowSelected(row);
            const disabled = !enabled[rowIndex];

            return (
              <tr
                key={keys[rowIndex]}
                {...rowProps(rowIndex, onRowToggle)}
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
                    cellContent = String(row[column.key as keyof T] ?? '');
                  }

                  return (
                    <td key={cellKey} role="gridcell" className={`lookup-select__table-cell ${cellClassName ?? ''}`} style={{ width: column.width, ...cellStyle }}>
                      {cellContent}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
  );
}
