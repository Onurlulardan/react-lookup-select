import type { QueryState } from '../query';

/**
 * DataSource function return result
 * @template T - Data type
 */
export type DataSourceResult<T> = {
  /** Row data */
  rows: T[];
  /** Total record count */
  total: number;
};

/**
 * Server-side data source function
 * @template T - Data type
 */
export type DataSourceFn<T> = (q: QueryState) => Promise<DataSourceResult<T>>;
