import React from 'react';
import { isNestedControl } from '../hooks/useAccessibility';
import { LookupSelectProps } from '../internal/types';
import { useCommitEffect } from '../internal/state';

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
  triggerRef?: (node: HTMLElement | null) => void;
  dialogId?: string;
  clearLabel?: string;
}

function CustomTrigger({
  children, isOpen, onToggle, className, style, triggerRef, dialogId, label,
}: Pick<TriggerProps<unknown>, 'isOpen' | 'onToggle' | 'className' | 'style' | 'triggerRef' | 'dialogId'> & {
  children: React.ReactNode;
  label: string;
}) {
  const root = React.useRef<HTMLDivElement>(null);
  const fallback = React.useRef<HTMLButtonElement>(null);
  const [opener, setOpener] = React.useState<HTMLButtonElement | null>(null);

  useCommitEffect(() => {
    const wrapper = root.current;
    if (!wrapper) return;
    // A direct button preserves the original renderer contract. Wrapped openers can opt in.
    const findOpener = () => setOpener(
      wrapper.querySelector<HTMLButtonElement>('button[data-lookup-select-trigger]') ??
      wrapper.querySelector<HTMLButtonElement>(':scope > button:not([data-lookup-select-fallback])')
    );
    findOpener();
    const Observer = wrapper.ownerDocument.defaultView?.MutationObserver;
    const observer = Observer && new Observer(findOpener);
    observer?.observe(wrapper, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-lookup-select-trigger'] });
    return () => observer?.disconnect();
  }, []);

  useCommitEffect(() => {
    triggerRef?.(opener ?? fallback.current);
    return () => triggerRef?.(null);
  }, [opener, triggerRef]);

  useCommitEffect(() => {
    if (!opener) return;
    const attributes: [string, string | undefined][] = [
      ['aria-haspopup', 'dialog'],
      ['aria-expanded', String(isOpen)],
    ];
    if (dialogId) attributes.push(['aria-controls', isOpen ? dialogId : undefined]);
    const previous = attributes.map(([name]) => opener.getAttribute(name));
    attributes.forEach(([name, value]) => {
      if (value !== undefined) opener.setAttribute(name, value);
      else opener.removeAttribute(name);
    });
    return () => attributes.forEach(([name], index) => {
      const value = previous[index];
      if (value === null) opener.removeAttribute(name);
      else opener.setAttribute(name, value);
    });
  }, [opener, dialogId, isOpen, children]);

  return (
    <div
      ref={root}
      className={`lookup-select__custom-trigger ${className ?? ''}`}
      style={style}
      onClick={(event) => {
        if (event.defaultPrevented || opener?.matches(':disabled, [aria-disabled="true"]')) return;
        const target = event.target as Node;
        if (opener?.contains(target) || !isNestedControl(event)) onToggle();
      }}
    >
      {!opener && (
        <button
          ref={fallback}
          type="button"
          data-lookup-select-fallback=""
          className="lookup-select__sr-only lookup-select__custom-trigger-fallback"
          aria-label={label}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          aria-controls={isOpen ? dialogId : undefined}
          onClick={onToggle}
        />
      )}
      {children}
    </div>
  );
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

  const label = selectedItems.length > 0 ? selectedItems.map((item) => mapper.getText(item)).join(', ') : placeholder;

  // Use custom trigger if available
  if (renderTrigger) {
    return (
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
