import React from 'react';

/**
 * Pagination component - pagination for server-side data
 */

interface PaginationProps {
  currentPage: number;
  totalCount: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  className?: string;
  i18n?: {
    previousPage?: string;
    nextPage?: string;
    pageLabel?: (pageNum: number) => string;
    recordsInfo?: (start: number, end: number, total: number) => string;
    firstPage?: string;
    lastPage?: string;
    pageSizeLabel?: (size: number) => string;
  };
}

export function Pagination({
  currentPage,
  totalCount,
  pageSize,
  onPageChange,
  className,
  i18n,
}: PaginationProps) {
  const totalPages = Math.ceil(totalCount / pageSize);

  if (totalPages <= 1) {
    return null; // Don't show pagination if only 1 page
  }

  const getVisiblePages = () => {
    const delta = 2; // Show 2 pages on each side of current
    const range: number[] = [];
    const rangeWithDots: (number | '...')[] = [];

    for (
      let i = Math.max(2, currentPage - delta);
      i <= Math.min(totalPages - 1, currentPage + delta);
      i++
    ) {
      range.push(i);
    }

    if (currentPage - delta > 2) {
      rangeWithDots.push(1, '...');
    } else {
      rangeWithDots.push(1);
    }

    rangeWithDots.push(...range);

    if (currentPage + delta < totalPages - 1) {
      rangeWithDots.push('...', totalPages);
    } else if (totalPages > 1) {
      rangeWithDots.push(totalPages);
    }

    return rangeWithDots;
  };

  const visiblePages = getVisiblePages();

  const startRecord = (currentPage - 1) * pageSize + 1;
  const endRecord = Math.min(currentPage * pageSize, totalCount);

  return (
    <div className={`lookup-select__pagination ${className || ''}`}>
      {i18n?.pageSizeLabel && <span className="lookup-select__sr-only">{i18n.pageSizeLabel(pageSize)}</span>}
      <div className="lookup-select__pagination-info">
        {totalCount > 0
          ? (i18n?.recordsInfo
              ? i18n.recordsInfo(startRecord, endRecord, totalCount)
              : `${startRecord}-${endRecord} / ${totalCount} records`)
          : '0 records'}
      </div>

      <div className="lookup-select__pagination-controls">
        {/* Previous button */}
        <button
          type="button"
          className="lookup-select__pagination-button"
          disabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
          aria-label={i18n?.previousPage || 'Previous page'}
        >
          ‹
        </button>

        {/* Page numbers */}
        {visiblePages.map((page, index) => {
          if (page === '...') {
            return (
              <span
                key={`dots-${index}`}
                className="lookup-select__pagination-dots"
              >
                ...
              </span>
            );
          }

          const pageNum = page;
          const boundaryLabel = pageNum === 1 ? i18n?.firstPage
            : pageNum === totalPages ? i18n?.lastPage : undefined;
          const pageLabel = i18n?.pageLabel?.(pageNum) ?? `Page ${pageNum}`;
          return (
            <button
              key={pageNum}
              type="button"
              className={`
                lookup-select__pagination-button
                ${currentPage === pageNum ? 'lookup-select__pagination-button--active' : ''}
              `}
              onClick={() => onPageChange(pageNum)}
              aria-label={boundaryLabel ? `${boundaryLabel}, ${pageLabel}` : pageLabel}
              aria-current={currentPage === pageNum ? 'page' : undefined}
            >
              {pageNum}
            </button>
          );
        })}

        {/* Next button */}
        <button
          type="button"
          className="lookup-select__pagination-button"
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          aria-label={i18n?.nextPage || 'Next page'}
        >
          ›
        </button>
      </div>
    </div>
  );
}
