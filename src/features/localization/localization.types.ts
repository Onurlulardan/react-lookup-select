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
