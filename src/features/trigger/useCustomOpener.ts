import { useState } from 'react';
import type { RefObject } from 'react';
import { useCommitEffect } from '../../shared/hooks/useCommitEffect';

const customButtonSelector = 'button:not([data-lookup-select-fallback])';

export function findCustomOpener(wrapper: HTMLDivElement) {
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

export function useCustomOpener(root: RefObject<HTMLDivElement | null>) {
  const [opener, setOpener] = useState<HTMLButtonElement | null>(null);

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
  }, [root]);

  return opener;
}
