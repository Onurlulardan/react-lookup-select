import type { i18nStrings } from '../localization.types';

export const tr: i18nStrings = {
  triggerPlaceholder: 'Seçiniz',
  searchPlaceholder: 'Ara...',
  confirmText: 'Uygula',
  cancelText: 'Vazgeç',
  modalTitle: 'Kayıt Seç',
  emptyText: 'Kayıt bulunamadı',
  loadingText: 'Yükleniyor...',
  errorPrefix: 'Hata:',
  selectedCount: (n: number) => `${n} seçildi`,
  clearText: 'Temizle',
  selectAllLabel: 'Tümünü seç',
  selectRowLabel: (rowText: string) => `${rowText} seçeneğini seç`,
  sortColumnLabel: (columnTitle: string) =>
    `${columnTitle} kolonuna göre sırala`,
  closeModalLabel: 'Modalı kapat',
  paginationInfo: (current: number, total: number) =>
    `Sayfa ${current} / ${total}`,
  totalRecords: (total: number) => `${total} kayıt`,
  pageSize: (size: number) => `${size} kayıt göster`,
  firstPage: 'İlk',
  lastPage: 'Son',
  previousPage: 'Önceki',
  nextPage: 'Sonraki',
  searchResults: (count: number) => `${count} sonuç bulundu`,
  clearFilters: 'Filtreleri temizle',
};
