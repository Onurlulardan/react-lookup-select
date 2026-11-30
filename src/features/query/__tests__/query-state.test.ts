import { describe, expect, it } from 'vitest';
import { createQueryState, QueryManager } from '../query-state';

describe('Core Logic', () => {
  describe('createQueryState', () => {
    it('should create default query state', () => {
      const state = createQueryState();

      expect(state).toEqual({
        page: 1,
        pageSize: 20,
        search: undefined,
        sortBy: undefined,
        sortDir: undefined,
      });
    });

    it('should create query state with custom page size', () => {
      const state = createQueryState(10);

      expect(state.pageSize).toBe(10);
    });
  });

  describe('QueryManager', () => {
    it('should initialize with default state', () => {
      const manager = new QueryManager();
      const state = manager.getState();

      expect(state.page).toBe(1);
      expect(state.pageSize).toBe(20);
    });

    it('should update search and reset page', () => {
      const manager = new QueryManager();
      manager.updatePage(3);

      const state = manager.updateSearch('test');

      expect(state.search).toBe('test');
      expect(state.page).toBe(1);
    });

    it('should update page', () => {
      const manager = new QueryManager();
      const state = manager.updatePage(2);

      expect(state.page).toBe(2);
    });

    it('should update sort and reset page', () => {
      const manager = new QueryManager();
      manager.updatePage(3);

      const state = manager.updateSort('name', 'asc');

      expect(state.sortBy).toBe('name');
      expect(state.sortDir).toBe('asc');
      expect(state.page).toBe(1);
    });

    it('should update page size and reset page', () => {
      const manager = new QueryManager();
      manager.updatePage(3);

      const state = manager.updatePageSize(50);

      expect(state.pageSize).toBe(50);
      expect(state.page).toBe(1);
    });
  });
});
