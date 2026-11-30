import type { IdText, ReturnMap, ReturnShape, SelectionOutput, SelectMode, ValueMapper } from './selection.types';
import type { SelectionState } from './selection-state';
import { getPendingIds, getSelectionRows } from './selection-state';

export function canMapSelection<T>(state: SelectionState<T>, shape: ReturnShape | undefined): boolean {
  return getPendingIds(state).every((id) =>
    (shape === undefined || shape === 'id-text') && state.selectedText?.has(id)
  );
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
