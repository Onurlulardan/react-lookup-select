import type { SelectionState } from './selection-state';

export function sameRows<T>(left: T[], right: T[]): boolean {
  return left.length === right.length &&
    left.every((row, index) => Object.is(row, right[index]));
}

export function sameSelection<T>(left: SelectionState<T>, right: SelectionState<T>) {
  return sameRows(Array.from(left.selectedIds), Array.from(right.selectedIds)) &&
    Array.from(left.selectedIds).every((id) =>
      Object.is(left.selectedRows.get(id), right.selectedRows.get(id)) &&
      left.selectedText?.get(id) === right.selectedText?.get(id)
    );
}
