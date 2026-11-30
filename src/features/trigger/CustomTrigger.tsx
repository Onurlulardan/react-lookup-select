import React from 'react';
import { isNestedControl } from '../../shared/accessibility/interaction';
import { useCommitEffect } from '../../shared/hooks/useCommitEffect';
import type { TriggerProps } from './trigger.types';
import { findCustomOpener, useCustomOpener } from './useCustomOpener';

export function CustomTrigger({
  children, isOpen, onToggle, className, style, triggerRef, dialogId, label,
}: Pick<TriggerProps<unknown>, 'isOpen' | 'onToggle' | 'className' | 'style' | 'triggerRef' | 'dialogId'> & {
  children: React.ReactNode;
  label: string;
}) {
  const root = React.useRef<HTMLDivElement>(null);
  const fallback = React.useRef<HTMLButtonElement>(null);
  const opener = useCustomOpener(root);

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
