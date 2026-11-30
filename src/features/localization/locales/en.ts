import type { i18nStrings } from '../localization.types';

export const en: i18nStrings = {
  triggerPlaceholder: 'Select...',
  searchPlaceholder: 'Search...',
  confirmText: 'Apply',
  cancelText: 'Cancel',
  modalTitle: 'Select Record',
  emptyText: 'No records found',
  loadingText: 'Loading...',
  errorPrefix: 'Error:',
  selectedCount: (n: number) => `${n} selected`,
  clearText: 'Clear',
  selectAllLabel: 'Select all',
  selectRowLabel: (rowText: string) => `Select ${rowText}`,
  sortColumnLabel: (columnTitle: string) => `Sort by ${columnTitle}`,
  closeModalLabel: 'Close modal',
  paginationInfo: (current: number, total: number) =>
    `Page ${current} of ${total}`,
  totalRecords: (total: number) => `${total} records`,
  pageSize: (size: number) => `Show ${size} records`,
  firstPage: 'First',
  lastPage: 'Last',
  previousPage: 'Previous',
  nextPage: 'Next',
  searchResults: (count: number) => `${count} results found`,
  clearFilters: 'Clear filters',
};
