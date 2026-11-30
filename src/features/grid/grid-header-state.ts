import { canSelectRow, getPageSelection } from '../selection';
import type { GridProps } from './grid.types';

type HeaderStateOptions<T> = Pick<GridProps<T>,
  'data' | 'mode' | 'mapper' | 'selectableRow' | 'isRowSelected' | 'currentSort' | 'onSort'
>;

/** Shared selection and sort behavior; each grid retains its own DOM structure. */
export function getGridHeaderState<T>({
  data, mode, mapper, selectableRow, isRowSelected, currentSort, onSort,
}: HeaderStateOptions<T>) {
  const pageSelection = mode === 'multiple'
    ? getPageSelection(
        data,
        (row) => mapper.getId(row),
        (row) => canSelectRow(row, mapper, selectableRow),
        isRowSelected
      )
    : undefined;

  const handleSort = (columnKey: string) => {
    const direction = currentSort?.sortBy === columnKey && currentSort.sortDir === 'asc'
      ? 'desc' : 'asc';
    onSort?.(columnKey, direction);
  };

  const getSortIcon = (columnKey: string) =>
    currentSort?.sortBy !== columnKey ? '↕' : currentSort.sortDir === 'asc' ? '↑' : '↓';

  const getAriaSort = (columnKey: string): 'ascending' | 'descending' | undefined =>
    currentSort?.sortBy === columnKey
      ? currentSort.sortDir === 'desc' ? 'descending' : 'ascending'
      : undefined;

  return { pageSelection, handleSort, getSortIcon, getAriaSort };
}
