import React from 'react';
import type { GridProps } from './grid.types';

export function GridState<T>({
  loading, error, data, className, style, loadingText, mode, columns, errorPrefix, onRetry, retryText, emptyText,
}: Pick<GridProps<T>, 'loading' | 'error' | 'data' | 'className' | 'style' |
  'loadingText' | 'mode' | 'columns' | 'errorPrefix' | 'onRetry' | 'retryText' | 'emptyText'>) {
  // Loading state - skeleton rows
  if (loading) {
    return (
      <div className={`lookup-select__grid ${className || ''}`} style={style}>
        <span className="lookup-select__sr-only">{loadingText}</span>
        <table className="lookup-select__table" aria-hidden="true">
          <thead>
            <tr>
              {mode === 'multiple' && (
                <th className="lookup-select__header-cell lookup-select__header-cell--checkbox" />
              )}
              {columns.map((column) => (
                <th key={String(column.key)} className="lookup-select__header-cell">
                  {column.title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 5 }).map((_, i) => (
              <tr key={i} className="lookup-select__grid-row lookup-select__grid-row--skeleton">
                {mode === 'multiple' && (
                  <td className="lookup-select__cell" />
                )}
                {columns.map((col, j) => (
                  <td key={j} className="lookup-select__cell">
                    <div className="lookup-select__skeleton-line" />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  // Error state with retry
  if (error) {
    return (
      <div className={`lookup-select__grid-state ${className ?? ''}`} style={style}>
        <div className="lookup-select__error">
          <p>{errorPrefix} {error}</p>
          {onRetry && (
            <button
              type="button"
              className="lookup-select__button lookup-select__button--secondary"
              onClick={onRetry}
            >
              {retryText}
            </button>
          )}
        </div>
      </div>
    );
  }

  // Empty state
  if (data.length === 0) {
    return (
      <div className={`lookup-select__grid-state ${className ?? ''}`} style={style}>
        <div className="lookup-select__empty">
          <p>{emptyText}</p>
        </div>
      </div>
    );
  }
  return null;
}

/**
 * Loading Spinner component
 */
export function LoadingSpinner() {
  return (
    <div className="lookup-select__loading-spinner">
      <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
        <circle
          cx="10"
          cy="10"
          r="8"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="12.566"
          strokeDashoffset="12.566"
        >
          <animate
            attributeName="stroke-dasharray"
            dur="1.5s"
            values="0 12.566;6.283 6.283;0 12.566"
            repeatCount="indefinite"
          />
          <animate
            attributeName="stroke-dashoffset"
            dur="1.5s"
            values="0;-6.283;-12.566"
            repeatCount="indefinite"
          />
        </circle>
      </svg>
    </div>
  );
}
