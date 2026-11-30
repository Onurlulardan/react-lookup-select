import React from 'react';
import { Grid, VirtualGrid } from '../grid';
import type { SelectMode } from '../selection';
import type { LookupView } from './lookup-view';

export function renderLookupGrid<T, R>({ props, data, selection, texts }: LookupView<T, R>) {
  const { columns, mapper, selectableRow, dataSource, classNames, styles, renderGrid } = props;
  const mode: SelectMode = props.mode ?? 'single';
  const { currentData, loading, error, retry, sortBy, sortDir, query, totalCount,
    handleSortChange, virtualizationConfig, shouldUseVirtualization } = data;
  const { selectedIds, pendingSelectedIds, toggleRowSelection, togglePageSelection,
    clearSelections, isEligible, isRowSelected } = selection;

  if (renderGrid) {
    return renderGrid({
      data: currentData,
      columns,
      selectedIds: Array.from(selectedIds),
      pendingSelectedIds,
      onRowSelect: toggleRowSelection,
      onSelectAll:
        mode === 'multiple' ? () => togglePageSelection(currentData) : undefined,
      onClearAll: clearSelections,
      loading,
      error,
      mode,
      mapper,
      virtualization: shouldUseVirtualization
        ? virtualizationConfig
        : undefined,
      selectableRow: isEligible,
      canToggleRow: (row) => isRowSelected(row) || isEligible(row),
      onRetry: dataSource ? retry : undefined,
      query,
      totalCount,
      i18n: texts,
      classNames,
      styles,
      onSortChange: handleSortChange,
      sortBy,
      sortDir,
    });
  }

  const commonGridProps = {
    data: currentData,
    columns,
    mode,
    mapper,
    onRowToggle: toggleRowSelection,
    onPageToggle: () => togglePageSelection(currentData),
    isRowSelected,
    selectableRow,
    loading,
    error,
    emptyText: texts.emptyText,
    loadingText: texts.loadingText,
    errorPrefix: texts.errorPrefix,
    retryText: texts.retryText,
    gridLabel: texts.gridLabel,
    onRetry: dataSource ? retry : undefined,
    className: classNames?.grid,
    style: styles?.grid,
    rowClassName: classNames?.row,
    rowStyle: styles?.row,
    cellClassName: classNames?.cell,
    cellStyle: styles?.cell,
    currentSort: { sortBy, sortDir },
    onSort: handleSortChange,
    selectAllLabel: texts.selectAllLabel,
    selectRowLabel: texts.selectRowLabel,
    sortColumnLabel: texts.sortColumnLabel,
  };

  return shouldUseVirtualization
    ? <VirtualGrid
        {...commonGridProps}
        virtualization={virtualizationConfig}
        viewKey={query}
        useThemeRowHeight={props.virtualRowHeight === undefined}
      />
    : <Grid {...commonGridProps} />;
}
