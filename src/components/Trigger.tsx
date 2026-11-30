import React from 'react';
import { isNestedControl } from '../hooks/useAccessibility';
import { LookupSelectProps } from '../internal/types';

/**
 * Trigger component - ComboBox appearance, opens modal when clicked
 */

interface TriggerProps<T> {
  isOpen: boolean;
  onToggle: () => void;
  selectedItems: T[];
  placeholder?: string;
  icon?: React.ReactNode;
  mapper: LookupSelectProps<T>['mapper'];
  mode: LookupSelectProps<T>['mode'];
  className?: string;
  style?: React.CSSProperties;
  renderTrigger?: (selected: T | T[] | null) => React.ReactNode;
  onClear?: () => void;
  onRemoveTag?: (item: T) => void;
  triggerRef?: React.Ref<HTMLElement>;
  dialogId?: string;
  clearLabel?: string;
}

export function Trigger<T>({
  isOpen,
  onToggle,
  selectedItems,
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
}: TriggerProps<T>) {
  const selectedValue =
    mode === 'single' ? selectedItems[0] ?? null : selectedItems;

  const handleTriggerKey = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget || event.ctrlKey || event.metaKey) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onToggle();
    }
  };

  // Use custom trigger if available
  if (renderTrigger) {
    return (
      <div
        ref={triggerRef as React.Ref<HTMLDivElement>}
        role="button"
        tabIndex={0}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={isOpen ? dialogId : undefined}
        onClick={(event) => { if (!isNestedControl(event)) onToggle(); }}
        onKeyDown={handleTriggerKey}
        className={className}
        style={style}
      >
        {renderTrigger(selectedValue)}
      </div>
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
        ref={triggerRef as React.Ref<HTMLButtonElement>}
        type="button"
        className="lookup-select__trigger-open"
        aria-label={selectedItems.length > 0 ? selectedItems.map((item) => mapper.getText(item)).join(', ') : placeholder}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={isOpen ? dialogId : undefined}
        onClick={onToggle}
      />
      <div className="lookup-select__trigger-content">
        {selectedItems.length === 0 ? (
          <span className="lookup-select__placeholder">{placeholder}</span>
        ) : mode === 'single' ? (
          <span className="lookup-select__selected-text">
            {mapper.getText(selectedItems[0])}
          </span>
        ) : (
          <div className="lookup-select__tags">
            {selectedItems.slice(0, 3).map((item) => (
              <span
                key={JSON.stringify(mapper.getId(item))}
                className="lookup-select__tag"
              >
                {mapper.getText(item)}
                <button
                  type="button"
                  className="lookup-select__tag-remove"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveTag?.(item);
                  }}
                  aria-label={`Remove ${mapper.getText(item)}`}
                >
                  ×
                </button>
              </span>
            ))}
            {selectedItems.length > 3 && (
              <span className="lookup-select__tag lookup-select__tag--more">
                +{selectedItems.length - 3} more
              </span>
            )}
          </div>
        )}
      </div>

      <div className="lookup-select__trigger-actions">
        {/* Clear button - only show if there are selections */}
        {selectedItems.length > 0 && onClear && (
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
