import type { ValueMapper } from './selection.types';
import { getPendingIds, readRowId } from './selection-state';
import type { SelectionState } from './selection-state';

export function hydrateSelection<T>(
  selection: SelectionState<T>, mapper: ValueMapper<T>, ...sources: (readonly T[] | undefined)[]
): SelectionState<T> {
  const pending = new Set(getPendingIds(selection));
  if (!pending.size) return selection;
  const selectedRows = new Map(selection.selectedRows);
  for (const source of sources) {
    for (const row of source ?? []) {
      const id = readRowId(row, mapper);
      if (id !== undefined && pending.delete(id)) selectedRows.set(id, row);
      if (!pending.size) return { ...selection, selectedRows };
    }
  }
  return selectedRows.size === selection.selectedRows.size ? selection : { ...selection, selectedRows };
}
