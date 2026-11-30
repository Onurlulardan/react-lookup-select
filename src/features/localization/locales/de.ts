import type { i18nStrings } from '../localization.types';

export const de: i18nStrings = {
  triggerPlaceholder: 'Auswählen...',
  searchPlaceholder: 'Suchen...',
  confirmText: 'Anwenden',
  cancelText: 'Abbrechen',
  modalTitle: 'Datensatz auswählen',
  emptyText: 'Keine Datensätze gefunden',
  loadingText: 'Lädt...',
  errorPrefix: 'Fehler:',
  selectedCount: (n: number) => `${n} ausgewählt`,
  clearText: 'Löschen',
  selectAllLabel: 'Alle auswählen',
  selectRowLabel: (rowText: string) => `${rowText} auswählen`,
  sortColumnLabel: (columnTitle: string) => `Nach ${columnTitle} sortieren`,
  closeModalLabel: 'Modal schließen',
  paginationInfo: (current: number, total: number) =>
    `Seite ${current} von ${total}`,
  totalRecords: (total: number) => `${total} Datensätze`,
  pageSize: (size: number) => `${size} Datensätze anzeigen`,
  firstPage: 'Erste',
  lastPage: 'Letzte',
  previousPage: 'Vorherige',
  nextPage: 'Nächste',
  searchResults: (count: number) => `${count} Ergebnisse gefunden`,
  clearFilters: 'Filter löschen',
};
