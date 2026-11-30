import type { QueryState } from '../query';
import type { i18nStrings } from '../localization';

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
