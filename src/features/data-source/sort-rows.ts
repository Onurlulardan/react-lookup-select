import type { ColumnDef } from '../grid';

type SortValue = string | number | boolean;

function sortValue(value: unknown): SortValue | undefined {
  if (typeof value === 'string' || typeof value === 'boolean') return value;
  if (typeof value === 'number' && !Number.isNaN(value)) return value;
}

export function sortRows<T>(rows: T[], column: ColumnDef<T>, direction: 'asc' | 'desc'): T[] {
  return rows.map((row) => ({ row, value: sortValue(row[column.key as keyof T]) }))
    .sort(({ value: left }, { value: right }) => {
      if (left === right) return 0;
      if (left === undefined) return 1;
      if (right === undefined) return -1;
      // Order mixed primitive types deterministically and keep missing values last.
      let order: number;
      if (typeof left === 'number' && typeof right === 'number') order = left < right ? -1 : 1;
      else if (typeof left === 'string' && typeof right === 'string') order = left < right ? -1 : 1;
      else if (typeof left === 'boolean' && typeof right === 'boolean') order = left ? 1 : -1;
      else order = typeof left < typeof right ? -1 : 1;
      return direction === 'desc' ? -order : order;
    })
    .map(({ row }) => row);
}
