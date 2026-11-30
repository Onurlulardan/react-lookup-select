import type { i18nStrings } from './localization.types';

export function resolveTranslations(i18n?: i18nStrings) {
  return {
    triggerPlaceholder: i18n?.triggerPlaceholder ?? 'Please select',
    searchPlaceholder: i18n?.searchPlaceholder ?? 'Search...',
    confirmText: i18n?.confirmText ?? 'Apply',
    cancelText: i18n?.cancelText ?? 'Cancel',
    modalTitle: i18n?.modalTitle ?? 'Select Record',
    emptyText: i18n?.emptyText ?? 'No records found',
    loadingText: i18n?.loadingText ?? 'Loading...',
    errorPrefix: i18n?.errorPrefix ?? 'Error:',
    selectedCount: i18n?.selectedCount ?? ((n: number) => `${n} selected`),
    clearText: i18n?.clearText ?? 'Clear selection',
    clearFilters: i18n?.clearFilters ?? 'Clear filters',
    selectAllLabel: i18n?.selectAllLabel ?? 'Select all',
    selectRowLabel: i18n?.selectRowLabel ?? ((text: string) => `Select ${text} option`),
    sortColumnLabel: i18n?.sortColumnLabel ?? ((title: string) => `Sort by ${title} column`),
    closeModalLabel: i18n?.closeModalLabel ?? 'Close modal',
    paginationInfo: i18n?.paginationInfo ?? ((current: number, total: number) => `Page ${current} / ${total}`),
    totalRecords: i18n?.totalRecords ?? ((total: number) => `${total} records`),
    recordsInfo: i18n?.recordsInfo ?? ((start: number, end: number, total: number) =>
      `${start}-${end} / ${i18n?.totalRecords?.(total) ?? `${total} records`}`),
    pageSize: i18n?.pageSize ?? ((size: number) => `Show ${size} records`),
    pageLabel: i18n?.pageLabel ?? ((page: number) => `Page ${page}`),
    firstPage: i18n?.firstPage ?? 'First',
    lastPage: i18n?.lastPage ?? 'Last',
    previousPage: i18n?.previousPage ?? 'Previous page',
    nextPage: i18n?.nextPage ?? 'Next page',
    searchResults: i18n?.searchResults ?? ((count: number) => `${count} results found`),
    retryText: i18n?.retryText ?? 'Retry',
    loadErrorText: i18n?.loadErrorText ?? 'Error occurred while loading data',
    noSelectionText: i18n?.noSelectionText ?? i18n?.selectedCount?.(0) ?? 'No selection',
    searchLabel: i18n?.searchLabel ?? 'Search records',
    gridLabel: i18n?.gridLabel ?? 'Record list',
    removeTagLabel: i18n?.removeTagLabel ?? ((text: string) => `Remove ${text}`),
    pendingSelection: i18n?.pendingSelection ?? ((count: number) => `${count} awaiting record details`),
    hydrationRequired: i18n?.hydrationRequired ??
      'Wait for record details, or clear or replace the pending selection before applying.',
    clearPendingText: i18n?.clearPendingText ?? 'Clear pending selection',
  };
}
