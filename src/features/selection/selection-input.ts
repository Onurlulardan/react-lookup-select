import type { IdText, RowId, SelectionInputProps, SelectMode, ValueMapper } from './selection.types';
import { SelectionManager } from './selection-manager';
import { createSelectionState, isRowId } from './selection-state';
import type { SelectionState } from './selection-state';

function valueInputs<T>(value: T | readonly T[] | null | undefined): T[] {
  if (value == null) return [];
  return isInputArray<T>(value) ? Array.from(value) : [value];
}

function isInputArray<T>(value: T | readonly T[]): value is readonly T[] {
  return Array.isArray(value);
}

export function readSelection<T>(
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
