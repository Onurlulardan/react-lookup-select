import React from 'react';
import { useLocalData, useServerData, useServerResult } from '../data-source';
import { clampPage, getMinimumPageSize, getTotalPages, useQuery, useSearchQuery } from '../query';
import type { LookupSelectRuntimeProps } from './lookup-select.types';

export function useLookupData<T, R>(
  props: LookupSelectRuntimeProps<T, R>,
  server: ReturnType<typeof useServerResult<T>>,
  modalOpen: boolean,
  loadErrorText: string
) {
  const {
    columns, data, dataSource, pageSize = 20, onQueryChange, renderPagination,
    virtualization = false, virtualRowHeight = 40, virtualOverscan = 5,
    virtualContainerHeight = 400, virtualThreshold = 100,
  } = props;
  const { sourceResult, retry, invalidate } = server;
  const minimumPageSize = getMinimumPageSize(Boolean(dataSource && virtualization), virtualContainerHeight, virtualRowHeight);
  const { query, updateQuery, handlePageSizeChange } = useQuery(pageSize, minimumPageSize, onQueryChange);
  const { effectiveSearch, searchValue, handleSearchChange } = useSearchQuery(modalOpen, dataSource, query, updateQuery, invalidate);
  const { currentResult, loading, error } = useServerData(server, dataSource, modalOpen, query, updateQuery, loadErrorText);
  const localRows = useLocalData(data, columns, effectiveSearch, query, Boolean(dataSource));
  const { page: currentPage, pageSize: effectivePageSize, sortBy, sortDir } = query;
  // Preserve the unpaginated client grid unless a client pagination renderer is supplied.
  const paginated = Boolean(dataSource || renderPagination);
  const totalCount = dataSource ? sourceResult?.total ?? 0 : localRows.length;
  const totalPages = getTotalPages(totalCount, effectivePageSize, paginated);
  const lastClientPage = Math.max(1, totalPages);
  if (!dataSource && currentPage > lastClientPage) {
    updateQuery({ page: lastClientPage }, query);
  }
  const currentData = React.useMemo(() => {
    if (dataSource) return currentResult?.rows ?? [];
    if (!paginated) return localRows;
    const start = (currentPage - 1) * effectivePageSize;
    return localRows.slice(start, start + effectivePageSize);
  }, [dataSource, currentResult, localRows, paginated, currentPage, effectivePageSize]);

  const handlePageChange = (page: number) => {
    if (!Number.isFinite(page)) return;
    updateQuery({ page: clampPage(page, totalPages) });
  };
  const handleSortChange = (sortBy: string, sortDir: 'asc' | 'desc') => {
    if (dataSource || columns.some((column) => column.sortable && String(column.key) === sortBy)) {
      updateQuery({ sortBy, sortDir });
    }
  };
  // Virtualization logic
  const shouldUseVirtualization = React.useMemo(() => {
    if (!virtualization) return false;
    // Auto-enable virtualization if data exceeds threshold
    return currentData.length >= virtualThreshold;
  }, [virtualization, currentData.length, virtualThreshold]);

  const virtualizationConfig = React.useMemo(
    () => ({
      enabled: shouldUseVirtualization,
      rowHeight: virtualRowHeight,
      overscan: virtualOverscan,
      containerHeight: virtualContainerHeight,
      threshold: virtualThreshold,
    }),
    [
      shouldUseVirtualization,
      virtualRowHeight,
      virtualOverscan,
      virtualContainerHeight,
      virtualThreshold,
    ]
  );

  return {
    query, sortBy, sortDir, currentData, searchValue, handleSearchChange, loading, error,
    totalCount, totalPages, currentPage, effectivePageSize, paginated, handlePageChange,
    handlePageSizeChange, handleSortChange, retry, virtualizationConfig, shouldUseVirtualization,
  };
}
