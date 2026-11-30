import type { QueryState } from './query.types';

export function createQueryState(pageSize: number = 20): QueryState {
  return {
    page: 1,
    pageSize,
    search: undefined,
    sortBy: undefined,
    sortDir: undefined,
  };
}

/**
 * Query state update functions
 */
export class QueryManager {
  private state: QueryState;

  constructor(initialState?: Partial<QueryState>) {
    this.state = { ...createQueryState(), ...initialState };
  }

  /**
   * Update search term - returns to page 1
   */
  updateSearch(search: string): QueryState {
    this.state = { ...this.state, search, page: 1 };
    return this.state;
  }

  /**
   * Update pagination
   */
  updatePage(page: number): QueryState {
    this.state = { ...this.state, page };
    return this.state;
  }

  /**
   * Update sorting - returns to page 1
   */
  updateSort(sortBy: string, sortDir: 'asc' | 'desc'): QueryState {
    this.state = { ...this.state, sortBy, sortDir, page: 1 };
    return this.state;
  }

  /**
   * Update page size - returns to page 1
   */
  updatePageSize(pageSize: number): QueryState {
    this.state = { ...this.state, pageSize, page: 1 };
    return this.state;
  }

  /**
   * Get current state
   */
  getState(): QueryState {
    return this.state;
  }
}
