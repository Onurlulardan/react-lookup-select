import React from 'react';
import { ModalFooter } from '../modal';
import { Pagination } from '../pagination';
import { SearchInput } from '../search';
import type { SelectMode } from '../selection';
import type { LookupView } from './lookup-view';
import { renderLookupGrid } from './renderLookupGrid';

export function renderLookupContent<T, R>(view: LookupView<T, R>) {
  const { props, data, selection, texts } = view;
  const { renderFooter, renderSearch, renderPagination, dataSource, i18n, classNames, styles } = props;
  const mode: SelectMode = props.mode ?? 'single';
  const { query, currentPage, totalPages, effectivePageSize, totalCount, paginated, loading,
    handlePageChange, handlePageSizeChange, searchValue, handleSearchChange } = data;
  const { draftCount, pendingSelectedIds, canConfirm, clearPendingSelections, confirmSelection, cancelSelection } = selection;
  const confirmationDisabledReason = canConfirm ? undefined : texts.hydrationRequired;
  const pendingLabel = pendingSelectedIds.length > 0 ? texts.pendingSelection(pendingSelectedIds.length) : undefined;
  const paginationProps = {
    currentPage,
    totalPages,
    onPageChange: handlePageChange,
    pageSize: effectivePageSize,
    onPageSizeChange: paginated ? handlePageSizeChange : undefined,
    totalCount,
    loading,
    query,
    i18n: texts,
  };
    const customFooter = renderFooter?.({
      ...paginationProps,
      selectedCount: draftCount,
      pendingSelectedIds,
      canConfirm,
      confirmationDisabledReason,
      onClearPending: pendingSelectedIds.length > 0 ? clearPendingSelections : undefined,
      onConfirm: confirmSelection,
      onCancel: cancelSelection,
      mode,
    });
    return (
      <>
        {/* Search Input */}
        {renderSearch ? (
          renderSearch({
            value: searchValue,
            onChange: handleSearchChange,
            placeholder: texts.searchPlaceholder,
            loading,
            onClear: () => handleSearchChange(''),
            clearLabel: texts.clearFilters,
            label: texts.searchLabel,
            query,
          })
        ) : (
          <SearchInput
            value={searchValue}
            onChange={handleSearchChange}
            placeholder={texts.searchPlaceholder}
            label={texts.searchLabel}
            clearLabel={texts.clearFilters}
            onClear={() => handleSearchChange('')}
          />
        )}

        <div className="lookup-select__modal-content">
          {renderLookupGrid(view)}
        {/* The built-in controls are for remote data. Custom controls can page local data. */}
        {dataSource && !renderPagination && (
          <Pagination
            currentPage={currentPage}
            totalCount={totalCount}
            pageSize={effectivePageSize}
            onPageChange={handlePageChange}
            i18n={{
              previousPage: i18n?.previousPage,
              nextPage: i18n?.nextPage,
              firstPage: i18n?.firstPage,
              lastPage: i18n?.lastPage,
              pageLabel: i18n?.pageLabel ?? (i18n?.paginationInfo && ((pageNum) => texts.paginationInfo(pageNum, totalPages))),
              recordsInfo: texts.recordsInfo,
            }}
          />
        )}

        {renderPagination?.(paginationProps)}
      </div>

      {/* Footer */}
      {renderFooter ? (
        classNames?.footer || styles?.footer
          ? <div className={classNames?.footer} style={styles?.footer}>{customFooter}</div>
          : customFooter
      ) : (
        <ModalFooter
          onConfirm={confirmSelection}
          onCancel={cancelSelection}
          confirmText={texts.confirmText}
          cancelText={texts.cancelText}
          selectedCount={draftCount}
          canConfirm={canConfirm}
          confirmationDisabledReason={confirmationDisabledReason}
          pendingSelectionLabel={pendingLabel}
          clearPendingText={texts.clearPendingText}
          onClearPending={pendingSelectedIds.length > 0 ? clearPendingSelections : undefined}
          className={classNames?.footer}
          style={styles?.footer}
          formatSelectedCount={texts.selectedCount}
          noSelectionText={texts.noSelectionText}
        />
      )}
    </>
  );
}
