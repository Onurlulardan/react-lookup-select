export type RowId = string | number;
export type IdText = { id: RowId; text: string };

/**
 * Selection mode: single or multiple
 */
export type SelectMode = 'single' | 'multiple';

/**
 * Value mapping functions
 * @template T - Data type
 */
export type ValueMapper<T> = {
  /** ID getter function */
  getId: (row: T) => RowId;
  /** Text getter function - e.g: (r) => `${r.name} ${r.surname}` */
  getText: (row: T) => string;
  /** Optional: disable check */
  getDisabled?: (row: T) => boolean;
};


/**
 * Return value shape
 */
export type ReturnShape = 'id-text' | 'row' | 'custom';

/**
 * Custom return value mapping
 * @template T - Data type
 */
export type ReturnMap<T, R = unknown> = {
  /** Custom mapping function - e.g: (r) => ({ id: r.userId, label: `${r.name} ${r.surname}` }) */
  map: (row: T) => R;
};

type SelectionItem<T, S extends ReturnShape, R> =
  S extends 'row' ? T : S extends 'custom' ? R : IdText;

export type SelectionOutput<
  T, M extends SelectMode = 'single', S extends ReturnShape = 'id-text', R = unknown,
> = S extends ReturnShape
  ? M extends 'multiple' ? SelectionItem<T, S, R>[] : SelectionItem<T, S, R> | null
  : never;

export type ValueFormat = 'rows' | 'ids' | 'id-text';

type ValueInputs<V> = {
  /** Scalar or ordered list in either mode. First unique identity wins in single mode. */
  value?: V | readonly V[] | null;
  /** Same normalization as value, read only at initialization. */
  defaultValue?: V | readonly V[] | null;
};

/**
 * Applies to value and defaultValue independently of returnShape.
 * Use id-text to feed IdText output back into value, and rows to feed row output back.
 * Custom projections require the consumer to retain rows or lookup identities separately.
 */
export type SelectionInputProps<T> =
  | ({ valueFormat?: 'rows' } & ValueInputs<T>)
  | ({ valueFormat: 'ids' } & ValueInputs<RowId>)
  | ({ valueFormat: 'id-text' } & ValueInputs<IdText>);

/** Omitted mode and returnShape default to single and id-text. */
export type OutputProps<T, M extends SelectMode, S extends ReturnShape, R> = {
  mode?: M;
  returnShape?: S;
  returnMap?: ReturnMap<T, R>;
  onChange?: (value: SelectionOutput<NoInfer<T>, NoInfer<M>, NoInfer<S>, NoInfer<R>>) => void;
  onConfirm?: (value: SelectionOutput<NoInfer<T>, NoInfer<M>, NoInfer<S>, NoInfer<R>>) => void;
} & ('single' extends M ? unknown : { mode: M })
  & ('custom' extends S
    ? { returnShape: S; returnMap: ReturnMap<T, R> }
    : { returnMap?: never } & ('id-text' extends S ? unknown : { returnShape: S }));


// Only the implementation sees the aggregate output. Public overloads enforce
// the callback and discriminator pairing before the implementation dispatches.
export type RuntimeOutputCallback<T, R> = {
  callback(value: SelectionOutput<T, SelectMode, ReturnShape, R>): void;
}['callback'];
