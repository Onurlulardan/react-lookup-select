import { useCallback } from 'react';
import { canSelectRow, getPageSelection, SelectionManager } from './selection-manager';
import type { SelectionState } from './selection-state';
import { createSelectionState, getPendingIds, getSelectionRows } from './selection-state';
import { canMapSelection, mapSelection } from './selection-output';
import type { SelectionOptions } from './selection-options';
import { useCommittedSelection } from './useCommittedSelection';
import { useDraftSelection } from './useDraftSelection';

export function useSelection<T, R>(
  props: SelectionOptions<T, R>,
  loadedRows: T[] | undefined,
  { modalOpen, openModal, handleModalOpenChange }: {
    modalOpen: boolean;
    openModal: () => void;
    handleModalOpenChange: (open: boolean) => void;
  }
) {
  const { mode = 'single', mapper, selectableRow, returnShape, onChange, onConfirm, onCancel, onSelectionChange } = props;
  const { controlled, committed, committedRows, normalize, setUncontrolled, setProposedRows } =
    useCommittedSelection(props, loadedRows);
  const { draftSelection, draftRows, activeDraft, setDraft } = useDraftSelection(modalOpen, committed, normalize);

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
