import type { GridRenderProps, FooterRenderProps, SearchRenderProps, PaginationRenderProps, HeaderRenderProps } from 'react-lookup-select';
import type { RecordRow } from '../../fixtures/records';

export function renderCards({ data, selectedIds, onRowSelect, mapper, canToggleRow, loading, error, onRetry, onSelectAll, onClearAll }: GridRenderProps<RecordRow>) {
  if (loading) return <p role="status">Loading inventory…</p>;
  if (error) return <div role="alert">{error} {onRetry && <button type="button" onClick={onRetry}>Retry</button>}</div>;
  return <div>
    <div className="recipe-toolbar">
      {onSelectAll && <button type="button" onClick={onSelectAll}>Toggle visible records</button>}
      <button type="button" onClick={onClearAll}>Clear selection</button>
    </div>
    {!data.length && <p>No matching parts.</p>}
    <div className="recipe-cards">
      {data.map(row => <button type="button" key={mapper.getId(row)}
        aria-pressed={selectedIds.includes(mapper.getId(row))}
        disabled={canToggleRow ? !canToggleRow(row) : false}
        onClick={() => onRowSelect(row)}>
        <small>{row.code} · {row.warehouse}</small><strong>{row.name}</strong><span>{row.stock} in stock</span>
      </button>)}
    </div>
  </div>;
}
export function renderHeader({ title, onClose, selectedCount }: HeaderRenderProps<RecordRow>) {
  return <header className="recipe-header"><div><strong>{title}</strong><small> · {selectedCount} selected</small></div><button type="button" onClick={onClose}>Close</button></header>;
}
export function renderSearch({ value, onChange, label, placeholder }: SearchRenderProps) {
  return <label className="recipe-search">{label ?? 'Search'}<input value={value} onChange={event => onChange(event.target.value)} placeholder={placeholder} /></label>;
}
export function renderPages({ currentPage, totalPages, onPageChange, loading }: PaginationRenderProps) {
  return <div className="recipe-toolbar">
    <button type="button" disabled={loading || currentPage <= 1} onClick={() => onPageChange(currentPage - 1)}>Previous</button>
    <span>Page {currentPage} / {Math.max(1, totalPages)}</span>
    <button type="button" disabled={loading || currentPage >= totalPages} onClick={() => onPageChange(currentPage + 1)}>Next</button>
  </div>;
}
export function renderFooter({ selectedCount, onConfirm, onCancel, canConfirm, confirmationDisabledReason, onClearPending }: FooterRenderProps<RecordRow>) {
  return <footer className="recipe-toolbar">
    <span>{selectedCount} selected</span>
    {onClearPending && <button type="button" onClick={onClearPending}>Clear pending</button>}
    <button type="button" onClick={onCancel}>Cancel</button>
    <button type="button" disabled={canConfirm === false} title={confirmationDisabledReason} onClick={onConfirm}>Apply</button>
  </footer>;
}
