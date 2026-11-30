import type { RefObject } from 'react';
import { useCommitEffect } from '../../shared/hooks/useCommitEffect';

export function useModalTheme(
  isOpen: boolean,
  portalTarget: HTMLElement | null,
  overlayRef: RefObject<HTMLDivElement | null>,
  themeRootRef?: RefObject<HTMLDivElement | null>,
  themeClassName?: string,
) {
  useCommitEffect(() => {
    const overlay = overlayRef.current;
    const root = themeRootRef?.current;
    const window = root?.ownerDocument.defaultView;
    if (!isOpen || !overlay || !root || !window) return;

    const mirrored = new Set<string>();
    const syncTheme = () => {
      const computed = window.getComputedStyle(root);
      for (const name of mirrored) overlay.style.removeProperty(name);
      mirrored.clear();
      for (const name of new Set([...Array.from(computed), ...Array.from(root.style)])) {
        if (!name.startsWith('--')) continue;
        overlay.style.setProperty(name, computed.getPropertyValue(name));
        mirrored.add(name);
      }
    };
    syncTheme();

    // The instance may inherit overrides from an ancestor theme or root class.
    const Observer = window.MutationObserver;
    const observer = Observer && new Observer(syncTheme);
    for (let element: HTMLElement | null = root; element; element = element.parentElement) {
      observer?.observe(element, { attributes: true, attributeFilter: ['class', 'style'] });
    }
    window.addEventListener('resize', syncTheme);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', syncTheme);
      for (const name of mirrored) overlay.style.removeProperty(name);
    };
  }, [isOpen, portalTarget, themeRootRef, themeClassName]);
}
