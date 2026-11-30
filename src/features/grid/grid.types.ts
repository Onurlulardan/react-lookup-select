import type { ReactNode, CSSProperties } from 'react';
import type { RowId, SelectMode, ValueMapper } from '../selection';
import type { QueryState } from '../query';
import type { i18nStrings } from '../localization';
import type { ClassNames, Styles } from '../theme';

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

export interface GridProps<T> {
  data: T[];
  columns: ColumnDef<T>[];
  mode: SelectMode;
  mapper: ValueMapper<T>;
  onPageToggle: () => void;
  onRowToggle: (row: T) => void;
  onRowClick?: (row: T) => void;
  isRowSelected: (row: T) => boolean;
  selectableRow?: (row: T) => boolean;
  onSort?: (sortBy: string, sortDir: 'asc' | 'desc') => void;
  currentSort?: { sortBy?: string; sortDir?: 'asc' | 'desc' };
  loading?: boolean;
  error?: string;
  emptyText?: string;
  onRetry?: () => void;
  className?: string;
  style?: CSSProperties;
  selectAllLabel?: string;
  selectRowLabel?: (text: string) => string;
  sortColumnLabel?: (title: string) => string;
  loadingText?: string;
  errorPrefix?: string;
  retryText?: string;
  gridLabel?: string;
  rowClassName?: string;
  rowStyle?: CSSProperties;
  cellClassName?: string;
  cellStyle?: CSSProperties;
}
