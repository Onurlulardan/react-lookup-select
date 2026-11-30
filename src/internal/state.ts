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

function getMappedId(value: unknown): string | number | undefined {
  if (typeof value === 'object' && value !== null &&
      'id' in value && isId(value.id) && 'text' in value &&
      typeof value.text === 'string' && Object.keys(value).length === 2) {
    return value.id;
  }
}

function resolveValue<T>(
  value: T | T[] | null | undefined,
  mapper: ValueMapper<T>,
  resolveMappedPair: boolean,
  ...knownRows: (T[] | undefined)[]
): T[] {
  const inputs: T[] = value == null ? [] : Array.isArray(value) ? value : [value];
  let rowsById: Map<string | number, T> | undefined;

  return inputs.flatMap((row) => {
    if (row == null) return [];

    // The standard mapped pair must resolve to a real row before reaching a mapper.
    const mappedId = resolveMappedPair ? getMappedId(row) : undefined;
    const lookupId = mappedId ?? (isId(row) ? row : undefined);
    if (lookupId !== undefined) {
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
      if (known !== undefined) return [known];
      if (mappedId !== undefined) return [];
    }

    // Other values follow the public full-row input contract.
    return readRowId(row, mapper) === undefined ? [] : [row];
  });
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

  const [internalRows, setInternalRows] = useState(() =>
    value === undefined
      ? resolveValue(defaultValue, mapper, returnShape === 'id-text', data)
      : []
  );
  const [lastControlledRows, setLastControlledRows] = useState<T[]>([]);
  const [proposedRows, setProposedRows] = useState<T[]>([]);
  const controlled = value !== undefined;
  const controlledRows = useMemo(() =>
    resolveValue(value, mapper, returnShape === 'id-text', data, lastControlledRows, proposedRows, loadedRows),
    [value, mapper, returnShape, data, lastControlledRows, proposedRows, loadedRows]
  );

  const normalize = useCallback((rows: T[]) => {
    const manager = new SelectionManager(mode, mapper);
    return manager.replaceRows(rows);
  }, [mode, mapper]);
  const selectedInput = !controlled ? internalRows
    : sameRows(controlledRows, lastControlledRows) ? lastControlledRows : controlledRows;
  const committed = useMemo(() => normalize(selectedInput), [normalize, selectedInput]);
  const committedRows = useMemo(() => Array.from(committed.selectedRows.values()), [committed]);

  if (controlled && !sameRows(lastControlledRows, committedRows)) {
    setLastControlledRows(committedRows);
  }
  if (!controlled && !sameRows(internalRows, committedRows)) {
    setInternalRows(committedRows);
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
    // Refresh row payloads when the parent supplies new objects for the same selection.
    const sameSelection = sameRows(baselineIds, committedIds);
    const selection = sameSelection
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
    if (!controlled) setInternalRows(rows);
    else setProposedRows(rows);
    onChange?.(mapped);
    return mapped;
  };

  const confirmSelection = () => {
    if (!activeDraft.current) return;
    const rows = Array.from(activeDraft.current.selectedRows.values());
    onConfirm?.(commitSelection(rows));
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
    clearCommitted: () => committedRows.length > 0 && commitSelection([]),
    removeCommitted: (row: T) => {
      const manager = new SelectionManager(mode, mapper, committed);
      if (manager.setRowsSelected([row], false) !== committed) {
        commitSelection(manager.getSelectedRows());
      }
    },
    confirmSelection,
    cancelSelection,
  };
}
