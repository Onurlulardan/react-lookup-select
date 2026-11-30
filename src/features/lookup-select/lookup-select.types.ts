import type { ReactNode } from 'react';
import type { DataSourceFn } from '../data-source';
import type { ColumnDef, GridRenderProps } from '../grid';
import type { i18nStrings } from '../localization';
import type { FooterRenderProps, HeaderRenderProps, ModalRenderProps } from '../modal';
import type { PaginationRenderProps } from '../pagination';
import type { QueryState } from '../query';
import type { SearchRenderProps } from '../search';
import type { OutputProps, ReturnMap, ReturnShape, RuntimeOutputCallback, SelectionInputProps, SelectMode, ValueMapper } from '../selection';
import type { ClassNames, Size, Styles, Theme, ThemeTokens } from '../theme';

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


export type LookupSelectRuntimeProps<T, R> = LookupSelectBaseProps<T> & SelectionInputProps<T> & {
  mode?: SelectMode;
  returnShape?: ReturnShape;
  returnMap?: ReturnMap<T, R>;
  onChange?: RuntimeOutputCallback<T, R>;
  onConfirm?: RuntimeOutputCallback<T, R>;
};
