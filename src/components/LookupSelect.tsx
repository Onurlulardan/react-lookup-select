import React from 'react';
import type {
  LookupSelectProps, LookupSelectRuntimeProps, LookupSelectTypedProps, QueryState, ReturnShape, SelectMode,
} from '../internal/types';
import { useCommitEffect, useLookupSelectState } from '../internal/state';
import { isConfirmShortcut } from '../hooks/useAccessibility';
import { hasActiveDialog } from '../internal/modalStack';
import { Trigger } from './Trigger';
import { Modal, ModalAnnouncements, SearchInput, ModalFooter } from './Modal';
import { Grid } from './Grid';
import { VirtualGrid } from './VirtualGrid';
import { Pagination } from './Pagination';
import { createQueryState, sortRows } from '../internal/core';

function normalizePageSize(size: number): number | undefined {
  return Number.isFinite(size) && size >= 1 ? Math.trunc(size) : undefined;
}

function CustomModalContent({ isOpen, onConfirm, selection, status, children }: {
  isOpen: boolean;
  onConfirm: () => void;
  selection: string;
  status: string;
  children: React.ReactNode;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [active, setActive] = React.useState(false);
  useCommitEffect(() => {
    const content = ref.current;
    if (!isOpen || !content) {
      setActive(false);
      return;
    }
    const document = content.ownerDocument;
    const window = document.defaultView;
    const dialogSelector = '[role="dialog"], [role="alertdialog"], dialog';
    // Custom renderers own activity. Use focus in their semantic dialog, or in the
    // supplied content when no dialog element is exposed.
    const scope = content.closest(dialogSelector) ?? content;
    const update = (element: EventTarget | null) => {
      const focused = element as Element | null;
      setActive(Boolean(focused && typeof focused.closest === 'function' &&
        scope.contains(focused) &&
        (!scope.matches(dialogSelector) || focused.closest(dialogSelector) === scope) &&
        focused.getClientRects().length > 0 &&
        !focused.closest('[inert], [hidden], [aria-hidden="true"]') && !hasActiveDialog(document)));
    };
    const sync = () => update(document.activeElement);
    const focusIn = (event: FocusEvent) => update(event.target);
    const focusOut = (event: FocusEvent) => update(event.relatedTarget);
    const blur = () => setActive(false);
    document.addEventListener('focusin', focusIn);
    document.addEventListener('focusout', focusOut);
    window?.addEventListener('blur', blur);
    window?.addEventListener('focus', sync);
    const Observer = window?.MutationObserver;
    const observer = Observer && new Observer(sync);
    observer?.observe(scope, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['inert', 'hidden', 'aria-hidden', 'class', 'style'],
    });
    sync();
    return () => {
      document.removeEventListener('focusin', focusIn);
      document.removeEventListener('focusout', focusOut);
      window?.removeEventListener('blur', blur);
      window?.removeEventListener('focus', sync);
      observer?.disconnect();
    };
  }, [isOpen]);

  return (
    <div ref={ref} className="lookup-select__custom-modal-content" onKeyDown={(event) => {
      if (!isOpen || event.defaultPrevented || event.nativeEvent.isComposing ||
          !isConfirmShortcut(event) || !event.currentTarget.contains(event.target as Node) ||
          hasActiveDialog(event.currentTarget.ownerDocument)) return;
      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat) onConfirm();
    }}>
      {children}
      <ModalAnnouncements active={isOpen && active} selection={selection} status={status} />
    </div>
  );
}

/**
 * LookupSelect - Headless React lookup select component with modal and grid
 */
export function LookupSelect<
  T, M extends SelectMode = 'single', S extends ReturnShape = 'id-text', R = unknown,
>(props: LookupSelectTypedProps<T, M, S, R>): React.JSX.Element;
export function LookupSelect<T>(props: LookupSelectProps<T>): React.JSX.Element;
export function LookupSelect<T, R>(props: LookupSelectRuntimeProps<T, R>) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLElement | null>(null);
  const setTriggerRef = React.useCallback((element: HTMLElement | null) => {
    triggerRef.current = element;
  }, []);
  const dialogId = React.useId();
  const {
    columns,
    mapper,
    data,
    dataSource,
    variant = 'default',
    size = 'medium',
    icon,
    renderTrigger,
    renderModal,
    renderGrid,
    renderHeader,
    renderFooter,
    renderSearch,
    renderPagination,
    modalTitle,
    classNames,
    styles,
    theme,
    i18n,
    pageSize = 20,
    onQueryChange,
    selectableRow,
    virtualization = false,
    virtualRowHeight = 40,
    virtualOverscan = 5,
    virtualContainerHeight = 400,
    virtualThreshold = 100,
  } = props;
  const mode: SelectMode = props.mode ?? 'single';

  const [serverResult, setServerResult] = React.useState<{
    source: NonNullable<typeof dataSource>;
    query: QueryState;
    attempt: number;
    rows: T[];
    total: number;
    error?: string;
  }>();
  const sourceResult = serverResult?.source === dataSource ? serverResult : undefined;

  const {
    modalOpen,
    openModal,
    committedRows,
    draftRows,
    draftCount,
    committedCount,
    committedPendingCount,
    pendingSelectedIds,
    canConfirm,
    canRemoveCommitted,
    selectedIds,
    toggleRowSelection,
    togglePageSelection,
    clearSelections,
    clearPendingSelections,
    clearCommitted,
    removeCommitted,
    isEligible,
    isRowSelected,
    confirmSelection,
    cancelSelection,
  } = useLookupSelectState<T, R>(props, sourceResult?.rows);

  const texts = {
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
  const title = modalTitle || texts.modalTitle;
  const confirmationDisabledReason = canConfirm ? undefined : texts.hydrationRequired;
  const pendingLabel = pendingSelectedIds.length > 0 ? texts.pendingSelection(pendingSelectedIds.length) : undefined;

  const minimumPageSize = dataSource && virtualization
    ? normalizePageSize(Math.ceil(virtualContainerHeight / virtualRowHeight) * 5) ?? 1
    : 1;
  const configuredPageSize = normalizePageSize(pageSize) ?? 20;
  const [queryState, setQueryState] = React.useState<{
    configuredPageSize: number;
    minimumPageSize: number;
    requestedPageSize: number;
    query: QueryState;
  }>(() => ({
    configuredPageSize,
    minimumPageSize,
    requestedPageSize: configuredPageSize,
    query: {
      ...createQueryState(Math.max(configuredPageSize, minimumPageSize)),
      search: '',
    },
  }));
  const { query } = queryState;

  if (queryState.configuredPageSize !== configuredPageSize ||
      queryState.minimumPageSize !== minimumPageSize) {
    const requestedPageSize = queryState.configuredPageSize !== configuredPageSize
      ? configuredPageSize
      : queryState.requestedPageSize;
    const effectivePageSize = Math.max(requestedPageSize, minimumPageSize);
    setQueryState({
      configuredPageSize,
      minimumPageSize,
      requestedPageSize,
      query: effectivePageSize === query.pageSize ? query : {
        ...query,
        pageSize: effectivePageSize,
        page: 1,
      },
    });
  }

  const updateQuery = React.useCallback((
    updates: Partial<Omit<QueryState, 'pageSize'>>,
    expectedQuery?: QueryState
  ) => {
    setQueryState((current) => {
      const previous = current.query;
      if (expectedQuery && previous !== expectedQuery) return current;
      const next = { ...previous, ...updates };
      if (next.search !== previous.search ||
          next.sortBy !== previous.sortBy ||
          next.sortDir !== previous.sortDir) {
        next.page = 1;
      }
      if (next.page === previous.page &&
          next.search === previous.search &&
          next.sortBy === previous.sortBy &&
          next.sortDir === previous.sortDir) {
        return current;
      }
      return { ...current, query: next };
    });
  }, []);

  const lastReportedQuery = React.useRef(query);
  React.useEffect(() => {
    if (lastReportedQuery.current === query) return;
    lastReportedQuery.current = query;
    onQueryChange?.(query);
  }, [query, onQueryChange]);

  const [searchDraft, setSearchDraft] = React.useState<string>();
  const [attempt, setAttempt] = React.useState(0);
  const [searchContext, setSearchContext] = React.useState({ modalOpen, dataSource });
  if (searchContext.modalOpen !== modalOpen || searchContext.dataSource !== dataSource) {
    setSearchContext({ modalOpen, dataSource });
    setSearchDraft(undefined);
    setAttempt(attempt + 1);
  }
  const effectiveSearch = query.search ?? '';
  const searchValue = searchDraft ?? effectiveSearch;

  useCommitEffect(() => {
    if (!modalOpen || !dataSource || searchDraft === undefined) return;
    const timer = setTimeout(() => {
      updateQuery({ search: searchDraft });
      setSearchDraft(undefined);
    }, 300);
    return () => clearTimeout(timer);
  }, [modalOpen, dataSource, searchDraft, updateQuery]);

  const handleSearchChange = (search: string) => {
    if (dataSource) setSearchDraft(search === effectiveSearch ? undefined : search);
    else updateQuery({ search });
  };

  const retry = () => setAttempt((current) => current + 1);
  const currentResult = sourceResult?.query === query && sourceResult.attempt === attempt
    ? sourceResult
    : undefined;

  useCommitEffect(() => {
    if (!modalOpen || !dataSource) return;
    let active = true;

    const load = async () => {
      try {
        const result = await dataSource(query);
        if (!active) return;

        const lastPage = Math.max(1, Math.ceil(result.total / query.pageSize));
        setServerResult({
          source: dataSource,
          query,
          attempt,
          rows: query.page > lastPage ? [] : result.rows,
          total: result.total,
        });
        if (query.page > lastPage) updateQuery({ page: lastPage }, query);
      } catch (err) {
        if (!active) return;
        setServerResult((previous) => ({
          source: dataSource,
          query,
          attempt,
          rows: [],
          total: previous?.source === dataSource ? previous.total : 0,
          error: err instanceof Error ? err.message || err.name : '',
        }));
      }
    };

    // StrictMode may clean up and replay setup before the request starts.
    queueMicrotask(() => { if (active) void load(); });
    return () => { active = false; };
  }, [dataSource, modalOpen, query, attempt, updateQuery]);

  const loading = Boolean(dataSource && modalOpen && !currentResult);
  const error = dataSource && modalOpen && currentResult?.error !== undefined
    ? currentResult.error || texts.loadErrorText
    : undefined;
  const { page: currentPage, pageSize: effectivePageSize, sortBy, sortDir } = query;
  const localRows = React.useMemo(() => {
    if (dataSource) return [];
    if (!data) return [];

    const search = effectiveSearch.toLowerCase();
    const filtered = search ? data.filter((row) => columns.some((column) =>
      row[column.key as keyof T]?.toString().toLowerCase().includes(search)
    )) : data;
    const sortColumn = columns.find((column) => column.sortable && String(column.key) === sortBy);
    return sortColumn && sortDir ? sortRows(filtered, sortColumn, sortDir) : filtered;
  }, [dataSource, data, effectiveSearch, columns, sortBy, sortDir]);
  // Preserve the unpaginated client grid unless a client pagination renderer is supplied.
  const paginated = Boolean(dataSource || renderPagination);
  const totalCount = dataSource ? sourceResult?.total ?? 0 : localRows.length;
  const totalPages = paginated ? Math.ceil(totalCount / effectivePageSize) : Number(totalCount > 0);
  const lastClientPage = Math.max(1, totalPages);
  if (!dataSource && currentPage > lastClientPage) {
    updateQuery({ page: lastClientPage }, query);
  }
  const currentData = React.useMemo(() => {
    if (dataSource) return currentResult?.rows ?? [];
    if (!paginated) return localRows;
    const start = (currentPage - 1) * effectivePageSize;
    return localRows.slice(start, start + effectivePageSize);
  }, [dataSource, currentResult, localRows, paginated, currentPage, effectivePageSize]);

  const handlePageChange = (page: number) => {
    if (!Number.isFinite(page)) return;
    updateQuery({ page: Math.min(Math.max(1, Math.trunc(page)), Math.max(1, totalPages)) });
  };
  const handleSortChange = (sortBy: string, sortDir: 'asc' | 'desc') => {
    if (dataSource || columns.some((column) => column.sortable && String(column.key) === sortBy)) {
      updateQuery({ sortBy, sortDir });
    }
  };
  const handlePageSizeChange = (size: number) => {
    const requestedPageSize = normalizePageSize(size);
    if (requestedPageSize === undefined) return;
    setQueryState((current) => {
      const effectivePageSize = Math.max(requestedPageSize, current.minimumPageSize);
      return {
        ...current,
        requestedPageSize,
        query: effectivePageSize === current.query.pageSize ? current.query : {
          ...current.query,
          pageSize: effectivePageSize,
          page: 1,
        },
      };
    });
  };

  // Virtualization logic
  const shouldUseVirtualization = React.useMemo(() => {
    if (!virtualization) return false;
    // Auto-enable virtualization if data exceeds threshold
    return currentData.length >= virtualThreshold;
  }, [virtualization, currentData.length, virtualThreshold]);

  const virtualizationConfig = React.useMemo(
    () => ({
      enabled: shouldUseVirtualization,
      rowHeight: virtualRowHeight,
      overscan: virtualOverscan,
      containerHeight: virtualContainerHeight,
      threshold: virtualThreshold,
    }),
    [
      shouldUseVirtualization,
      virtualRowHeight,
      virtualOverscan,
      virtualContainerHeight,
      virtualThreshold,
    ]
  );

  const renderGridComponent = () => {
    const commonGridProps = {
      data: currentData,
      columns,
      mode,
      mapper,
      onRowToggle: toggleRowSelection,
      onPageToggle: () => togglePageSelection(currentData),
      isRowSelected,
      selectableRow,
      loading,
      error,
      emptyText: texts.emptyText,
      loadingText: texts.loadingText,
      errorPrefix: texts.errorPrefix,
      retryText: texts.retryText,
      gridLabel: texts.gridLabel,
      onRetry: dataSource ? retry : undefined,
      className: classNames?.grid,
      style: styles?.grid,
      rowClassName: classNames?.row,
      rowStyle: styles?.row,
      cellClassName: classNames?.cell,
      cellStyle: styles?.cell,
      currentSort: { sortBy, sortDir },
      onSort: handleSortChange,
      selectAllLabel: texts.selectAllLabel,
      selectRowLabel: texts.selectRowLabel,
      sortColumnLabel: texts.sortColumnLabel,
    };

    return shouldUseVirtualization
      ? <VirtualGrid
          {...commonGridProps}
          virtualization={virtualizationConfig}
          viewKey={query}
          useThemeRowHeight={props.virtualRowHeight === undefined}
        />
      : <Grid {...commonGridProps} />;
  };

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

  const header = renderHeader?.({
    searchValue,
    onSearchChange: handleSearchChange,
    totalCount,
    selectedCount: draftCount,
    pendingSelectedIds,
    onClearAll: clearSelections,
    title,
    onClose: cancelSelection,
    loading,
    query,
    i18n: texts,
  });

  // Custom render prop helpers
  const renderModalContent = () => {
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
          {renderGrid
            ? renderGrid({
                data: currentData,
                columns,
                selectedIds: Array.from(selectedIds),
                pendingSelectedIds,
                onRowSelect: toggleRowSelection,
                onSelectAll:
                  mode === 'multiple' ? () => togglePageSelection(currentData) : undefined,
                onClearAll: clearSelections,
                loading,
                error,
                mode,
                mapper,
                virtualization: shouldUseVirtualization
                  ? virtualizationConfig
                  : undefined,
                selectableRow: isEligible,
                canToggleRow: (row) => isRowSelected(row) || isEligible(row),
                onRetry: dataSource ? retry : undefined,
                query,
                totalCount,
                i18n: texts,
                classNames,
                styles,
                onSortChange: handleSortChange,
                sortBy,
                sortDir,
              })
            : renderGridComponent()}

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
  };

  // Generate theme class names
  const themeClasses = [
    variant !== 'default' && `lookup-select--theme-${variant}`,
    size !== 'medium' && `lookup-select--size-${size}`,
  ].filter(Boolean).join(' ');

  // Generate inline theme styles
  const getThemeStyles = () => {
    const themeStyles: Record<`--${string}`, string> = {};

    if (theme) {
      if (theme.colorPrimary)
        themeStyles['--lookup-select-color-primary'] = theme.colorPrimary;
      if (theme.colorBg)
        themeStyles['--lookup-select-color-bg'] = theme.colorBg;
      if (theme.colorText)
        themeStyles['--lookup-select-color-text'] = theme.colorText;
      if (theme.borderRadius !== undefined)
        themeStyles['--lookup-select-border-radius'] =
          typeof theme.borderRadius === 'number'
            ? `${theme.borderRadius}px`
            : theme.borderRadius;
      if (theme.spacing !== undefined)
        themeStyles['--lookup-select-spacing'] = `${theme.spacing}px`;
    }

    return { ...themeStyles, ...styles?.root };
  };

  const statusAnnouncement = error ? `${texts.errorPrefix} ${error}`
    : loading ? texts.loadingText : texts.searchResults(totalCount);
  const selectionAnnouncement = [
    mode === 'single' && draftRows.length > 0
      ? `${texts.selectedCount(draftCount)}: ${mapper.getText(draftRows[0])}`
      : texts.selectedCount(draftCount),
    pendingLabel,
  ].filter(Boolean).join('. ');

  return (
    <div
      ref={rootRef}
      className={`lookup-select ${themeClasses} ${classNames?.root ?? ''}`}
      style={getThemeStyles()}
    >
      <Trigger
        isOpen={modalOpen}
        onToggle={openModal}
        selectedItems={committedRows}
        selectedCount={committedCount}
        pendingSelectionLabel={committedPendingCount > 0 ? texts.pendingSelection(committedPendingCount) : undefined}
        removeDisabledReason={canRemoveCommitted ? undefined : texts.hydrationRequired}
        placeholder={texts.triggerPlaceholder}
        icon={icon}
        mapper={mapper}
        mode={mode}
        className={classNames?.trigger}
        style={styles?.trigger}
        renderTrigger={renderTrigger}
        onClear={clearCommitted}
        onRemoveTag={removeCommitted}
        triggerRef={setTriggerRef}
        dialogId={renderModal ? undefined : dialogId}
        clearLabel={texts.clearText}
        tagClassName={classNames?.tag}
        tagStyle={styles?.tag}
        removeTagLabel={texts.removeTagLabel}
      />

      {renderModal ? (
        renderModal({
          isOpen: modalOpen,
          onClose: cancelSelection,
          // The custom renderer owns its dialog, focus trap, and Escape handling.
          children: (
            <CustomModalContent
              isOpen={modalOpen}
              onConfirm={confirmSelection}
              selection={selectionAnnouncement}
              status={statusAnnouncement}
            >
              {renderModalContent()}
            </CustomModalContent>
          ),
          header: header === undefined ? undefined
            : <div className={`lookup-select__modal-header ${classNames?.header ?? ''}`} style={styles?.header}>{header}</div>,
          title,
          className: classNames?.modal,
          style: styles?.modal,
          i18n: texts,
          loading,
          error,
          query,
          selectedCount: draftCount,
          pendingSelectedIds,
          totalCount,
        })
      ) : (
        <Modal
          isOpen={modalOpen}
          onClose={cancelSelection}
          onConfirm={confirmSelection}
          id={dialogId}
          title={title}
          header={header}
          headerClassName={classNames?.header}
          headerStyle={styles?.header}
          className={classNames?.modal}
          style={styles?.modal}
          triggerRef={triggerRef}
          themeRootRef={rootRef}
          themeClassName={themeClasses}
          closeButtonLabel={texts.closeModalLabel}
          statusAnnouncement={statusAnnouncement}
          selectionAnnouncement={selectionAnnouncement}
        >
          {renderModalContent()}
        </Modal>
      )}
    </div>
  );
}
