import React from 'react';
import { CustomModalContent, Modal } from '../modal';
import type { SelectMode } from '../selection';
import type { LookupView } from './lookup-view';
import { renderLookupContent } from './renderLookupContent';

export function renderLookupModal<T, R>(
  view: LookupView<T, R>,
  { dialogId, themeClasses, rootRef, triggerRef }: {
    dialogId: string;
    themeClasses: string;
    rootRef: React.RefObject<HTMLDivElement | null>;
    triggerRef: React.RefObject<HTMLElement | null>;
  }
) {
  const { props, data, selection, texts } = view;
  const { mapper, modalTitle, classNames, styles, renderHeader, renderModal } = props;
  const mode: SelectMode = props.mode ?? 'single';
  const { totalCount, searchValue, handleSearchChange, loading, error, query } = data;
  const { draftCount, draftRows, pendingSelectedIds, clearSelections, cancelSelection, confirmSelection, modalOpen } = selection;
  const title = modalTitle || texts.modalTitle;
  const pendingLabel = pendingSelectedIds.length > 0 ? texts.pendingSelection(pendingSelectedIds.length) : undefined;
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
  const statusAnnouncement = error ? `${texts.errorPrefix} ${error}`
    : loading ? texts.loadingText : texts.searchResults(totalCount);
  const selectionAnnouncement = [
    mode === 'single' && draftRows.length > 0
      ? `${texts.selectedCount(draftCount)}: ${mapper.getText(draftRows[0])}`
      : texts.selectedCount(draftCount),
    pendingLabel,
  ].filter(Boolean).join('. ');

  return renderModal ? (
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
          {renderLookupContent(view)}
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
      {renderLookupContent(view)}
    </Modal>
  );
}
