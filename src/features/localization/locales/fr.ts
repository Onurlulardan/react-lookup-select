import type { i18nStrings } from '../localization.types';

export const fr: i18nStrings = {
  triggerPlaceholder: 'Sélectionner...',
  searchPlaceholder: 'Rechercher...',
  confirmText: 'Appliquer',
  cancelText: 'Annuler',
  modalTitle: 'Sélectionner un enregistrement',
  emptyText: 'Aucun enregistrement trouvé',
  loadingText: 'Chargement...',
  errorPrefix: 'Erreur:',
  selectedCount: (n: number) => `${n} sélectionné(s)`,
  clearText: 'Effacer',
  selectAllLabel: 'Tout sélectionner',
  selectRowLabel: (rowText: string) => `Sélectionner ${rowText}`,
  sortColumnLabel: (columnTitle: string) => `Trier par ${columnTitle}`,
  closeModalLabel: 'Fermer le modal',
  paginationInfo: (current: number, total: number) =>
    `Page ${current} de ${total}`,
  totalRecords: (total: number) => `${total} enregistrements`,
  pageSize: (size: number) => `Afficher ${size} enregistrements`,
  firstPage: 'Premier',
  lastPage: 'Dernier',
  previousPage: 'Précédent',
  nextPage: 'Suivant',
  searchResults: (count: number) => `${count} résultats trouvés`,
  clearFilters: 'Effacer les filtres',
};
