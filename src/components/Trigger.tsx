import React from 'react';
import { isNestedControl } from '../hooks/useAccessibility';
import type { SelectMode, ValueMapper } from '../internal/types';
import { useCommitEffect } from '../internal/state';

/**
 * Trigger component - ComboBox appearance, opens modal when clicked
 */

interface TriggerProps<T> {
  isOpen: boolean;
  onToggle: () => void;
  selectedItems: T[];
  selectedCount?: number;
  pendingSelectionLabel?: string;
  removeDisabledReason?: string;
  placeholder?: string;
  icon?: React.ReactNode;
  mapper: ValueMapper<T>;
  mode?: SelectMode;
  className?: string;
  style?: React.CSSProperties;
  renderTrigger?: (selected: T | T[] | null) => React.ReactNode;
  onClear?: () => void;
  onRemoveTag?: (item: T) => void;
  triggerRef?: (node: HTMLElement | null) => void;
  dialogId?: string;
  clearLabel?: string;
  tagClassName?: string;
  tagStyle?: React.CSSProperties;
  removeTagLabel?: (text: string) => string;
}

const customButtonSelector = 'button:not([data-lookup-select-fallback])';

function findCustomOpener(wrapper: HTMLDivElement) {
  const buttons = Array.from(wrapper.querySelectorAll<HTMLButtonElement>(customButtonSelector));
  const marked = buttons.filter((button) => button.hasAttribute('data-lookup-select-trigger'));
  if (marked.length > 0) return marked.length === 1 ? marked[0] : null;
  return buttons.length === 1 ? buttons[0] : null;
}

function changesCustomButtons(records: MutationRecord[]) {
  return records.some((record) => {
    if (record.type === 'attributes') {
      return (record.target as Element).matches(customButtonSelector);
    }
    return [...Array.from(record.addedNodes), ...Array.from(record.removedNodes)].some((node) => {
      if (node.nodeType !== 1) return false;
      const element = node as Element;
      return element.matches(customButtonSelector) || Boolean(element.querySelector(customButtonSelector));
    });
  });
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
    let current: HTMLButtonElement | null = null;
    const syncOpener = () => {
      const next = findCustomOpener(wrapper);
      if (current === next) return;
      current = next;
      setOpener(next);
    };
    syncOpener();
    const Observer = wrapper.ownerDocument.defaultView?.MutationObserver;
    const observer = Observer && new Observer((records) => {
      if (changesCustomButtons(records)) syncOpener();
    });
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
        if (event.defaultPrevented) return;
        const current = findCustomOpener(event.currentTarget);
        if (current?.matches(':disabled, [aria-disabled="true"]')) return;
        const target = event.target as Node;
        if (current?.contains(target) || (!current && fallback.current?.contains(target)) ||
            !isNestedControl(event)) {
          triggerRef?.(current ?? fallback.current);
          onToggle();
        }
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
