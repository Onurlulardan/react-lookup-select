import type { i18nStrings } from '../localization.types';

export const es: i18nStrings = {
  triggerPlaceholder: 'Seleccionar...',
  searchPlaceholder: 'Buscar...',
  confirmText: 'Aplicar',
  cancelText: 'Cancelar',
  modalTitle: 'Seleccionar registro',
  emptyText: 'No se encontraron registros',
  loadingText: 'Cargando...',
  errorPrefix: 'Error:',
  selectedCount: (n: number) => `${n} seleccionado(s)`,
  clearText: 'Limpiar',
  selectAllLabel: 'Seleccionar todo',
  selectRowLabel: (rowText: string) => `Seleccionar ${rowText}`,
  sortColumnLabel: (columnTitle: string) => `Ordenar por ${columnTitle}`,
  closeModalLabel: 'Cerrar modal',
  paginationInfo: (current: number, total: number) =>
    `Página ${current} de ${total}`,
  totalRecords: (total: number) => `${total} registros`,
  pageSize: (size: number) => `Mostrar ${size} registros`,
  firstPage: 'Primero',
  lastPage: 'Último',
  previousPage: 'Anterior',
  nextPage: 'Siguiente',
  searchResults: (count: number) => `${count} resultados encontrados`,
  clearFilters: 'Limpiar filtros',
};
