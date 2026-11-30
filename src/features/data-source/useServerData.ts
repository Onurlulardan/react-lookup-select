import React from 'react';
import { useCommitEffect } from '../../shared/hooks/useCommitEffect';
import type { QueryState } from '../query';
import type { DataSourceFn } from './data-source.types';

export function useServerResult<T>(dataSource: DataSourceFn<T> | undefined) {
  const [serverResult, setServerResult] = React.useState<{
    source: NonNullable<typeof dataSource>;
    query: QueryState;
    attempt: number;
    rows: T[];
    total: number;
    error?: string;
  }>();
  const sourceResult = serverResult?.source === dataSource ? serverResult : undefined;
  const [attempt, setAttempt] = React.useState(0);
  const retry = () => setAttempt((current) => current + 1);
  const invalidate = () => setAttempt(attempt + 1);
  return { sourceResult, setServerResult, attempt, retry, invalidate };
}

export function useServerData<T>(
  { sourceResult, setServerResult, attempt }: ReturnType<typeof useServerResult<T>>,
  dataSource: DataSourceFn<T> | undefined,
  modalOpen: boolean,
  query: QueryState,
  updateQuery: (updates: Partial<QueryState>, expectedQuery?: QueryState) => void,
  loadErrorText: string
) {
  const currentResult = sourceResult?.query === query && sourceResult.attempt === attempt
    ? sourceResult
    : undefined;

  useCommitEffect(() => {
    if (!modalOpen || !dataSource) return;
    let active = true;

    const load = async () => {
      try {
        const result = await dataSource(query);
        if (!active) return;

        const lastPage = Math.max(1, Math.ceil(result.total / query.pageSize));
        setServerResult({
          source: dataSource,
          query,
          attempt,
          rows: query.page > lastPage ? [] : result.rows,
          total: result.total,
        });
        if (query.page > lastPage) updateQuery({ page: lastPage }, query);
      } catch (err) {
        if (!active) return;
        setServerResult((previous) => ({
          source: dataSource,
          query,
          attempt,
          rows: [],
          total: previous?.source === dataSource ? previous.total : 0,
          error: err instanceof Error ? err.message || err.name : '',
        }));
      }
    };

    // StrictMode may clean up and replay setup before the request starts.
    queueMicrotask(() => { if (active) void load(); });
    return () => { active = false; };
  }, [dataSource, modalOpen, query, attempt, updateQuery]);

  const loading = Boolean(dataSource && modalOpen && !currentResult);
  const error = dataSource && modalOpen && currentResult?.error !== undefined
    ? currentResult.error || loadErrorText
    : undefined;
  return { currentResult, loading, error };
}
