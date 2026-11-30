import React, { useEffect, useState } from 'react';

/** Keep the live region mounted and populate it only for the active dialog. */
function useScreenReaderAnnouncements(active: boolean, selection: string, status: string) {
  const [messages, setMessages] = useState({ selection: '', status: '' });
  useEffect(() => {
    setMessages((previous) => {
      const next = active ? { selection, status } : { selection: '', status: '' };
      return previous.selection === next.selection && previous.status === next.status ? previous : next;
    });
  }, [active, selection, status]);
  return messages;
}

export function ModalAnnouncements({ active, selection, status }: {
  active: boolean;
  selection: string;
  status: string;
}) {
  const messages = useScreenReaderAnnouncements(active, selection, status);
  return (
    <>
      <div className="lookup-select__sr-only" role="status" aria-atomic="true">{active ? messages.status : ''}</div>
      <div className="lookup-select__sr-only" role="status" aria-atomic="true">{active ? messages.selection : ''}</div>
    </>
  );
}
