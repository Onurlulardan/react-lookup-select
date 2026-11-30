import type { CSSProperties, ReactNode } from 'react';

export type RowId = string | number;
export type IdText = { id: RowId; text: string };

/**
 * Selection mode: single or multiple
 */
export type SelectMode = 'single' | 'multiple';

/**
 * Theme types
 */
export type Theme = 'default' | 'dark' | 'minimal' | 'compact';

/**
 * Size variants
 */
export type Size = 'small' | 'medium' | 'large';

/**
 * Grid column definition
 * @template T - Data type
 */
export type ColumnDef<T> = {
  /** Data field (string is also supported) */
  key: keyof T | string;
  /** Column title */
  title: string;
  /** Optional width */
  width?: number | string;
  /** Can trigger server/client sort */
  sortable?: boolean;
  /** Custom cell render function */
  render?: (row: T, index: number) => ReactNode;
};

/**
 * Query state - pagination, search and sorting information
 */
export type QueryState = {
  /** Page number */
  page: number;
  /** Page size */
  pageSize: number;
  /** Search text */
  search?: string;
  /** Sort column */
  sortBy?: string;
  /** Sort direction */
  sortDir?: 'asc' | 'desc';
};

/**
 * DataSource function return result
 * @template T - Data type
 */
export type DataSourceResult<T> = {
  /** Row data */
  rows: T[];
  /** Total record count */
  total: number;
};

/**
 * Server-side data source function
 * @template T - Data type
 */
export type DataSourceFn<T> = (q: QueryState) => Promise<DataSourceResult<T>>;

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
 * Virtualization configuration
 */
export type VirtualizationConfig = {
  /** Is virtualization active? */
  enabled: boolean;
  /** Fixed row height (px) */
  rowHeight: number;
  /** Number of extra rows to render outside visible area */
  overscan: number;
  /** Container height (px) */
  containerHeight: number;
  /** Virtualization threshold - activates with more items than this number */
  threshold: number;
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

/**
 * i18n text translations - Comprehensive multilingual support
 */
export type i18nStrings = {
  /** Trigger placeholder - "Please select" */
  triggerPlaceholder?: string;
  /** Search placeholder - "Search" */
  searchPlaceholder?: string;
  /** Confirm button - "Apply" */
  confirmText?: string;
  /** Cancel button - "Cancel" */
  cancelText?: string;
  /** Modal title - "Select Record" */
  modalTitle?: string;
  /** Empty state text - "No records found" */
  emptyText?: string;
  /** Loading text - "Loading..." */
  loadingText?: string;
  /** Error state prefix - "Error:" */
  errorPrefix?: string;
  /** Selected count - "{n} selected" */
  selectedCount?: (n: number) => string;
  /** Clear button - "Clear" */
  clearText?: string;
  /** Select all checkbox aria-label */
  selectAllLabel?: string;
  /** Row selection checkbox aria-label */
  selectRowLabel?: (rowText: string) => string;
  /** Sort button aria-label */
  sortColumnLabel?: (columnTitle: string) => string;
  /** Modal close button aria-label */
  closeModalLabel?: string;
  /** Pagination info - "Page {current} / {total}" */
  paginationInfo?: (current: number, total: number) => string;
  /** Total record count - "{total} records" */
  totalRecords?: (total: number) => string;
  /** Visible record range and filtered total for built-in pagination. */
  recordsInfo?: (start: number, end: number, total: number) => string;
  /** Formats a page-size choice for custom pagination and footer renderers. */
  pageSize?: (size: number) => string;
  /** Accessible label for a numbered page button. */
  pageLabel?: (page: number) => string;
  /** First page - "First" */
  firstPage?: string;
  /** Last page - "Last" */
  lastPage?: string;
  /** Previous page - "Previous" */
  previousPage?: string;
  /** Next page - "Next" */
  nextPage?: string;
  /** Search result info - "{count} results found" */
  searchResults?: (count: number) => string;
  /** Clear filters - "Clear filters" */
  clearFilters?: string;
  retryText?: string;
  loadErrorText?: string;
  noSelectionText?: string;
  searchLabel?: string;
  gridLabel?: string;
  removeTagLabel?: (rowText: string) => string;
  pendingSelection?: (count: number) => string;
  hydrationRequired?: string;
  clearPendingText?: string;
};

/**
 * Render Props Interfaces - for custom rendering functions
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export type ModalRenderProps<T> = {
  /** Is modal open? */
  isOpen: boolean;
  /** Close modal callback */
  onClose: () => void;
  /** Modal content */
  children: ReactNode;
  /** Custom header, when supplied. Render once above children. */
  header?: ReactNode;
  className?: string;
  style?: CSSProperties;
  i18n?: i18nStrings;
  /** Modal title */
  title?: string;
  /** Loading state */
  loading?: boolean;
  /** Error message */
  error?: string | null;
  /** Current query state */
  query?: QueryState;
  /** Selected items count */
  selectedCount: number;
  /** Total items count */
  totalCount: number;
  pendingSelectedIds?: readonly RowId[];
};

export type GridRenderProps<T> = {
  /** Grid data */
  data: T[];
  /** Column definitions */
  columns: ColumnDef<T>[];
  /** Selected row IDs */
  selectedIds: RowId[];
  /** Selected IDs whose complete domain rows are unavailable. */
  pendingSelectedIds?: readonly RowId[];
  /** Toggle a draft row. Additions honor eligibility; selected rows can always be removed. */
  onRowSelect: (row: T) => void;
  /** Toggle eligible IDs on the current page or filtered dataset. */
  onSelectAll?: () => void;
  /** Clear the entire draft, including off-page selections. */
  onClearAll?: () => void;
  /** Loading state */
  loading?: boolean;
  /** Error state */
  error?: string | null;
  /** Selection mode */
  mode: SelectMode;
  /** Value mapper */
  mapper: ValueMapper<T>;
  /** Virtualization config */
  virtualization?: VirtualizationConfig;
  /** Row selectability checker */
  selectableRow?: (row: T) => boolean;
  canToggleRow?: (row: T) => boolean;
  onRetry?: () => void;
  query?: QueryState;
  totalCount?: number;
  i18n?: i18nStrings;
  classNames?: Pick<ClassNames, 'grid' | 'row' | 'cell'>;
  styles?: Pick<Styles, 'grid' | 'row' | 'cell'>;
  /** Sort change callback */
  onSortChange?: (sortBy: string, sortDir: 'asc' | 'desc') => void;
  /** Current sort state */
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
};

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export type HeaderRenderProps<T> = {
  query?: QueryState;
  i18n?: i18nStrings;
  /** Current search value */
  searchValue: string;
  /** Search change callback */
  onSearchChange: (value: string) => void;
  /** Total items count */
  totalCount: number;
  /** Selected items count */
  selectedCount: number;
  pendingSelectedIds?: readonly RowId[];
  /** Clear all selections callback */
  onClearAll: () => void;
  /** Modal title */
  title?: string;
  /** Close modal callback */
  onClose: () => void;
  /** Loading state */
  loading?: boolean;
};

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export type FooterRenderProps<T> = {
  query?: QueryState;
  i18n?: i18nStrings;
  /** Selected items count */
  selectedCount: number;
  pendingSelectedIds?: readonly RowId[];
  canConfirm?: boolean;
  confirmationDisabledReason?: string;
  /** Removes unresolved identities from the draft while retaining hydrated rows. */
  onClearPending?: () => void;
  /** Total items count */
  totalCount: number;
  /** Confirm selection callback */
  onConfirm: () => void;
  /** Cancel selection callback */
  onCancel: () => void;
  /** Current page info */
  currentPage: number;
  /** Total pages */
  totalPages: number;
  /** Page change callback */
  onPageChange: (page: number) => void;
  /** Page size */
  pageSize: number;
  /** Page size change callback */
  onPageSizeChange?: (size: number) => void;
  /** Loading state */
  loading?: boolean;
  /** Selection mode */
  mode: SelectMode;
};

export type SearchRenderProps = {
  /** Current search value */
  value: string;
  /** Search change callback */
  onChange: (value: string) => void;
  /** Search placeholder */
  placeholder?: string;
  /** Loading state */
  loading?: boolean;
  /** Clear search callback */
  onClear?: () => void;
  clearLabel?: string;
  label?: string;
  query?: QueryState;
};

export type PaginationRenderProps = {
  query?: QueryState;
  i18n?: i18nStrings;
  /** Current page (1-indexed) */
  currentPage: number;
  /** Total pages */
  totalPages: number;
  /** Page change callback */
  onPageChange: (page: number) => void;
  /** Page size */
  pageSize: number;
  /** Page size change callback */
  onPageSizeChange?: (size: number) => void;
  /** Total items count */
  totalCount: number;
  /** Loading state */
  loading?: boolean;
};

/**
 * CSS class names - class override for each part
 */
export type ClassNames = {
  /** Root container class */
  root?: string;
  /** Trigger class */
  trigger?: string;
  /** Modal class */
  modal?: string;
  /** Header class */
  header?: string;
  /** Footer class */
  footer?: string;
  /** Grid class */
  grid?: string;
  /** Row class */
  row?: string;
  /** Cell class */
  cell?: string;
  /** Selected item chip/tag class */
  tag?: string;
};

export type PartStyle = CSSProperties | (CSSProperties & {
  [name: `--${string}`]: string | number | undefined;
});

/**
 * Inline style injection areas
 */
export type Styles = Partial<{
  /** Root container styles */
  root: PartStyle;
  /** Trigger styles */
  trigger: PartStyle;
  /** Modal styles */
  modal: PartStyle;
  /** Header styles */
  header: PartStyle;
  /** Footer styles */
  footer: PartStyle;
  /** Grid styles */
  grid: PartStyle;
  /** Row styles */
  row: PartStyle;
  /** Cell styles */
  cell: PartStyle;
  /** Tag styles */
  tag: PartStyle;
}>;

/**
 * Theme tokens - can be bridged with CSS variables
 */
export type ThemeTokens = Partial<{
  /** Primary color */
  colorPrimary: string;
  /** Background color */
  colorBg: string;
  /** Text color */
  colorText: string;
  /** Border radius */
  borderRadius: string | number;
  /** Spacing multiplier */
  spacing: number;
}>;

/**
 * Main LookupSelect component props interface
 * @template T - Data type
 */
type LookupSelectBaseProps<T> = {
  // === Core Features ===
  /** Client-side data array */
  data?: T[];
  /** Server-side data source function */
  dataSource?: DataSourceFn<T>;
  /** Grid columns definition */
  columns: ColumnDef<T>[];
  /** ID/text/disabled generator */
  mapper: ValueMapper<T>;

  // === Value Control (controlled/uncontrolled) ===
  /** Full rows supplied by the parent for IDs outside the local dataset or loaded page. */
  hydrationRows?: readonly T[];

  // === Modal & Trigger ===
  /** Controlled modal state */
  open?: boolean;
  /** Uncontrolled modal initial state */
  defaultOpen?: boolean;
  /** Modal state change callback */
  onOpenChange?: (open: boolean) => void;
  /** Modal title - i18n.modalTitle override */
  modalTitle?: string;
  /** Trigger icon override */
  icon?: ReactNode;
  /** Completely custom trigger render function */
  renderTrigger?: (selected: T | T[] | null) => ReactNode;

  // === Custom Rendering Functions ===
  /** Custom modal render function */
  renderModal?: (props: ModalRenderProps<T>) => ReactNode;
  /** Custom grid render function */
  renderGrid?: (props: GridRenderProps<T>) => ReactNode;
  /** Replaces the default title and close control. Search is rendered separately. */
  renderHeader?: (props: HeaderRenderProps<T>) => ReactNode;
  /** Custom footer render function */
  renderFooter?: (props: FooterRenderProps<T>) => ReactNode;
  /** Custom search input render function */
  renderSearch?: (props: SearchRenderProps) => ReactNode;
  /** Custom pagination controls. Supplying this renderer also enables paging for local data. */
  renderPagination?: (props: PaginationRenderProps) => ReactNode;

  // === Grid Behavior ===
  /** Row-based selection constraint function */
  selectableRow?: (row: T) => boolean;
  /** Is virtualization active for large data? */
  virtualization?: boolean;
  /** Fixed row height for virtual grid (px) - default: 40 */
  virtualRowHeight?: number;
  /** Number of extra rows to render outside visible area - default: 5 */
  virtualOverscan?: number;
  /** Virtual container height (px) - default: 400 */
  virtualContainerHeight?: number;
  /** Virtualization threshold - activates with more items than this number - default: 100 */
  virtualThreshold?: number;
  /** Page size - default 20 */
  pageSize?: number;

  // === Theming ===
  /** Predefined theme */
  variant?: Theme;
  /** Size variant */
  size?: Size;
  /** CSS class names */
  classNames?: ClassNames;
  /** Inline styles */
  styles?: Styles;
  /** Theme tokens */
  theme?: ThemeTokens;

  // === i18n ===
  /** Text translations */
  i18n?: i18nStrings;

  // === Events ===
  /** Search/sort/page change callback */
  onQueryChange?: (q: QueryState) => void;
  /** Modal close callback */
  onCancel?: () => void;
  /** Draft selection or trigger action. Contains hydrated rows only, in selection order. */
  onSelectionChange?: (rows: T[]) => void;
};

/** Omitted mode and returnShape default to single and id-text. */
type OutputProps<T, M extends SelectMode, S extends ReturnShape, R> = {
  mode?: M;
  returnShape?: S;
  returnMap?: ReturnMap<T, R>;
  onChange?: (value: SelectionOutput<NoInfer<T>, NoInfer<M>, NoInfer<S>, NoInfer<R>>) => void;
  onConfirm?: (value: SelectionOutput<NoInfer<T>, NoInfer<M>, NoInfer<S>, NoInfer<R>>) => void;
} & ('single' extends M ? unknown : { mode: M })
  & ('custom' extends S
    ? { returnShape: S; returnMap: ReturnMap<T, R> }
    : { returnMap?: never } & ('id-text' extends S ? unknown : { returnShape: S }));

type StandardOutputProps<T> =
  | OutputProps<T, 'single', 'id-text', never>
  | OutputProps<T, 'multiple', 'id-text', never>
  | OutputProps<T, 'single', 'row', never>
  | OutputProps<T, 'multiple', 'row', never>;

export type LookupSelectTypedProps<T, M extends SelectMode, S extends ReturnShape, R> =
  LookupSelectBaseProps<T> & SelectionInputProps<T> & OutputProps<T, M, S, R>;

/** With only T supplied, accepts the four standard mode and return-shape combinations. */
export type LookupSelectProps<
  T, M extends SelectMode = never, S extends ReturnShape = never, R = unknown,
> = LookupSelectBaseProps<T> & SelectionInputProps<T> & (
  [M, S] extends [never, never] ? StandardOutputProps<T> :
    OutputProps<T, [M] extends [never] ? 'single' : M, [S] extends [never] ? 'id-text' : S, R>
);

// Only the implementation sees the aggregate output. Public overloads enforce
// the callback and discriminator pairing before the implementation dispatches.
type RuntimeOutputCallback<T, R> = {
  callback(value: SelectionOutput<T, SelectMode, ReturnShape, R>): void;
}['callback'];

export type LookupSelectRuntimeProps<T, R> = LookupSelectBaseProps<T> & SelectionInputProps<T> & {
  mode?: SelectMode;
  returnShape?: ReturnShape;
  returnMap?: ReturnMap<T, R>;
  onChange?: RuntimeOutputCallback<T, R>;
  onConfirm?: RuntimeOutputCallback<T, R>;
};
