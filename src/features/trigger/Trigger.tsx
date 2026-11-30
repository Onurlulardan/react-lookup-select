import React from 'react';
import { isNestedControl } from '../../shared/accessibility/interaction';
import { CustomTrigger } from './CustomTrigger';
import type { TriggerProps } from './trigger.types';

export function Trigger<T>({
  isOpen,
  onToggle,
  selectedItems,
  selectedCount = selectedItems.length,
  pendingSelectionLabel,
  removeDisabledReason,
  placeholder = 'Please select',
  icon,
  mapper,
  mode = 'single',
  className,
  style,
  renderTrigger,
  onClear,
  onRemoveTag,
  triggerRef,
  dialogId,
  clearLabel = 'Clear selection',
  tagClassName,
  tagStyle,
  removeTagLabel = (text) => `Remove ${text}`,
}: TriggerProps<T>) {
  const selectedValue =
    mode === 'single' ? selectedItems[0] ?? null : selectedItems;

  const label = [...selectedItems.map((item) => mapper.getText(item)), pendingSelectionLabel]
    .filter(Boolean).join(', ') || placeholder;

  // Use custom trigger if available
  if (renderTrigger) {
    return (
      <>
        <CustomTrigger
          isOpen={isOpen}
          onToggle={onToggle}
          className={className}
          style={style}
          triggerRef={triggerRef}
          dialogId={dialogId}
          label={label}
        >
          {renderTrigger(selectedValue)}
        </CustomTrigger>
        {pendingSelectionLabel && <span>{pendingSelectionLabel}</span>}
      </>
    );
  }

  // Default trigger appearance
  return (
    <div
      className={`lookup-select__trigger ${className || ''}`}
      style={style}
      onClick={(event) => { if (!isNestedControl(event)) onToggle(); }}
    >
      <button
        ref={triggerRef}
        type="button"
        className="lookup-select__trigger-open"
        aria-label={label}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={isOpen ? dialogId : undefined}
        onClick={onToggle}
      />
      <div className="lookup-select__trigger-content">
        {selectedItems.length === 0 ? (
          <span className="lookup-select__placeholder">{pendingSelectionLabel ?? placeholder}</span>
        ) : mode === 'single' ? (
          <span className="lookup-select__selected-text">
            {mapper.getText(selectedItems[0])}
          </span>
        ) : (
          <div className="lookup-select__tags">
            {selectedItems.slice(0, 3).map((item) => (
              <span
                key={JSON.stringify(mapper.getId(item))}
                className={`lookup-select__tag ${tagClassName ?? ''}`}
                style={tagStyle}
              >
                {mapper.getText(item)}
                <button
                  type="button"
                  className="lookup-select__tag-remove"
                  disabled={Boolean(removeDisabledReason)}
                  title={removeDisabledReason}
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveTag?.(item);
                  }}
                  aria-label={removeTagLabel(mapper.getText(item))}
                >
                  ×
                </button>
              </span>
            ))}
            {selectedItems.length > 3 && (
              <span className={`lookup-select__tag lookup-select__tag--more ${tagClassName ?? ''}`} style={tagStyle}>
                +{selectedItems.length - 3} more
              </span>
            )}
            {pendingSelectionLabel && <span>{pendingSelectionLabel}</span>}
          </div>
        )}
      </div>

      <div className="lookup-select__trigger-actions">
        {/* Clear button - only show if there are selections */}
        {selectedCount > 0 && onClear && (
          <button
            type="button"
            className="lookup-select__clear-button"
            onClick={(e) => {
              e.stopPropagation();
              onClear();
            }}
            aria-label={clearLabel}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path
                d="M10.5 5.5L5.5 10.5M5.5 5.5L10.5 10.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        )}

        {/* Dropdown icon */}
        <div className="lookup-select__trigger-icon">
          {icon || (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path
                d="M4 6L8 10L12 6"
                stroke="currentColor"
                strokeWidth="1.5"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </div>
      </div>
    </div>
  );
}
