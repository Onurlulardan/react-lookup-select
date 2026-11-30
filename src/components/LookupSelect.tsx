import React from 'react';
import { LookupSelectProps, QueryState } from '../internal/types';
import { useCommitEffect, useLookupSelectState } from '../internal/state';
import { isConfirmShortcut } from '../hooks/useAccessibility';
import { hasActiveDialog } from '../internal/modalStack';
import { Trigger } from './Trigger';
import { Modal, ModalAnnouncements, SearchInput, ModalFooter } from './Modal';
import { Grid } from './Grid';
import { VirtualGrid } from './VirtualGrid';
import { Pagination } from './Pagination';
import { createQueryState } from '../internal/core';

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
export function LookupSelect<T = any>(props: LookupSelectProps<T>) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLElement | null>(null);
  const setTriggerRef = React.useCallback((element: HTMLElement | null) => {
    triggerRef.current = element;
  }, []);
  const dialogId = React.useId();
  const {
    columns,
    mapper,
    mode = 'single',
    data,
    dataSource,
    variant = 'default',
    size = 'medium',
    icon,
    renderTrigger,
    renderModal,
    renderGrid,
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
    selectedIds,
    toggleRowSelection,
    togglePageSelection,
    clearSelections,
    clearCommitted,
    removeCommitted,
    isEligible,
    isRowSelected,
    confirmSelection,
    cancelSelection,
  } = useLookupSelectState(props, sourceResult?.rows);

  // i18n defaults - comprehensive multilingual support
  const texts = {
    triggerPlaceholder: 'Please select',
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
    selectRowLabel: (rowText: string) => `Select ${rowText} option`,
    sortColumnLabel: (columnTitle: string) => `Sort by ${columnTitle} column`,
    closeModalLabel: 'Close modal',
    paginationInfo: (current: number, total: number) =>
      `Page ${current} / ${total}`,
    totalRecords: (total: number) => `${total} records`,
    searchResults: (count: number) => `${count} results found`,
    ...i18n,
  };

  const minimumPageSize = dataSource && virtualization
    ? normalizePageSize(Math.ceil(virtualContainerHeight / virtualRowHeight) * 5) ?? 1
    : 1;
  const configuredPageSize = normalizePageSize(pageSize) ?? 20;
  const [queryState, setQueryState] = React.useState(() => ({
    configuredPageSize,
    minimumPageSize,
    requestedPageSize: configuredPageSize,
    query: {
      ...createQueryState(Math.max(configuredPageSize, minimumPageSize)),
      search: '',
    } as QueryState,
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
          error: err instanceof Error ? err.message || err.name : 'Error occurred while loading data',
        }));
      }
    };

    // StrictMode may clean up and replay setup before the request starts.
    queueMicrotask(() => { if (active) void load(); });
    return () => { active = false; };
  }, [dataSource, modalOpen, query, attempt, updateQuery]);

  const loading = Boolean(dataSource && modalOpen && !currentResult);
  const error = dataSource && modalOpen ? currentResult?.error : undefined;
  const currentData = React.useMemo(() => {
    if (dataSource) return currentResult?.rows ?? [];
    if (!data) return [];
    if (!effectiveSearch) return data;

    const search = effectiveSearch.toLowerCase();
    return data.filter((row) => columns.some((column) =>
      row[column.key as keyof T]?.toString().toLowerCase().includes(search)
    ));
  }, [dataSource, currentResult, data, effectiveSearch, columns]);
  const totalCount = dataSource ? sourceResult?.total ?? 0 : currentData.length;
  const { page: currentPage, pageSize: effectivePageSize, sortBy, sortDir } = query;
  const totalPages = Math.ceil(totalCount / effectivePageSize);

  const handlePageChange = (page: number) => {
    if (!Number.isFinite(page)) return;
    updateQuery({ page: Math.min(Math.max(1, Math.trunc(page)), Math.max(1, totalPages)) });
  };
  const handleSortChange = (sortBy: string, sortDir: 'asc' | 'desc') =>
    updateQuery({ sortBy, sortDir });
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
      onRetry: dataSource ? retry : undefined,
      className: classNames?.grid,
      style: styles?.grid,
      currentSort: { sortBy, sortDir },
      onSort: dataSource ? handleSortChange : undefined,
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

  // Custom render prop helpers
  const renderModalContent = () => {
    // Default modal content
    const defaultContent = (
      <>
        {/* Search Input */}
        {renderSearch ? (
          renderSearch({
            value: searchValue,
            onChange: handleSearchChange,
            placeholder: texts.searchPlaceholder,
            loading,
            onClear: () => handleSearchChange(''),
          })
        ) : (
          <SearchInput
            value={searchValue}
            onChange={handleSearchChange}
            placeholder={texts.searchPlaceholder}
          />
        )}

        <div className="lookup-select__modal-content">
          {renderGrid
            ? renderGrid({
                data: currentData,
                columns,
                selectedIds: Array.from(selectedIds),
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
                onSortChange: handleSortChange,
                sortBy,
                sortDir,
              })
            : renderGridComponent()}

          {/* Pagination - only for server-side data */}
          {dataSource && !renderPagination && (
            <Pagination
              currentPage={currentPage}
              totalCount={totalCount}
              pageSize={effectivePageSize}
              onPageChange={handlePageChange}
              i18n={{
                previousPage: i18n?.previousPage,
                nextPage: i18n?.nextPage,
                pageLabel: i18n?.paginationInfo
                  ? (pageNum) => i18n.paginationInfo!(pageNum, totalPages)
                  : undefined,
              }}
            />
          )}

          {dataSource &&
            renderPagination &&
            renderPagination({
              currentPage,
              totalPages,
              onPageChange: handlePageChange,
              pageSize: effectivePageSize,
              onPageSizeChange: handlePageSizeChange,
              totalCount,
              loading,
            })}
        </div>

        {/* Footer */}
        {renderFooter ? (
          renderFooter({
            selectedCount: draftRows.length,
            totalCount,
            onConfirm: confirmSelection,
            onCancel: cancelSelection,
            currentPage,
            totalPages,
            onPageChange: handlePageChange,
            pageSize: effectivePageSize,
            onPageSizeChange: dataSource ? handlePageSizeChange : undefined,
            loading,
            mode,
          })
        ) : (
          <ModalFooter
            onConfirm={confirmSelection}
            onCancel={cancelSelection}
            confirmText={texts.confirmText}
            cancelText={texts.cancelText}
            selectedCount={draftRows.length}
          />
        )}
      </>
    );

    return defaultContent;
  };

  // Generate theme class names
  const themeClasses = [
    variant !== 'default' && `lookup-select--theme-${variant}`,
    size !== 'medium' && `lookup-select--size-${size}`,
  ].filter(Boolean).join(' ');

  // Generate inline theme styles
  const getThemeStyles = () => {
    const themeStyles: Record<string, string> = {};

    if (theme) {
      if (theme.colorPrimary)
        themeStyles['--lookup-select-color-primary'] = theme.colorPrimary;
      if (theme.colorBg)
        themeStyles['--lookup-select-color-bg'] = theme.colorBg;
      if (theme.colorText)
        themeStyles['--lookup-select-color-text'] = theme.colorText;
      if (theme.borderRadius)
        themeStyles['--lookup-select-border-radius'] =
          typeof theme.borderRadius === 'number'
            ? `${theme.borderRadius}px`
            : theme.borderRadius;
      if (theme.spacing)
        themeStyles['--lookup-select-spacing'] = `${theme.spacing}px`;
    }

    return { ...themeStyles, ...styles?.root } as React.CSSProperties;
  };

  const statusAnnouncement = error ? `${texts.errorPrefix} ${error}`
    : loading ? texts.loadingText : texts.searchResults(totalCount);
  const selectionAnnouncement = mode === 'single' && draftRows.length > 0
    ? `${texts.selectedCount(draftRows.length)}: ${mapper.getText(draftRows[0])}`
    : texts.selectedCount(draftRows.length);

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
        clearLabel={i18n?.clearText ?? 'Clear selection'}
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
          title: modalTitle || texts.modalTitle,
          loading,
          error,
          query,
          selectedCount: draftRows.length,
          totalCount,
        })
      ) : (
        <Modal
          isOpen={modalOpen}
          onClose={cancelSelection}
          onConfirm={confirmSelection}
          id={dialogId}
          title={modalTitle || texts.modalTitle}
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
