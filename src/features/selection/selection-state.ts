import type { RowId, ValueMapper } from './selection.types';


/**
 * Selection state - Set<rowId> + Map<rowId, row> for fast access
 */
export interface SelectionState<T> {
  selectedIds: Set<RowId>;
  selectedRows: Map<RowId, T>;
  /** Supplied id-text payloads, retained independently of domain rows. */
  selectedText?: Map<RowId, string>;
}

/**
 * Selection state creator
 */
export function createSelectionState<T>(): SelectionState<T> {
  return {
    selectedIds: new Set<string | number>(),
    selectedRows: new Map<string | number, T>(),
  };
}

export function getSelectionRows<T>(state: SelectionState<T>): T[] {
  const rows: T[] = [];
  for (const id of state.selectedIds) {
    const row = state.selectedRows.get(id);
    if (row !== undefined) rows.push(row);
  }
  return rows;
}

export function getPendingIds<T>(state: SelectionState<T>): RowId[] {
  return Array.from(state.selectedIds).filter((id) => !state.selectedRows.has(id));
}

export function isRowId(value: unknown): value is RowId {
  return typeof value === 'string' || typeof value === 'number';
}

export function readRowId<T>(row: T, mapper: ValueMapper<T>): RowId | undefined {
  try {
    const id = mapper.getId(row);
    return isRowId(id) ? id : undefined;
  } catch {
    return undefined;
  }
}
