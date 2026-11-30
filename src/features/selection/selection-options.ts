import type { ReturnMap, ReturnShape, RuntimeOutputCallback, SelectionInputProps, SelectMode, ValueMapper } from './selection.types';

export type SelectionOptions<T, R> = SelectionInputProps<T> & {
  mode?: SelectMode;
  mapper: ValueMapper<T>;
  selectableRow?: (row: T) => boolean;
  returnShape?: ReturnShape;
  returnMap?: ReturnMap<T, R>;
  onChange?: RuntimeOutputCallback<T, R>;
  onConfirm?: RuntimeOutputCallback<T, R>;
  onCancel?: () => void;
  onSelectionChange?: (rows: T[]) => void;
  data?: T[];
  hydrationRows?: readonly T[];
};
