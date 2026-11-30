import React, { useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ModalAnnouncements } from './ModalAnnouncements';
import { registerDialog } from './modal-stack';
import { useCommitEffect } from '../../shared/hooks/useCommitEffect';
import { useModalPortal } from './useModalPortal';
import { useModalTheme } from './useModalTheme';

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
  const [active, setActive] = useState(false);

  useCommitEffect(() => {
    callbacks.current = { onClose, onConfirm };
  }, [onClose, onConfirm]);

  const portalTarget = useModalPortal(isOpen, themeRootRef);
  useModalTheme(isOpen, portalTarget, overlayRef, themeRootRef, themeClassName);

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
