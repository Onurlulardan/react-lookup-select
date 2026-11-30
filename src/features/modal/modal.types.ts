import type { CSSProperties, ReactNode } from 'react';
import type { RowId, SelectMode } from '../selection';
import type { QueryState } from '../query';
import type { i18nStrings } from '../localization';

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
