import { useState } from 'react';
import type { RefObject } from 'react';
import { useCommitEffect } from '../../shared/hooks/useCommitEffect';

export function useModalPortal(isOpen: boolean, themeRootRef?: RefObject<HTMLDivElement | null>) {
  const [portalTarget, setPortalTarget] = useState<HTMLElement | null>(null);

  useCommitEffect(() => {
    if (isOpen) {
      const owner = themeRootRef?.current?.ownerDocument ??
        (typeof document === 'undefined' ? undefined : document);
      setPortalTarget(owner?.body ?? null);
    }
  }, [isOpen, themeRootRef]);

  return portalTarget;
}
