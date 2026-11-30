import { isConfirmShortcut } from '../hooks/useAccessibility';

interface DialogEntry {
  dialog: HTMLElement;
  overlay: HTMLElement;
  restore: HTMLElement | null;
  close: () => void;
  confirm?: () => void;
  setActive: (active: boolean) => void;
}

function ownsFocus(entry: DialogEntry, node: Node | null) {
  // Portals belong to the focus scope when their host is inside the dialog.
  // A portal mounted elsewhere in the document cannot be attributed safely.
  return entry.dialog.contains(node);
}

const stacks = new WeakMap<Document, { entries: DialogEntry[]; unlock: () => void }>();

export function hasActiveDialog(document: Document) {
  return Boolean(stacks.get(document)?.entries.length);
}

const focusableSelector = 'a[href], area[href], button, input, select, textarea, iframe, summary, audio[controls], video[controls], [tabindex], [contenteditable]:not([contenteditable="false"])';

function canFocus(element: HTMLElement) {
  return !element.matches(':disabled, [aria-disabled="true"]') &&
    !element.closest('[hidden], [inert], [aria-hidden="true"]') &&
    element.getClientRects().length > 0 &&
    element.ownerDocument.defaultView?.getComputedStyle(element).visibility === 'visible';
}

function tabbable(dialog: HTMLElement) {
  return Array.from(dialog.querySelectorAll<HTMLElement>(focusableSelector))
    .filter((element) => {
      if (element.tabIndex < 0 && !(
        element.isContentEditable && !element.hasAttribute('tabindex') &&
        !element.parentElement?.isContentEditable
      )) return false;
      return canFocus(element);
    })
    .sort((left, right) => (left.tabIndex || Infinity) - (right.tabIndex || Infinity));
}

function focusDialog(dialog: HTMLElement) {
  const targets = tabbable(dialog);
  (targets.find((target) => target.hasAttribute('data-autofocus')) ?? targets[0] ?? dialog)
    .focus({ preventScroll: true });
}

function lockScroll(body: HTMLElement) {
  const style = body.style;
  const properties = ['overflow', 'overflow-x', 'overflow-y'];
  const original = properties.map((name) => [name, style.getPropertyValue(name), style.getPropertyPriority(name)] as const);
  style.setProperty('overflow', 'hidden', 'important');
  return () => {
    properties.forEach((name) => style.removeProperty(name));
    original.forEach(([name, value, priority]) => {
      if (value) style.setProperty(name, value, priority);
    });
  };
}

export function registerDialog(entry: DialogEntry) {
  const document = entry.dialog.ownerDocument;
  let stack = stacks.get(document);
  if (!stack) {
    stack = { entries: [], unlock: lockScroll(document.body) };
    stacks.set(document, stack);
  }
  const { entries: dialogs, unlock } = stack;
  const previous = dialogs[dialogs.length - 1];
  const activeElement = document.activeElement;
  const HTMLElement = document.defaultView?.HTMLElement;
  if (previous && HTMLElement && activeElement instanceof HTMLElement && ownsFocus(previous, activeElement)) {
    entry.restore = activeElement;
  }
  dialogs.push(entry);

  const setActive = (target: DialogEntry, active: boolean) => {
    target.overlay.toggleAttribute('inert', !active);
    target.setActive(active);
  };
  setActive(entry, true);
  focusDialog(entry.dialog);
  if (previous) setActive(previous, false);
  const isTop = () => dialogs[dialogs.length - 1] === entry;

  const handleKey = (event: KeyboardEvent) => {
    if (!isTop() || event.defaultPrevented || event.isComposing) return;
    const target = event.target === document || event.target === document.defaultView
      ? document.activeElement
      : event.target as Node;
    if (event.key === 'Escape') {
      if (!event.repeat && ownsFocus(entry, target)) {
        event.preventDefault();
        entry.close();
      }
    } else if (entry.confirm && isConfirmShortcut(event)) {
      if (!ownsFocus(entry, target)) return;
      event.preventDefault();
      if (!event.repeat) entry.confirm();
    } else if (event.key === 'Tab') {
      const targets = tabbable(entry.dialog);
      const active = document.activeElement;
      const index = targets.findIndex((target) => target === active);
      if (index < 0 || (event.shiftKey ? index === 0 : index === targets.length - 1)) {
        event.preventDefault();
        const next = event.shiftKey ? targets[targets.length - 1] : targets[0];
        (next ?? entry.dialog).focus();
      }
    }
  };

  const handleFocus = (event: FocusEvent) => {
    if (isTop() && !ownsFocus(entry, event.target as Node)) focusDialog(entry.dialog);
  };
  // Let widgets consume the key in their own subtree or at the document first.
  const keyTarget: Window | Document = document.defaultView ?? document;
  keyTarget.addEventListener('keydown', handleKey as EventListener);
  document.addEventListener('focusin', handleFocus);
  const Observer = document.defaultView?.MutationObserver;
  const observer = Observer && new Observer(() => {
    if (!isTop()) return;
    const active = document.activeElement;
    const HTMLElement = document.defaultView?.HTMLElement;
    if (!ownsFocus(entry, active) ||
        (HTMLElement && active instanceof HTMLElement && !canFocus(active))) {
      focusDialog(entry.dialog);
    }
  });
  observer?.observe(entry.dialog, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['hidden', 'inert', 'disabled', 'aria-hidden', 'aria-disabled', 'style', 'class'],
  });

  return () => {
    const wasTop = isTop();
    keyTarget.removeEventListener('keydown', handleKey as EventListener);
    document.removeEventListener('focusin', handleFocus);
    observer?.disconnect();
    dialogs.splice(dialogs.indexOf(entry), 1);
    for (const dialog of dialogs) {
      if (ownsFocus(entry, dialog.restore)) dialog.restore = entry.restore;
    }

    if (!dialogs.length) {
      stacks.delete(document);
      unlock();
    }
    if (wasTop) {
      const next = dialogs[dialogs.length - 1];
      if (next) setActive(next, true);
      if (entry.restore?.isConnected && (!next || ownsFocus(next, entry.restore))) {
        entry.restore.focus({ preventScroll: true });
      }
      if (next && !ownsFocus(next, document.activeElement)) {
        focusDialog(next.dialog);
      }
    }
  };
}

