import type { SelectMode, ValueMapper } from './selection.types';
import { createSelectionState, getPendingIds, getSelectionRows, readRowId } from './selection-state';
import type { SelectionState } from './selection-state';

export function canSelectRow<T>(
  row: T,
  mapper: ValueMapper<T>,
  selectableRow?: (row: T) => boolean
): boolean {
  return !mapper.getDisabled?.(row) && (selectableRow?.(row) ?? true);
}

export function getPageSelection<T>(
  rows: T[],
  getId: ValueMapper<T>['getId'],
  isEligible: (row: T) => boolean,
  isSelected: (row: T) => boolean
) {
  const seen = new Set<string | number>();
  const eligibleRows = rows.filter((row) => {
    const id = getId(row);
    if (seen.has(id) || !isEligible(row)) return false;
    seen.add(id);
    return true;
  });
  const selectedCount = eligibleRows.filter(isSelected).length;
  return {
    eligibleRows,
    checked: selectedCount > 0 && selectedCount === eligibleRows.length,
    indeterminate: selectedCount > 0 && selectedCount < eligibleRows.length,
  };
}

/**
 * Selection state update functions
 */
export class SelectionManager<T> {
  private state: SelectionState<T>;

  constructor(
    private readonly mode: SelectMode,
    private readonly mapper: ValueMapper<T>,
    initialState?: SelectionState<T>,
    private readonly selectableRow?: (row: T) => boolean
  ) {
    this.state = initialState || createSelectionState<T>();
  }

  // Restore authoritative rows, including selections that are now disabled.
  replaceRows(rows: T[], onInvalidId?: () => never): SelectionState<T> {
    const next = createSelectionState<T>();
    for (const row of rows) {
      const id = readRowId(row, this.mapper);
      if (id === undefined) {
        onInvalidId?.();
        continue;
      }
      if (next.selectedIds.has(id)) continue;
      next.selectedIds.add(id);
      next.selectedRows.set(id, row);
      if (this.mode === 'single') break;
    }
    this.state = next;
    return next;
  }

  setRowsSelected(rows: T[], selected: boolean): SelectionState<T> {
    let next = this.state;
    for (const row of rows) {
      const id = this.mapper.getId(row);
      if (next.selectedIds.has(id) === selected) continue;
      if (selected && !canSelectRow(row, this.mapper, this.selectableRow)) continue;

      if (next === this.state) {
        next = {
          selectedIds: new Set(this.state.selectedIds),
          selectedRows: new Map(this.state.selectedRows),
          ...(this.state.selectedText && { selectedText: new Map(this.state.selectedText) }),
        };
      }

      if (selected) {
        if (this.mode === 'single') {
          next.selectedIds.clear();
          next.selectedRows.clear();
          next.selectedText?.clear();
        }
        next.selectedIds.add(id);
        next.selectedRows.set(id, row);
        if (this.mode === 'single') break;
      } else {
        next.selectedIds.delete(id);
        next.selectedRows.delete(id);
        next.selectedText?.delete(id);
      }
    }

    this.state = next;
    return next;
  }

  toggleRow(row: T): SelectionState<T> {
    return this.setRowsSelected([row], !this.isRowSelected(row));
  }

  clearPending(): SelectionState<T> {
    const pending = getPendingIds(this.state);
    if (pending.length === 0) return this.state;
    const selectedIds = new Set(this.state.selectedIds);
    const selectedText = this.state.selectedText && new Map(this.state.selectedText);
    for (const id of pending) {
      selectedIds.delete(id);
      selectedText?.delete(id);
    }
    this.state = { ...this.state, selectedIds, selectedText };
    return this.state;
  }

  /**
   * Return selected rows as array
   */
  getSelectedRows(): T[] {
    return getSelectionRows(this.state);
  }

  /**
   * Check if row is selected
   */
  isRowSelected(row: T): boolean {
    const id = this.mapper.getId(row);
    return this.state.selectedIds.has(id);
  }

  /**
   * Clear all selections
   */
  clearSelection(): SelectionState<T> {
    this.state = createSelectionState<T>();
    return this.state;
  }

  /**
   * Get current state
   */
  getState(): SelectionState<T> {
    return this.state;
  }
}
