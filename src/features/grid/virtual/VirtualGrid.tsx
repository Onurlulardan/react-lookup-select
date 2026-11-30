import React from 'react';
import { canSelectRow } from '../../selection';
import { isNestedControl } from '../../../shared/accessibility/interaction';
import type { QueryState } from '../../query';
import type { GridProps, VirtualizationConfig } from '../grid.types';
import { getRowKeys, useRowNavigation } from '../useGridNavigation';
import { Grid } from '../Grid';
import { VirtualGridHeader } from './VirtualGridHeader';
import { useVirtualization } from './useVirtualization';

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
    className,
    style,
    rowClassName,
    rowStyle,
    cellClassName,
    cellStyle,
    gridLabel = 'Record list',
    currentSort,
    onSort,
    virtualization,
    viewKey,
    useThemeRowHeight = false,
    selectAllLabel = 'Select all',
    selectRowLabel = (text) => 'Select ' + text,
    sortColumnLabel = (title) => 'Sort by ' + title,
  } = props;
  const populated = !loading && !error && data.length > 0;
  const {
    containerRef, rowHeightProbeRef, rowHeight, totalHeight, setScrollTop,
    startIndex, endIndex, isInRenderRange, revealRow,
  } = useVirtualization(data.length, populated, virtualization, viewKey, useThemeRowHeight);
  const isEligible = (row: T) => canSelectRow(row, mapper, selectableRow);
  const keys = getRowKeys(data, (row) => mapper.getId(row));
  const enabled = data.map((row) => isRowSelected(row) || isEligible(row));
  const navigation = useRowNavigation(data, keys, enabled, revealRow, isInRenderRange);

  const visibleIndices: number[] = [];
  for (let index = startIndex; index <= endIndex; index++) visibleIndices.push(index);
  if (navigation.retainedIndex >= 0 && !isInRenderRange(navigation.retainedIndex)) {
    visibleIndices.push(navigation.retainedIndex);
    visibleIndices.sort((left, right) => left - right);
  }


  if (!populated) return <Grid {...props} />;

  const visualRowStyle = { ...rowStyle };
  // Keep offset and height calculations authoritative, including CSS logical aliases.
  for (const property of [
    'position', 'inset', 'insetBlock', 'insetBlockStart', 'insetBlockEnd',
    'insetInline', 'insetInlineStart', 'insetInlineEnd', 'top', 'bottom', 'left', 'right',
    'height', 'minHeight', 'maxHeight', 'blockSize', 'minBlockSize', 'maxBlockSize',
    'margin', 'marginTop', 'marginBottom', 'marginBlock', 'marginBlockStart', 'marginBlockEnd',
    'boxSizing',
  ] as const) {
    delete visualRowStyle[property];
  }

  return (
    <div
      {...navigation.gridProps}
      role="grid" aria-label={gridLabel} aria-rowcount={data.length + 1}
      aria-multiselectable={mode === 'multiple'}
      className={`lookup-select__virtual-grid ${className || ''}`}
      style={style}
    >
      {/* Header */}
      <VirtualGridHeader
        data={data}
        columns={columns}
        mode={mode}
        mapper={mapper}
        selectableRow={selectableRow}
        isRowSelected={isRowSelected}
        onPageToggle={onPageToggle}
        currentSort={currentSort}
        onSort={onSort}
        selectAllLabel={selectAllLabel}
        sortColumnLabel={sortColumnLabel}
      />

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
                className={`lookup-select__virtual-row ${selected ? 'lookup-select__row--selected lookup-select__virtual-row--selected' : ''} ${disabled ? 'lookup-select__row--disabled lookup-select__virtual-row--disabled' : ''} ${rowClassName ?? ''}`}
                style={{
                  ...visualRowStyle,
                  position: 'absolute',
                  top: index * rowHeight,
                  left: 0,
                  right: 0,
                  height: rowHeight,
                  minHeight: rowHeight,
                  maxHeight: rowHeight,
                  boxSizing: 'border-box',
                }}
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
                        <td role="gridcell" className={`lookup-select__cell lookup-select__cell--checkbox ${cellClassName ?? ''}`} style={cellStyle}>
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
                          className={`lookup-select__cell ${cellClassName ?? ''}`}
                          style={{ width: column.width, ...cellStyle }}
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
