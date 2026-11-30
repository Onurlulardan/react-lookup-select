import { useCallback, useState } from 'react';

export function useModalOpen({ open, defaultOpen = false, onOpenChange }: {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const [internalModalOpen, setInternalModalOpen] = useState(defaultOpen);
  const modalOpen = open ?? internalModalOpen;
  const handleModalOpenChange = useCallback((next: boolean) => {
    if (open === undefined) setInternalModalOpen(next);
    onOpenChange?.(next);
  }, [open, onOpenChange]);
  const openModal = useCallback(() => handleModalOpenChange(true), [handleModalOpenChange]);

  return { modalOpen, openModal, handleModalOpenChange };
}
