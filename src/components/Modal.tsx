import React, { useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useScreenReaderAnnouncements } from '../hooks/useAccessibility';
import { registerDialog } from '../internal/modalStack';
import { useCommitEffect } from '../internal/state';

interface ModalProps {
  isOpen: boolean;
  id?: string;
  onClose: () => void;
  onConfirm?: () => void;
  title?: string;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  ariaDescribedBy?: string;
  closeButtonLabel?: string;
  triggerRef?: React.RefObject<HTMLElement | null>;
  themeRootRef?: React.RefObject<HTMLDivElement | null>;
  themeClassName?: string;
  selectionAnnouncement?: string;
  statusAnnouncement?: string;
  header?: React.ReactNode;
  headerClassName?: string;
  headerStyle?: React.CSSProperties;
}

export function Modal({
  isOpen,
  id,
  onClose,
  onConfirm,
  title = 'Select Record',
  className,
  style,
  children,
  ariaLabel,
  ariaLabelledBy,
  ariaDescribedBy,
  closeButtonLabel = 'Close modal',
  triggerRef,
  themeRootRef,
  themeClassName,
  selectionAnnouncement = '',
  statusAnnouncement = '',
  header,
  headerClassName,
  headerStyle,
}: ModalProps) {
  const titleId = useId();
  const modalRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const callbacks = useRef({ onClose, onConfirm });
  const [portalTarget, setPortalTarget] = useState<HTMLElement | null>(null);
  const [active, setActive] = useState(false);

  useCommitEffect(() => {
    callbacks.current = { onClose, onConfirm };
  }, [onClose, onConfirm]);

  useCommitEffect(() => {
    if (isOpen) {
      const owner = themeRootRef?.current?.ownerDocument ??
        (typeof document === 'undefined' ? undefined : document);
      setPortalTarget(owner?.body ?? null);
    }
  }, [isOpen, themeRootRef]);

  useCommitEffect(() => {
    const overlay = overlayRef.current;
    const root = themeRootRef?.current;
    const window = root?.ownerDocument.defaultView;
    if (!isOpen || !overlay || !root || !window) return;

    const mirrored = new Set<string>();
    const syncTheme = () => {
      const computed = window.getComputedStyle(root);
      for (const name of mirrored) overlay.style.removeProperty(name);
      mirrored.clear();
      for (const name of new Set([...Array.from(computed), ...Array.from(root.style)])) {
        if (!name.startsWith('--')) continue;
        overlay.style.setProperty(name, computed.getPropertyValue(name));
        mirrored.add(name);
      }
    };
    syncTheme();

    // The instance may inherit overrides from an ancestor theme or root class.
    const Observer = window.MutationObserver;
    const observer = Observer && new Observer(syncTheme);
    for (let element: HTMLElement | null = root; element; element = element.parentElement) {
      observer?.observe(element, { attributes: true, attributeFilter: ['class', 'style'] });
    }
    window.addEventListener('resize', syncTheme);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', syncTheme);
      for (const name of mirrored) overlay.style.removeProperty(name);
    };
  }, [isOpen, portalTarget, themeRootRef, themeClassName]);

  useCommitEffect(() => {
    const dialog = modalRef.current;
    const overlay = overlayRef.current;
    if (!isOpen || !dialog || !overlay) return;

    const current = dialog.ownerDocument.activeElement;
    const HTMLElement = dialog.ownerDocument.defaultView?.HTMLElement;
    const previous = HTMLElement && current instanceof HTMLElement && current !== dialog.ownerDocument.body
      ? current
      : null;
    const trigger = triggerRef?.current;
    return registerDialog({
      dialog,
      overlay,
      restore: previous && trigger?.contains(previous)
        ? previous
        : trigger ?? previous,
      close: () => callbacks.current.onClose(),
      confirm: () => callbacks.current.onConfirm?.(),
      setActive,
    });
  }, [isOpen, portalTarget, triggerRef]);

  if (!isOpen || !portalTarget) return null;

  return createPortal(
    <div
      ref={overlayRef}
      className={`lookup-select__modal-overlay ${themeClassName ?? ''}`}
      onClick={(event) => {
        event.stopPropagation();
        if (active && event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={modalRef}
        id={id}
        role="dialog"
        data-lookup-select-focus-scope=""
        aria-modal={active ? true : undefined}
        aria-label={ariaLabel ?? (header !== undefined || !title ? title || 'Select Record' : undefined)}
        aria-labelledby={ariaLabelledBy ?? (!ariaLabel && header === undefined && title ? titleId : undefined)}
        aria-describedby={ariaDescribedBy}
        className={`lookup-select__modal ${className || ''}`}
        style={style}
        tabIndex={-1}
      >
        <div className={`lookup-select__modal-header ${headerClassName ?? ''}`} style={headerStyle}>
          {header === undefined ? (
            <>
              {title && <h2 id={titleId} className="lookup-select__modal-title">{title}</h2>}
              <button
                type="button"
                className="lookup-select__modal-close"
                onClick={onClose}
                aria-label={closeButtonLabel}
              >
                ×
              </button>
            </>
          ) : header}
        </div>

        <div className="lookup-select__modal-body">
          {children}
        </div>
        {/* Consumer portals can mount here to stay within the trap and outside the scroll area. */}
        <div className="lookup-select__modal-portal-host" data-lookup-select-portal-host="" />
        <ModalAnnouncements active={active} selection={selectionAnnouncement} status={statusAnnouncement} />
      </div>
    </div>,
    portalTarget
  );
}

export function ModalAnnouncements({ active, selection, status }: {
  active: boolean;
  selection: string;
  status: string;
}) {
  const messages = useScreenReaderAnnouncements(active, selection, status);
  return (
    <>
      <div className="lookup-select__sr-only" role="status" aria-atomic="true">{active ? messages.status : ''}</div>
      <div className="lookup-select__sr-only" role="status" aria-atomic="true">{active ? messages.selection : ''}</div>
    </>
  );
}


/**
 * Search input component - for searching within modal
 */
interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  label?: string;
  clearLabel?: string;
  onClear?: () => void;
}

export function SearchInput({
  value,
  onChange,
  placeholder = 'Search...',
  className,
  label = 'Search records',
  clearLabel = 'Clear filters',
  onClear,
}: SearchInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <div className={`lookup-select__search ${className || ''}`}>
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="lookup-select__search-input"
        aria-label={label}
        data-autofocus
      />
      {value && onClear ? (
        <button type="button" className="lookup-select__search-clear" aria-label={clearLabel} onClick={() => {
          inputRef.current?.focus();
          onClear();
        }}>
          ×
        </button>
      ) : <div className="lookup-select__search-icon" aria-hidden="true">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
          <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001c.03.04.062.078.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1.007 1.007 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0z" />
        </svg>
      </div>}
    </div>
  );
}

/**
 * Modal footer - confirm/cancel buttons
 */
interface ModalFooterProps {
  onConfirm: () => void;
  onCancel: () => void;
  confirmText?: string;
  cancelText?: string;
  selectedCount?: number;
  className?: string;
  style?: React.CSSProperties;
  formatSelectedCount?: (count: number) => string;
  noSelectionText?: string;
  canConfirm?: boolean;
  confirmationDisabledReason?: string;
  pendingSelectionLabel?: string;
  clearPendingText?: string;
  onClearPending?: () => void;
}

export function ModalFooter({
  onConfirm,
  onCancel,
  confirmText = 'Apply',
  cancelText = 'Cancel',
  selectedCount = 0,
  className,
  style,
  formatSelectedCount = (count) => `${count} selected`,
  noSelectionText = 'No selection',
  canConfirm = true,
  confirmationDisabledReason,
  pendingSelectionLabel,
  clearPendingText = 'Clear pending selection',
  onClearPending,
}: ModalFooterProps) {
  const reasonId = useId();
  return (
    <div className={`lookup-select__modal-footer ${className || ''}`} style={style}>
      <div className="lookup-select__selected-count">
        {selectedCount > 0 ? formatSelectedCount(selectedCount) : noSelectionText}
        {pendingSelectionLabel && <div>{pendingSelectionLabel}</div>}
        {!canConfirm && confirmationDisabledReason && <div id={reasonId}>{confirmationDisabledReason}</div>}
      </div>

      <div className="lookup-select__modal-actions">
        {onClearPending && (
          <button type="button" className="lookup-select__button lookup-select__button--secondary" onClick={onClearPending}>
            {clearPendingText}
          </button>
        )}
        <button
          type="button"
          className="lookup-select__button lookup-select__button--secondary"
          onClick={onCancel}
        >
          {cancelText}
        </button>
        <button
          type="button"
          className="lookup-select__button lookup-select__button--primary"
          disabled={!canConfirm}
          aria-describedby={!canConfirm && confirmationDisabledReason ? reasonId : undefined}
          onClick={onConfirm}
        >
          {confirmText}
        </button>
      </div>
    </div>
  );
}
