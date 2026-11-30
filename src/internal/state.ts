import { useState, useCallback, useMemo, useRef, useEffect, useLayoutEffect } from 'react';
import { LookupSelectProps, ValueMapper } from './types';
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

function isId(value: unknown): value is string | number {
  return typeof value === 'string' || typeof value === 'number';
}

function isLegacyPair(value: unknown): value is { id: string | number; text: string } {
  if (typeof value !== 'object' || value === null) return false;
  const prototype = Object.getPrototypeOf(value);
  return (prototype === Object.prototype || prototype === null) &&
    'id' in value && isId(value.id) &&
    'text' in value && typeof value.text === 'string' &&
    Reflect.ownKeys(value).every((key) => key === 'id' || key === 'text');
}

function readRowText<T>(row: T, mapper: ValueMapper<T>): string | undefined {
  try {
    const text = mapper.getText(row);
    return typeof text === 'string' ? text : undefined;
  } catch {
    return undefined;
  }
}

function valueInputs<T>(value: T | T[] | null | undefined): T[] {
  return value == null ? [] : Array.isArray(value) ? value : [value];
}

function resolveValues<T>(
  inputs: T[],
  mapper: ValueMapper<T>,
  resolveMappedPair: boolean,
  ...knownRows: (T[] | undefined)[]
) {
  const resolved: T[] = [];
  const pending: T[] = [];
  let rowsById: Map<string | number, T> | undefined;

  for (const row of inputs) {
    if (row == null) continue;
    const pair = resolveMappedPair && isLegacyPair(row) ? row : undefined;
    const lookupId = pair?.id ?? (isId(row) ? row : undefined);

    if (lookupId === undefined) {
      if (readRowId(row, mapper) !== undefined) resolved.push(row);
      continue;
    }

    const rowId = readRowId(row, mapper);
    // A bare pair that maps back to itself is indistinguishable from a full row.
    // Keep the supplied payload in that case. Other pairs need a known row.
    if (pair && Object.is(rowId, pair.id) && readRowText(row, mapper) === pair.text) {
      resolved.push(row);
      continue;
    }

    if (!rowsById) {
      rowsById = new Map();
      for (const rows of knownRows) {
        for (const known of rows ?? []) {
          const id = readRowId(known, mapper);
          if (id !== undefined && !rowsById.has(id)) rowsById.set(id, known);
        }
      }
    }
    const known = rowsById.get(lookupId);
    if (known !== undefined) {
      resolved.push(known);
    } else if (!pair && rowId !== undefined && readRowText(row, mapper) !== undefined) {
      resolved.push(row);
    } else {
      pending.push(row);
    }
  }
  return { resolved, pending };
}

export function useLookupSelectState<T>(
  props: LookupSelectProps<T>,
  loadedRows?: T[]
) {
  const {
    mode = 'single',
    mapper,
    selectableRow,
    returnShape = 'id-text',
    returnMap,
    value,
    defaultValue,
    onChange,
    open,
    defaultOpen = false,
    onOpenChange,
    onSelectionChange,
    onConfirm,
    onCancel,
    data,
  } = props;

  const [internalModalOpen, setInternalModalOpen] = useState(defaultOpen);
  const modalOpen = open ?? internalModalOpen;
  const handleModalOpenChange = useCallback((next: boolean) => {
    if (open === undefined) setInternalModalOpen(next);
    onOpenChange?.(next);
  }, [open, onOpenChange]);
  const openModal = useCallback(() => handleModalOpenChange(true), [handleModalOpenChange]);

  const [uncontrolled, setUncontrolled] = useState<{
    rows: T[];
    pending: T[];
    resolveMappedPair: boolean;
  }>(() => ({
    rows: [],
    pending: value === undefined ? valueInputs(defaultValue).slice() : [],
    resolveMappedPair: returnShape === 'id-text',
  }));
  const [lastControlledRows, setLastControlledRows] = useState<T[]>([]);
  const [proposedRows, setProposedRows] = useState<T[]>([]);
  const controlled = value !== undefined;
  const controlledRows = useMemo(() =>
    resolveValues(
      valueInputs(value), mapper, returnShape === 'id-text',
      data, loadedRows, lastControlledRows, proposedRows
    ).resolved,
    [value, mapper, returnShape, data, lastControlledRows, proposedRows, loadedRows]
  );

  const hydration = useMemo(() =>
    !controlled && uncontrolled.pending.length > 0
      ? resolveValues(uncontrolled.pending, mapper, uncontrolled.resolveMappedPair, data, loadedRows)
      : undefined,
    [controlled, uncontrolled.pending, uncontrolled.resolveMappedPair, mapper, data, loadedRows]
  );
  const normalize = useCallback((rows: T[]) => {
    const manager = new SelectionManager(mode, mapper);
    return manager.replaceRows(rows);
  }, [mode, mapper]);
  const uncontrolledInput = hydration?.resolved.length
    ? [...uncontrolled.rows, ...hydration.resolved]
    : uncontrolled.rows;
  const selectedInput = !controlled ? uncontrolledInput
    : sameRows(controlledRows, lastControlledRows) ? lastControlledRows : controlledRows;
  const committed = useMemo(() => normalize(selectedInput), [normalize, selectedInput]);
  const committedRows = useMemo(() => Array.from(committed.selectedRows.values()), [committed]);

  if (controlled && !sameRows(lastControlledRows, committedRows)) {
    setLastControlledRows(committedRows);
  }
  const hydratedDefaults = Boolean(hydration?.resolved.length);
  if (!controlled) {
    const pending = mode === 'single' && committedRows.length > 0
      ? []
      : hydration?.pending ?? uncontrolled.pending;
    if (!sameRows(uncontrolled.rows, committedRows) ||
        pending.length !== uncontrolled.pending.length) {
      setUncontrolled({ ...uncontrolled, rows: committedRows, pending });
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
    const mapped = mapReturnValue(rows, { mode, mapper, returnShape, returnMap });
    if (!controlled) setUncontrolled({ ...uncontrolled, rows, pending: [] });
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
