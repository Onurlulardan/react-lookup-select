import { useCallback, useMemo, useState } from 'react';
import { createSelectionState, getSelectionRows, readRowId } from './selection-state';
import type { SelectionState } from './selection-state';
import { readSelection } from './selection-input';
import { hydrateSelection } from './selection-hydration';
import { sameRows, sameSelection } from './selection-equality';
import type { SelectionOptions } from './selection-options';

export function useCommittedSelection<T, R>(props: SelectionOptions<T, R>, loadedRows?: T[]) {
  const { mode = 'single', mapper, value, data, hydrationRows } = props;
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

  return { controlled, committed, committedRows, normalize, setUncontrolled, setProposedRows };
}
