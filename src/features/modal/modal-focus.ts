const focusableSelector = 'a[href], area[href], button, input, select, textarea, iframe, summary, audio[controls], video[controls], [tabindex], [contenteditable]:not([contenteditable="false"])';

export function canFocus(element: HTMLElement) {
  return !element.matches(':disabled, [aria-disabled="true"]') &&
    !element.closest('[hidden], [inert], [aria-hidden="true"]') &&
    element.getClientRects().length > 0 &&
    element.ownerDocument.defaultView?.getComputedStyle(element).visibility === 'visible';
}

export function tabbable(dialog: HTMLElement) {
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

export function focusDialog(dialog: HTMLElement) {
  const targets = tabbable(dialog);
  (targets.find((target) => target.hasAttribute('data-autofocus')) ?? targets[0] ?? dialog)
    .focus({ preventScroll: true });
}
