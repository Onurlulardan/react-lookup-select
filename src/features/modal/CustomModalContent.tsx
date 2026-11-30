import React from 'react';
import { useCommitEffect } from '../../shared/hooks/useCommitEffect';
import { isConfirmShortcut } from '../../shared/accessibility/interaction';
import { hasActiveDialog } from './modal-stack';
import { ModalAnnouncements } from './ModalAnnouncements';

export function CustomModalContent({ isOpen, onConfirm, selection, status, children }: {
  isOpen: boolean;
  onConfirm: () => void;
  selection: string;
  status: string;
  children: React.ReactNode;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [active, setActive] = React.useState(false);
  useCommitEffect(() => {
    const content = ref.current;
    if (!isOpen || !content) {
      setActive(false);
      return;
    }
    const document = content.ownerDocument;
    const window = document.defaultView;
    const dialogSelector = '[role="dialog"], [role="alertdialog"], dialog';
    // Custom renderers own activity. Use focus in their semantic dialog, or in the
    // supplied content when no dialog element is exposed.
    const scope = content.closest(dialogSelector) ?? content;
    const update = (element: EventTarget | null) => {
      const focused = element as Element | null;
      setActive(Boolean(focused && typeof focused.closest === 'function' &&
        scope.contains(focused) &&
        (!scope.matches(dialogSelector) || focused.closest(dialogSelector) === scope) &&
        focused.getClientRects().length > 0 &&
        !focused.closest('[inert], [hidden], [aria-hidden="true"]') && !hasActiveDialog(document)));
    };
    const sync = () => update(document.activeElement);
    const focusIn = (event: FocusEvent) => update(event.target);
    const focusOut = (event: FocusEvent) => update(event.relatedTarget);
    const blur = () => setActive(false);
    document.addEventListener('focusin', focusIn);
    document.addEventListener('focusout', focusOut);
    window?.addEventListener('blur', blur);
    window?.addEventListener('focus', sync);
    const Observer = window?.MutationObserver;
    const observer = Observer && new Observer(sync);
    observer?.observe(scope, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['inert', 'hidden', 'aria-hidden', 'class', 'style'],
    });
    sync();
    return () => {
      document.removeEventListener('focusin', focusIn);
      document.removeEventListener('focusout', focusOut);
      window?.removeEventListener('blur', blur);
      window?.removeEventListener('focus', sync);
      observer?.disconnect();
    };
  }, [isOpen]);

  return (
    <div ref={ref} className="lookup-select__custom-modal-content" onKeyDown={(event) => {
      if (!isOpen || event.defaultPrevented || event.nativeEvent.isComposing ||
          !isConfirmShortcut(event) || !event.currentTarget.contains(event.target as Node) ||
          hasActiveDialog(event.currentTarget.ownerDocument)) return;
      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat) onConfirm();
    }}>
      {children}
      <ModalAnnouncements active={isOpen && active} selection={selection} status={status} />
    </div>
  );
}
