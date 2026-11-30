import { useMemo, useRef, useState } from 'react';
import { useCommitEffect } from '../../shared/hooks/useCommitEffect';
import type { SelectionState } from './selection-state';
import { getSelectionRows } from './selection-state';
import { sameRows, sameSelection } from './selection-equality';

export function useDraftSelection<T>(
  modalOpen: boolean,
  committed: SelectionState<T>,
  normalize: (selection: SelectionState<T>) => SelectionState<T>
) {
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

  return { draftSelection, draftRows, activeDraft, setDraft };
}
