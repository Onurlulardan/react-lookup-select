import React from 'react';
import { createQueryState } from './query-state';
import type { QueryState } from './query.types';

import { normalizePageSize } from './query-pagination';

export function useQuery(pageSize: number, minimumPageSize: number, onQueryChange?: (query: QueryState) => void) {
  const configuredPageSize = normalizePageSize(pageSize) ?? 20;
  const [queryState, setQueryState] = React.useState<{
    configuredPageSize: number;
    minimumPageSize: number;
    requestedPageSize: number;
    query: QueryState;
  }>(() => ({
    configuredPageSize,
    minimumPageSize,
    requestedPageSize: configuredPageSize,
    query: {
      ...createQueryState(Math.max(configuredPageSize, minimumPageSize)),
      search: '',
    },
  }));
  const { query } = queryState;

  if (queryState.configuredPageSize !== configuredPageSize ||
      queryState.minimumPageSize !== minimumPageSize) {
    const requestedPageSize = queryState.configuredPageSize !== configuredPageSize
      ? configuredPageSize
      : queryState.requestedPageSize;
    const effectivePageSize = Math.max(requestedPageSize, minimumPageSize);
    setQueryState({
      configuredPageSize,
      minimumPageSize,
      requestedPageSize,
      query: effectivePageSize === query.pageSize ? query : {
        ...query,
        pageSize: effectivePageSize,
        page: 1,
      },
    });
  }

  const updateQuery = React.useCallback((
    updates: Partial<Omit<QueryState, 'pageSize'>>,
    expectedQuery?: QueryState
  ) => {
    setQueryState((current) => {
      const previous = current.query;
      if (expectedQuery && previous !== expectedQuery) return current;
      const next = { ...previous, ...updates };
      if (next.search !== previous.search ||
          next.sortBy !== previous.sortBy ||
          next.sortDir !== previous.sortDir) {
        next.page = 1;
      }
      if (next.page === previous.page &&
          next.search === previous.search &&
          next.sortBy === previous.sortBy &&
          next.sortDir === previous.sortDir) {
        return current;
      }
      return { ...current, query: next };
    });
  }, []);

  const lastReportedQuery = React.useRef(query);
  React.useEffect(() => {
    if (lastReportedQuery.current === query) return;
    lastReportedQuery.current = query;
    onQueryChange?.(query);
  }, [query, onQueryChange]);

  const handlePageSizeChange = (size: number) => {
    const requestedPageSize = normalizePageSize(size);
    if (requestedPageSize === undefined) return;
    setQueryState((current) => {
      const effectivePageSize = Math.max(requestedPageSize, current.minimumPageSize);
      return {
        ...current,
        requestedPageSize,
        query: effectivePageSize === current.query.pageSize ? current.query : {
          ...current.query,
          pageSize: effectivePageSize,
          page: 1,
        },
      };
    });
  };

  return { query, updateQuery, handlePageSizeChange };
}
