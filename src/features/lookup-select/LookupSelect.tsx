import React from 'react';
import { useServerResult } from '../data-source';
import { resolveTranslations } from '../localization';
import type { ReturnShape, SelectMode } from '../selection';
import { resolveTheme } from '../theme';
import { Trigger } from '../trigger';
import type { LookupSelectProps, LookupSelectRuntimeProps, LookupSelectTypedProps } from './lookup-select.types';
import { renderLookupModal } from './renderLookupModal';
import { useLookupData } from './useLookupData';
import { useLookupSelectState } from './useLookupSelectState';

/** Headless record picker with a default trigger, modal and grid. */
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
  const { dataSource, variant = 'default', size = 'medium', icon, mapper, renderTrigger,
    renderModal, classNames, styles, theme, i18n } = props;
  const mode: SelectMode = props.mode ?? 'single';
  const server = useServerResult(dataSource);
  const selection = useLookupSelectState<T, R>(props, server.sourceResult?.rows);
  const { modalOpen, openModal, committedRows, committedCount, committedPendingCount,
    canRemoveCommitted, clearCommitted, removeCommitted } = selection;
  const texts = resolveTranslations(i18n);
  const data = useLookupData(props, server, modalOpen, texts.loadErrorText);
  const { themeClasses, rootStyle } = resolveTheme(variant, size, theme, styles?.root);
  const view = { props, data, selection, texts };

  return (
    <div
      ref={rootRef}
      className={`lookup-select ${themeClasses} ${classNames?.root ?? ''}`}
      style={rootStyle}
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
      {renderLookupModal(view, { dialogId, themeClasses, rootRef, triggerRef })}
    </div>
  );
}
