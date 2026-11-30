/**
 * Query state - pagination, search and sorting information
 */
export type QueryState = {
  /** Page number */
  page: number;
  /** Page size */
  pageSize: number;
  /** Search text */
  search?: string;
  /** Sort column */
  sortBy?: string;
  /** Sort direction */
  sortDir?: 'asc' | 'desc';
};
