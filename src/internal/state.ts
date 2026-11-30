import { useState, useCallback, useMemo, useRef, useEffect, useLayoutEffect } from 'react';
import type { IdText, LookupSelectRuntimeProps, RowId, SelectionInputProps, SelectMode, ValueMapper } from './types';
import {
  SelectionManager,
  SelectionState,
  canSelectRow,
  getPageSelection,
  canMapSelection,
  createSelectionState,
  getPendingIds,
  getSelectionRows,
  isRowId,
  mapSelection,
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

function readSelection<T>(
  props: SelectionInputProps<T>, field: 'value' | 'defaultValue', mode: SelectMode, mapper: ValueMapper<T>
): SelectionState<T> {
  if (props.valueFormat !== 'ids' && props.valueFormat !== 'id-text') {
    return new SelectionManager(mode, mapper).replaceRows(valueInputs<T>(props[field]), () => {
      throw new TypeError(`${field} must contain rows with valid mapper IDs. Set valueFormat for IDs or id-text input.`);
    });
  }
  const pairs = props.valueFormat === 'id-text' ? valueInputs<IdText>(props[field]) : [];
  if (pairs.some((pair) => !pair || !isRowId(pair.id) || typeof pair.text !== 'string')) {
    throw new TypeError(`${field} must contain IdText pairs when valueFormat is "id-text".`);
  }
  const ids = props.valueFormat === 'ids' ? valueInputs<RowId>(props[field]) : pairs.map(({ id }) => id);
  const state = createSelectionState<T>();
  for (const id of ids) {
    if (!isRowId(id)) throw new TypeError(`${field} must contain string or number IDs when valueFormat is "ids".`);
    state.selectedIds.add(id);
    if (mode === 'single') break;
  }
  if (pairs.length) {
    state.selectedText = new Map();
    for (const { id, text } of pairs) {
      if (state.selectedIds.has(id) && !state.selectedText.has(id)) state.selectedText.set(id, text);
    }
  }
  return state;
}

function hydrateSelection<T>(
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

function sameSelection<T>(left: SelectionState<T>, right: SelectionState<T>) {
  return sameRows(Array.from(left.selectedIds), Array.from(right.selectedIds)) &&
    Array.from(left.selectedIds).every((id) =>
      Object.is(left.selectedRows.get(id), right.selectedRows.get(id)) &&
      left.selectedText?.get(id) === right.selectedText?.get(id)
    );
}

export function useLookupSelectState<T, R>(
  props: LookupSelectRuntimeProps<T, R>,
  loadedRows?: T[]
) {
  const {
    mode = 'single',
    mapper,
    selectableRow,
    value,
    returnShape,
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

  const [uncontrolled, setUncontrolled] = useState(() =>
    value === undefined ? readSelection(props, 'defaultValue', mode, mapper) : createSelectionState<T>()
  );
  const [lastControlledRows, setLastControlledRows] = useState<T[]>([]);
  const [proposedRows, setProposedRows] = useState<T[]>([]);
  const controlled = value !== undefined;
  const valueFormat = props.valueFormat;
  const controlledSelection = useMemo(() => hydrateSelection(
    readSelection(props, 'value', mode, mapper),
    mapper, hydrationRows, data, loadedRows, lastControlledRows, proposedRows
  ), [value, valueFormat, mode, mapper, hydrationRows, data, loadedRows, lastControlledRows, proposedRows]);

  const normalize = useCallback((selection: SelectionState<T>) => {
    const next = createSelectionState<T>();
    for (const id of selection.selectedIds) {
      const row = selection.selectedRows.get(id);
      const nextId = row === undefined ? id : readRowId(row, mapper);
      if (nextId === undefined || next.selectedIds.has(nextId)) continue;
      next.selectedIds.add(nextId);
      if (row !== undefined) next.selectedRows.set(nextId, row);
      const text = selection.selectedText?.get(id);
      if (text !== undefined) (next.selectedText ??= new Map()).set(nextId, text);
      if (mode === 'single') break;
    }
    return next;
  }, [mode, mapper]);
  const uncontrolledSelection = useMemo(() => controlled ? uncontrolled : hydrateSelection(
    normalize(uncontrolled), mapper, hydrationRows, data, loadedRows
  ), [controlled, uncontrolled, normalize, mapper, hydrationRows, data, loadedRows]);
  const committed = controlled ? controlledSelection : uncontrolledSelection;
  const committedRows = useMemo(() => getSelectionRows(committed), [committed]);

  if (controlled && !sameRows(lastControlledRows, committedRows)) {
    setLastControlledRows(committedRows);
  }
  if (!controlled && !sameSelection(uncontrolled, committed)) setUncontrolled(committed);

  const [draft, setDraft] = useState<{
    baseline: SelectionState<T>;
    selection: SelectionState<T>;
    normalize: typeof normalize;
  } | null>(null);
  if (modalOpen && !draft) {
    setDraft({ baseline: committed, selection: committed, normalize });
  } else if (modalOpen && draft &&
      (draft.normalize !== normalize || !sameSelection(draft.baseline, committed))) {
    const baseline = draft.normalize === normalize ? draft.baseline : normalize(draft.baseline);
    const sameIds = sameRows(Array.from(baseline.selectedIds), Array.from(committed.selectedIds));
    const selection = sameIds ? normalize(draft.selection) : committed;
    if (sameIds) {
      // Incoming payloads hydrate only identities that still belong to the draft.
      for (const id of selection.selectedIds) {
        const row = committed.selectedRows.get(id);
        if (row !== undefined) selection.selectedRows.set(id, row);
        if (committed.selectedIds.has(id)) {
          const text = committed.selectedText?.get(id);
          if (text === undefined) selection.selectedText?.delete(id);
          else (selection.selectedText ??= new Map()).set(id, text);
        }
      }
    }
    setDraft({ baseline: committed, selection, normalize });
  } else if (!modalOpen && draft) {
    setDraft(null);
  }

  const draftSelection = draft?.selection ?? committed;
  const draftRows = useMemo(() => getSelectionRows(draftSelection), [draftSelection]);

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
    setDraft({ baseline: committed, selection: next, normalize });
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

  const commitSelection = (selection: SelectionState<T>) => {
    const mapped = mapSelection(selection, props);
    if (!controlled) setUncontrolled(selection);
    else setProposedRows(getSelectionRows(selection));
    onChange?.(mapped);
    return mapped;
  };

  const commitFromTrigger = (selection: SelectionState<T>) => {
    if (!canMapSelection(selection, returnShape)) return;
    commitSelection(selection);
    onSelectionChange?.(getSelectionRows(selection));
  };

  const confirmSelection = () => {
    const selection = activeDraft.current;
    if (!selection || !canMapSelection(selection, returnShape)) return;
    const mapped = commitSelection(selection);
    onConfirm?.(mapped);
    handleModalOpenChange(false);
  };

  const cancelSelection = useCallback(() => {
    if (!activeDraft.current) return;
    activeDraft.current = committed;
    setDraft({ baseline: committed, selection: committed, normalize });
    onCancel?.();
    handleModalOpenChange(false);
  }, [committed, normalize, onCancel, handleModalOpenChange]);

  return {
    modalOpen,
    openModal,
    committedRows,
    draftRows,
    committedCount: committed.selectedIds.size,
    committedPendingCount: getPendingIds(committed).length,
    draftCount: draftSelection.selectedIds.size,
    pendingSelectedIds: getPendingIds(draftSelection),
    canConfirm: canMapSelection(draftSelection, returnShape),
    canRemoveCommitted: canMapSelection(committed, returnShape),
    selectedIds: draftSelection.selectedIds,
    toggleRowSelection,
    togglePageSelection,
    clearSelections,
    clearPendingSelections: () => updateDraft((manager) => manager.clearPending()),
    isEligible,
    isRowSelected,
    clearCommitted: () => {
      if (committed.selectedIds.size > 0) commitFromTrigger(createSelectionState<T>());
    },
    removeCommitted: (row: T) => {
      const manager = new SelectionManager(mode, mapper, committed);
      if (manager.setRowsSelected([row], false) !== committed) {
        commitFromTrigger(manager.getState());
      }
    },
    confirmSelection,
    cancelSelection,
  };
}
