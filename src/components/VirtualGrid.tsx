import React from 'react';
import { canSelectRow, getPageSelection } from '../internal/core';
import {
  ColumnDef,
  ValueMapper,
  SelectMode,
  VirtualizationConfig,
} from '../internal/types';

interface VirtualGridProps<T> {
  data: T[];
  columns: ColumnDef<T>[];
  mode: SelectMode;
  mapper: ValueMapper<T>;
  onPageToggle: () => void;
  onRowToggle: (row: T) => void;
  isRowSelected: (row: T) => boolean;
  selectableRow?: (row: T) => boolean;
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
  emptyText?: string;
  className?: string;
  style?: React.CSSProperties;
  currentSort?: { sortBy?: string; sortDir?: 'asc' | 'desc' };
  onSort?: (sortBy: string, sortDir: 'asc' | 'desc') => void;
  virtualization: VirtualizationConfig;
}

interface VirtualItem<T> {
  index: number;
  row: T;
  style: React.CSSProperties;
}

export function VirtualGrid<T = any>(props: VirtualGridProps<T>) {
  const {
    data,
    columns,
    mode,
    mapper,
    onPageToggle,
    onRowToggle,
    isRowSelected,
    selectableRow,
    loading,
    error,
    onRetry,
    emptyText,
    className,
    style,
    currentSort,
    onSort,
    virtualization,
  } = props;

  const containerRef = React.useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = React.useState(0);
  const [actualContainerHeight, setActualContainerHeight] = React.useState(
    virtualization.containerHeight
  );

  // Update actual container height when container is available
  React.useEffect(() => {
    if (containerRef.current) {
      const updateHeight = () => {
        if (containerRef.current) {
          setActualContainerHeight(containerRef.current.clientHeight);
        }
      };

      updateHeight();

      const resizeObserver = new ResizeObserver(updateHeight);
      resizeObserver.observe(containerRef.current);

      return () => resizeObserver.disconnect();
    }
  }, []);

  // Calculate visible range
  const itemCount = data.length;
  const { rowHeight, overscan } = virtualization;

  const startIndex = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan);
  const endIndex = Math.min(
    itemCount - 1,
    Math.floor((scrollTop + actualContainerHeight) / rowHeight) + overscan
  );

  const visibleItems: VirtualItem<T>[] = React.useMemo(() => {
    const items = [];
    for (let i = startIndex; i <= endIndex; i++) {
      items.push({
        index: i,
        row: data[i],
        style: {
          position: 'absolute' as const,
          top: i * rowHeight,
          left: 0,
          right: 0,
          height: rowHeight,
        },
      });
    }
    return items;
  }, [startIndex, endIndex, data, rowHeight]);

  const handleScroll = React.useCallback((e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  }, []);

  const totalHeight = itemCount * rowHeight;

  // Loading state
  if (loading) {
    return (
      <div className="lookup-select__grid-state">
        <div className="lookup-select__loading">
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="lookup-select__grid-state">
        <div className="lookup-select__error">
          <p>Error: {error}</p>
          {onRetry && (
            <button
              type="button"
              className="lookup-select__button lookup-select__button--secondary"
              onClick={onRetry}
            >
              Retry
            </button>
          )}
        </div>
      </div>
    );
  }

  // Empty state
  if (data.length === 0) {
    return (
      <div className="lookup-select__grid-state">
        <div className="lookup-select__empty">
          <p>{emptyText}</p>
        </div>
      </div>
    );
  }

  const handleSort = (columnKey: string) => {
    if (onSort) {
      const newSortDir =
        currentSort?.sortBy === columnKey && currentSort.sortDir === 'asc'
          ? 'desc'
          : 'asc';
      onSort(columnKey, newSortDir);
    }
  };

  const getSortIcon = (columnKey: string) => {
    if (currentSort?.sortBy !== columnKey) {
      return '↕'; // Both directions
    }
    return currentSort.sortDir === 'asc' ? '↑' : '↓';
  };

  const isEligible = (row: T) => canSelectRow(row, mapper, selectableRow);
  const pageSelection = mode === 'multiple'
    ? getPageSelection(data, (row) => mapper.getId(row), isEligible, isRowSelected)
    : undefined;

  return (
    <div
      className={`lookup-select__virtual-grid ${className || ''}`}
      style={style}
    >
      {/* Header */}
      <div className="lookup-select__grid-header">
        <table className="lookup-select__table">
          <thead>
            <tr>
              {pageSelection && (
                <th className="lookup-select__header-cell lookup-select__header-cell--checkbox">
                  <input
                    type="checkbox"
                    className="lookup-select__checkbox"
                    checked={pageSelection.checked}
                    disabled={pageSelection.eligibleRows.length === 0}
                    ref={(input) => {
                      if (input) input.indeterminate = pageSelection.indeterminate;
                    }}
                    onChange={onPageToggle}

                    aria-label="Select all"
                  />
                </th>
              )}
              {columns.map((column) => (
                <th
                  key={String(column.key)}
                  className={`lookup-select__header-cell ${column.sortable ? 'lookup-select__header-cell--sortable' : ''}`}
                  style={{ width: column.width }}
                >
                  <div className="lookup-select__header-content">
                    <span>{column.title}</span>
                    {column.sortable && (
                      <button
                        type="button"
                        className="lookup-select__sort-button"
                        aria-label={`Sort by ${column.title} column`}
                        onClick={() => handleSort(String(column.key))}
                      >
                        {getSortIcon(String(column.key))}
                      </button>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
        </table>
      </div>

      {/* Virtual Scrollable Body */}
      <div
        ref={containerRef}
        className="lookup-select__virtual-container"
        style={{
          flex: 1,
          overflow: 'auto',
          position: 'relative',
        }}
        onScroll={handleScroll}
      >
        <div
          className="lookup-select__virtual-content"
          style={{
            height: totalHeight,
            position: 'relative',
          }}
        >
          {visibleItems.map((item) => {
            const selected = isRowSelected(item.row);
            return (
              <VirtualRow<T>
                key={item.index}
                item={item}
                columns={columns}
                mode={mode}
                isSelected={selected}
                isSelectable={selected || isEligible(item.row)}
                onToggle={() => onRowToggle(item.row)}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}

// Memoized Virtual Row Component
function VirtualRowComponent<T>({
  item,
  columns,
  mode,
  isSelected,
  isSelectable,
  onToggle,
}: {
  item: VirtualItem<T>;
  columns: ColumnDef<T>[];
  mode: SelectMode;
  isSelected: boolean;
  isSelectable: boolean;
  onToggle: () => void;
}) {
  const { row, style } = item;

  return (
    <div
      className={`lookup-select__virtual-row ${isSelected ? 'lookup-select__row--selected' : ''} ${!isSelectable ? 'lookup-select__row--disabled' : ''}`}
      style={style}
      onClick={isSelectable ? onToggle : undefined}
    >
      <table className="lookup-select__table">
        <tbody>
          <tr>
            {mode === 'multiple' && (
              <td className="lookup-select__cell lookup-select__cell--checkbox">
                <input
                  type="checkbox"
                  className="lookup-select__checkbox"
                  checked={isSelected}
                  disabled={!isSelectable}
                  onChange={onToggle}
                  onClick={(e) => e.stopPropagation()}
                />
              </td>
            )}
            {columns.map((column) => (
              <td
                key={String(column.key)}
                className="lookup-select__cell"
                style={{ width: column.width }}
              >
                {column.render
                  ? column.render(row, item.index)
                  : String(row[column.key as keyof T] ?? '')}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}

const VirtualRow = React.memo(
  VirtualRowComponent
) as typeof VirtualRowComponent;
