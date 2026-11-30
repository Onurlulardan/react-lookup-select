import React from 'react';
import { canSelectRow } from '../selection';
import type { GridProps } from './grid.types';
import { getRowKeys, useRowNavigation } from './useGridNavigation';
import { GridRows } from './GridRows';
import { GridHeader } from './GridHeader';
import { GridState } from './GridState';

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
  if (loading || error || data.length === 0) {
    return <GridState
      data={data}
      columns={columns}
      mode={mode}
      loading={loading}
      error={error}
      emptyText={emptyText}
      onRetry={onRetry}
      className={className}
      style={style}
      loadingText={loadingText}
      errorPrefix={errorPrefix}
      retryText={retryText}
    />;
  }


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
        <GridHeader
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
        <GridRows
          data={data}
          mapper={mapper}
          columns={columns}
          mode={mode}
          onRowToggle={onRowToggle}
          onRowClick={onRowClick}
          isRowSelected={isRowSelected}
          rowClassName={rowClassName}
          rowStyle={rowStyle}
          cellClassName={cellClassName}
          cellStyle={cellStyle}
          rowProps={navigation.rowProps}
          keys={keys}
          enabled={enabled}
          selectRowLabel={selectRowLabel}
        />
      </table>
    </div>
  );
}
