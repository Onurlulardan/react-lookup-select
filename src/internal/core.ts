import type {
  IdText,
  ColumnDef,
  QueryState,
  ReturnMap,
  ReturnShape,
  RowId,
  SelectionOutput,
  SelectMode,
  ValueMapper,
} from './types';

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

/**
 * Headless core logic - selection state, query state, mapping and return value generation
 */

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

export function canMapSelection<T>(state: SelectionState<T>, shape: ReturnShape | undefined): boolean {
  return getPendingIds(state).every((id) =>
    (shape === undefined || shape === 'id-text') && state.selectedText?.has(id)
  );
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

/**
 * Query state creator - with default values
 */
export function createQueryState(pageSize: number = 20): QueryState {
  return {
    page: 1,
    pageSize,
    search: undefined,
    sortBy: undefined,
    sortDir: undefined,
  };
}

/**
 * Query state update functions
 */
export class QueryManager {
  private state: QueryState;

  constructor(initialState?: Partial<QueryState>) {
    this.state = { ...createQueryState(), ...initialState };
  }

  /**
   * Update search term - returns to page 1
   */
  updateSearch(search: string): QueryState {
    this.state = { ...this.state, search, page: 1 };
    return this.state;
  }

  /**
   * Update pagination
   */
  updatePage(page: number): QueryState {
    this.state = { ...this.state, page };
    return this.state;
  }

  /**
   * Update sorting - returns to page 1
   */
  updateSort(sortBy: string, sortDir: 'asc' | 'desc'): QueryState {
    this.state = { ...this.state, sortBy, sortDir, page: 1 };
    return this.state;
  }

  /**
   * Update page size - returns to page 1
   */
  updatePageSize(pageSize: number): QueryState {
    this.state = { ...this.state, pageSize, page: 1 };
    return this.state;
  }

  /**
   * Get current state
   */
  getState(): QueryState {
    return this.state;
  }
}

/**
 * Return value generation - project.md Section 4 logic
 */
type ReturnOptions<T, M extends SelectMode, S extends ReturnShape, R> = {
  mode?: M;
  returnShape?: S;
  returnMap?: ReturnMap<T, R>;
  mapper: ValueMapper<T>;
};

export function mapSelection<T, R>(
  state: SelectionState<T>,
  props: ReturnOptions<T, SelectMode, ReturnShape, R>
): SelectionOutput<T, SelectMode, ReturnShape, R> {
  if (!getPendingIds(state).length) return mapReturnValue(getSelectionRows(state), props);
  if (!canMapSelection(state, props.returnShape)) {
    throw new Error('Selection cannot be mapped until the pending records are hydrated.');
  }
  const { mapper, mode = 'single' } = props;
  const pairs: IdText[] = [];
  for (const id of state.selectedIds) {
    const row = state.selectedRows.get(id);
    const suppliedText = state.selectedText?.get(id);
    if (row !== undefined) pairs.push({ id, text: mapper.getText(row) });
    else if (suppliedText !== undefined) pairs.push({ id, text: suppliedText });
  }
  return mode === 'single' ? pairs[0] ?? null : pairs;
}

export function mapReturnValue<
  T, M extends SelectMode = 'single', S extends ReturnShape = 'id-text', R = unknown,
>(selectedRows: T[], props: ReturnOptions<T, M, S, R>): SelectionOutput<T, M, S, R>;
export function mapReturnValue<T, R>(
  selectedRows: T[], props: ReturnOptions<T, SelectMode, ReturnShape, R>
) {
  const { returnShape = 'id-text', returnMap, mapper, mode = 'single' } = props;

  if (selectedRows.length === 0) {
    return mode === 'single' ? null : [];
  }

  let mappedValues: T[] | IdText[] | R[];

  switch (returnShape) {
    case 'id-text':
      // returnShape = 'id-text' → Single: { id, text } | Multiple: { id, text }[]
      mappedValues = selectedRows.map((row) => ({
        id: mapper.getId(row),
        text: mapper.getText(row),
      }));
      break;
    case 'row':
      // returnShape = 'row' → Single: T | Multiple: T[]
      mappedValues = selectedRows;
      break;
    case 'custom':
      // returnShape = 'custom' → returnMap.map(row) result
      if (!returnMap) {
        throw new Error('returnMap is required when returnShape is "custom"');
      }
      mappedValues = selectedRows.map((row) => returnMap.map(row));
      break;
    default:
      throw new Error(`Unknown returnShape: ${returnShape}`);
  }

  return mode === 'single' ? mappedValues[0] : mappedValues;
}
