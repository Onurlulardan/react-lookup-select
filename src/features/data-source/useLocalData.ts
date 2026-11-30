import React from 'react';
import type { ColumnDef } from '../grid';
import type { QueryState } from '../query';
import { sortRows } from './sort-rows';

export function useLocalData<T>(
  data: T[] | undefined,
  columns: ColumnDef<T>[],
  effectiveSearch: string,
  { sortBy, sortDir }: QueryState,
  remote: boolean
) {
  return React.useMemo(() => {
    if (remote) return [];
    if (!data) return [];

    const search = effectiveSearch.toLowerCase();
    const filtered = search ? data.filter((row) => columns.some((column) =>
      row[column.key as keyof T]?.toString().toLowerCase().includes(search)
    )) : data;
    const sortColumn = columns.find((column) => column.sortable && String(column.key) === sortBy);
    return sortColumn && sortDir ? sortRows(filtered, sortColumn, sortDir) : filtered;
  }, [remote, data, effectiveSearch, columns, sortBy, sortDir]);
}
