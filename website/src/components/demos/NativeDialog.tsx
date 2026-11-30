import { useEffect, useRef } from 'react';
import type { ModalRenderProps } from 'react-lookup-select';
import type { RecordRow } from '../../fixtures/records';

export default function NativeDialog({ isOpen, onClose, title, header, children }: ModalRenderProps<RecordRow>) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
    return () => { if (dialog.open) dialog.close(); };
  }, [isOpen]);
  return <dialog ref={ref} className="recipe-dialog" aria-label={title ?? 'Select inventory'}
    onCancel={event => { event.preventDefault(); onClose(); }}>
    {header ?? <header className="recipe-header"><strong>{title}</strong><button type="button" onClick={onClose}>Close</button></header>}
    <div className="recipe-content">{children}</div>
  </dialog>;
}
