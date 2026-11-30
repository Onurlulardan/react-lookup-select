import type { QueryState } from '../query';

export type SearchRenderProps = {
  /** Current search value */
  value: string;
  /** Search change callback */
  onChange: (value: string) => void;
  /** Search placeholder */
  placeholder?: string;
  /** Loading state */
  loading?: boolean;
  /** Clear search callback */
  onClear?: () => void;
  clearLabel?: string;
  label?: string;
  query?: QueryState;
};
