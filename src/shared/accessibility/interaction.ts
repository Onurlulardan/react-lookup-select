import type { KeyboardEvent, MouseEvent } from 'react';

const interactive = 'button, a[href], input, select, textarea, label, summary, [contenteditable]:not([contenteditable="false"]), [role="button"], [role="link"], [role="checkbox"], [tabindex]';

export function isNestedControl(event: MouseEvent<HTMLElement>) {
  const target = event.target as Element;
  if (!event.currentTarget.contains(target)) return true;
  const control = target.closest?.(interactive);
  return Boolean(control && control !== event.currentTarget && event.currentTarget.contains(control));
}

export function isConfirmShortcut(event: Pick<KeyboardEvent, 'key' | 'ctrlKey' | 'metaKey' | 'altKey'>) {
  return event.key === 'Enter' && (event.ctrlKey || event.metaKey) && !event.altKey;
}
