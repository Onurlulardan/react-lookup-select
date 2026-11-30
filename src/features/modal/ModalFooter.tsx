import React, { useId } from 'react';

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
