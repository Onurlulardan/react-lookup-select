import { useState, useCallback, useMemo, useRef, useEffect, useLayoutEffect } from 'react';
import type { IdText, LookupSelectProps, ReturnShape, RowId, SelectionInputProps, SelectMode, ValueMapper } from './types';
import {
  SelectionManager,
  SelectionState,
  canSelectRow,
  getPageSelection,
  mapReturnValue,
  readRowId,
} from './core';

export type ModalState = 'closed' | 'open';

export const useCommitEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect;

function sameRows<T>(left: T[], right: T[]): boolean {
  return left.length === right.length &&
    left.every((row, index) => Object.is(row, right[index]));
}

function valueInputs<T>(value: T | readonly T[] | null | undefined): T[] {
  if (value == null) return [];
  return isInputArray<T>(value) ? Array.from(value) : [value];
}

function isInputArray<T>(value: T | readonly T[]): value is readonly T[] {
  return Array.isArray(value);
}

function readSelection<T>(props: SelectionInputProps<T>, field: 'value' | 'defaultValue') {
  switch (props.valueFormat) {
    case 'ids':
      return { rows: [], ids: valueInputs<RowId>(props[field]) };
    case 'id-text':
      return { rows: [], ids: valueInputs<IdText>(props[field]).map(({ id }) => id) };
    default:
      return { rows: valueInputs<T>(props[field]), ids: [] };
  }
}

function hydrateIds<T>(
  ids: RowId[],
  mapper: ValueMapper<T>,
  ...knownRows: (readonly T[] | undefined)[]
) {
  const rows: T[] = [];
  const pending: RowId[] = [];
  if (!ids.length) return { rows, pending };

  const byId = new Map<RowId, T>();
  for (const source of knownRows) {
    for (const row of source ?? []) {
      const id = readRowId(row, mapper);
      if (id !== undefined && !byId.has(id)) byId.set(id, row);
    }
  }
  for (const id of ids) {
    const row = byId.get(id);
    if (row === undefined) pending.push(id);
    else rows.push(row);
  }
  return { rows, pending };
}

export function useLookupSelectState<
  T, M extends SelectMode, S extends ReturnShape, R,
>(
  props: LookupSelectProps<T, M, S, R>,
  loadedRows?: T[]
) {
  const {
    mode = 'single',
    mapper,
    selectableRow,
    value,
    onChange,
    open,
    defaultOpen = false,
    onOpenChange,
    onSelectionChange,
    onConfirm,
    onCancel,
    data,
    hydrationRows,
  } = props;

  const [internalModalOpen, setInternalModalOpen] = useState(defaultOpen);
  const modalOpen = open ?? internalModalOpen;
  const handleModalOpenChange = useCallback((next: boolean) => {
    if (open === undefined) setInternalModalOpen(next);
    onOpenChange?.(next);
  }, [open, onOpenChange]);
  const openModal = useCallback(() => handleModalOpenChange(true), [handleModalOpenChange]);

  const [uncontrolled, setUncontrolled] = useState(() => {
    const initial = value === undefined ? readSelection<T>(props, 'defaultValue') : { rows: [], ids: [] };
    const order = new Map<RowId, number>();
    initial.ids.forEach((id, index) => { if (!order.has(id)) order.set(id, index); });
    return { rows: initial.rows, pending: initial.ids, order };
  });
  const [lastControlledRows, setLastControlledRows] = useState<T[]>([]);
  const [proposedRows, setProposedRows] = useState<T[]>([]);
  const controlled = value !== undefined;
  const controlledInput: SelectionInputProps<T> = props;
  const valueFormat = controlledInput.valueFormat;
  const controlledRows = useMemo(() => {
    const input = readSelection<T>(controlledInput, 'value');
    return input.ids.length
      ? hydrateIds(input.ids, mapper, hydrationRows, data, loadedRows, lastControlledRows, proposedRows).rows
      : input.rows;
  }, [value, valueFormat, mapper, hydrationRows, data, loadedRows, lastControlledRows, proposedRows]);

  const hydration = useMemo(() =>
    !controlled && uncontrolled.pending.length > 0
      ? hydrateIds(uncontrolled.pending, mapper, hydrationRows, data, loadedRows)
      : undefined,
    [controlled, uncontrolled.pending, mapper, hydrationRows, data, loadedRows]
  );
  const normalize = useCallback((rows: T[]) => {
    const manager = new SelectionManager(mode, mapper);
    return manager.replaceRows(rows);
  }, [mode, mapper]);
  const uncontrolledInput = hydration?.rows.length
    ? [...uncontrolled.rows, ...hydration.rows]
    : uncontrolled.rows;
  if (hydration?.rows.length && mode === 'multiple') {
    const position = (row: T) => {
      const id = readRowId(row, mapper);
      return id === undefined ? Infinity : uncontrolled.order.get(id) ?? Infinity;
    };
    uncontrolledInput.sort((left, right) => position(left) - position(right));
  }
  const selectedInput = !controlled ? uncontrolledInput
    : sameRows(controlledRows, lastControlledRows) ? lastControlledRows : controlledRows;
  const committed = useMemo(() => normalize(selectedInput), [normalize, selectedInput]);
  const committedRows = useMemo(() => Array.from(committed.selectedRows.values()), [committed]);

  if (controlled && !sameRows(lastControlledRows, committedRows)) {
    setLastControlledRows(committedRows);
  }
  const hydratedDefaults = Boolean(hydration?.rows.length);
  if (!controlled) {
    const pending = mode === 'single' && committedRows.length > 0
      ? []
      : hydration?.pending ?? uncontrolled.pending;
    if (!sameRows(uncontrolled.rows, committedRows) ||
        pending.length !== uncontrolled.pending.length) {
      setUncontrolled({
        rows: committedRows,
        pending,
        order: pending.length ? uncontrolled.order : new Map(),
      });
    }
  }

  const [draft, setDraft] = useState<{
    baseline: T[];
    selection: SelectionState<T>;
    normalize: typeof normalize;
  } | null>(null);
  // Reconcile before rendering children so the first open render sees the committed rows.
  if (modalOpen && !draft) {
    setDraft({ baseline: committedRows, selection: committed, normalize });
  } else if (modalOpen && draft &&
      (draft.normalize !== normalize || !sameRows(draft.baseline, committedRows))) {
    const baselineIds = Array.from(normalize(draft.baseline).selectedIds);
    const committedIds = Array.from(committed.selectedIds);
    // Refresh row payloads and preserve draft edits when a pending default arrives.
    const sameSelection = sameRows(baselineIds, committedIds);
    const preserveDraft = sameSelection || (hydratedDefaults &&
      !sameRows(baselineIds, Array.from(draft.selection.selectedIds)));
    const selection = preserveDraft
      ? normalize(Array.from(draft.selection.selectedRows.values(), (row) => {
          const id = readRowId(row, mapper);
          return (id === undefined ? undefined : committed.selectedRows.get(id)) ?? row;
        }))
      : committed;
    setDraft({ baseline: committedRows, selection, normalize });
  } else if (!modalOpen && draft) {
    setDraft(null);
  }

  const draftSelection = draft?.selection ?? committed;
  const draftRows = useMemo(() => Array.from(draftSelection.selectedRows.values()), [draftSelection]);

  const activeDraft = useRef<SelectionState<T> | null>(null);
  useCommitEffect(() => {
    activeDraft.current = modalOpen ? draftSelection : null;
    return () => { activeDraft.current = null; };
  }, [modalOpen, draftSelection]);

  const updateDraft = (update: (manager: SelectionManager<T>) => SelectionState<T>) => {
    const previous = activeDraft.current;
    if (!previous) return;

    const manager = new SelectionManager(mode, mapper, previous, selectableRow);
    const next = update(manager);
    if (next === previous) return;

    activeDraft.current = next;
    setDraft({ baseline: committedRows, selection: next, normalize });
    onSelectionChange?.(manager.getSelectedRows());
  };

  const isEligible = (row: T) => canSelectRow(row, mapper, selectableRow);
  const isRowSelected = (row: T) => draftSelection.selectedIds.has(mapper.getId(row));
  const toggleRowSelection = (row: T) => updateDraft((manager) => manager.toggleRow(row));
  const togglePageSelection = (rows: T[]) => {
    updateDraft((manager) => {
      const { eligibleRows, checked } = getPageSelection(
        rows,
        (row) => mapper.getId(row),
        isEligible,
        (row) => manager.isRowSelected(row)
      );
      return manager.setRowsSelected(eligibleRows, !checked);
    });
  };
  const clearSelections = () => updateDraft((manager) =>
    manager.getState().selectedIds.size > 0 ? manager.clearSelection() : manager.getState()
  );

  const commitSelection = (rows: T[]) => {
    const mapped = mapReturnValue<T, M, S, R>(rows, props);
    if (!controlled) setUncontrolled({ rows, pending: [], order: new Map() });
    else setProposedRows(rows);
    onChange?.(mapped);
    return mapped;
  };

  const commitFromTrigger = (rows: T[]) => {
    commitSelection(rows);
    onSelectionChange?.(rows);
  };

  const confirmSelection = () => {
    if (!activeDraft.current) return;
    const rows = Array.from(activeDraft.current.selectedRows.values());
    const mapped = commitSelection(rows);
    onConfirm?.(mapped);
    handleModalOpenChange(false);
  };

  const cancelSelection = useCallback(() => {
    if (!activeDraft.current) return;
    activeDraft.current = committed;
    setDraft({ baseline: committedRows, selection: committed, normalize });
    onCancel?.();
    handleModalOpenChange(false);
  }, [committed, committedRows, normalize, onCancel, handleModalOpenChange]);

  return {
    modalOpen,
    openModal,
    committedRows,
    draftRows,
    selectedIds: draftSelection.selectedIds,
    toggleRowSelection,
    togglePageSelection,
    clearSelections,
    isEligible,
    isRowSelected,
    clearCommitted: () => {
      if (committedRows.length > 0) commitFromTrigger([]);
    },
    removeCommitted: (row: T) => {
      const manager = new SelectionManager(mode, mapper, committed);
      if (manager.setRowsSelected([row], false) !== committed) {
        commitFromTrigger(manager.getSelectedRows());
      }
    },
    confirmSelection,
    cancelSelection,
  };
}
