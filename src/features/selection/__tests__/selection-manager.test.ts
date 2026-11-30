import { describe, expect, it } from 'vitest';
import { createMockUsers, mockMapper } from '../../../testing';
import { createSelectionState } from '../selection-state';
import { SelectionManager } from '../selection-manager';

describe('Core Logic', () => {
  const mockData = createMockUsers(5);
  describe('createSelectionState', () => {
    it('should create empty selection state', () => {
      const state = createSelectionState();

      expect(state.selectedIds).toEqual(new Set());
      expect(state.selectedRows).toEqual(new Map());
    });
  });

  describe('SelectionManager', () => {
    it('should initialize with empty state', () => {
      const manager = new SelectionManager('single', mockMapper);
      const state = manager.getState();

      expect(state.selectedIds).toEqual(new Set());
      expect(state.selectedRows).toEqual(new Map());
    });

    it('should select row in single mode', () => {
      const manager = new SelectionManager('single', mockMapper);
      const state = manager.toggleRow(mockData[0]);

      expect(state.selectedIds).toEqual(new Set([1]));
      expect(state.selectedRows.get(1)).toEqual(mockData[0]);
    });

    it('should replace selection in single mode', () => {
      const manager = new SelectionManager('single', mockMapper);

      manager.toggleRow(mockData[0]);
      const state = manager.toggleRow(mockData[1]);

      expect(state.selectedIds).toEqual(new Set([2]));
      expect(state.selectedRows.get(2)).toEqual(mockData[1]);
      expect(state.selectedRows.has(1)).toBe(false);
    });

    it('should add to selection in multiple mode', () => {
      const manager = new SelectionManager('multiple', mockMapper);

      manager.toggleRow(mockData[0]);
      const state = manager.toggleRow(mockData[1]);

      expect(state.selectedIds).toEqual(new Set([1, 2]));
      expect(state.selectedRows.size).toBe(2);
    });

    it('should remove from selection when toggling selected row', () => {
      const manager = new SelectionManager('multiple', mockMapper);

      manager.toggleRow(mockData[0]);
      manager.toggleRow(mockData[1]);
      const state = manager.toggleRow(mockData[0]);

      expect(state.selectedIds).toEqual(new Set([2]));
      expect(state.selectedRows.has(1)).toBe(false);
      expect(state.selectedRows.get(2)).toEqual(mockData[1]);
    });

    it('should check if row is selected', () => {
      const manager = new SelectionManager('single', mockMapper);

      expect(manager.isRowSelected(mockData[0])).toBe(false);

      manager.toggleRow(mockData[0]);
      expect(manager.isRowSelected(mockData[0])).toBe(true);
    });

    it('should get selected rows as array', () => {
      const manager = new SelectionManager('multiple', mockMapper);

      manager.toggleRow(mockData[0]);
      manager.toggleRow(mockData[1]);

      const selectedRows = manager.getSelectedRows();
      expect(selectedRows).toHaveLength(2);
      expect(selectedRows).toContain(mockData[0]);
      expect(selectedRows).toContain(mockData[1]);
    });

    it('should clear all selections', () => {
      const manager = new SelectionManager('multiple', mockMapper);

      manager.toggleRow(mockData[0]);
      manager.toggleRow(mockData[1]);

      const state = manager.clearSelection();
      expect(state.selectedIds.size).toBe(0);
      expect(state.selectedRows.size).toBe(0);
    });
  });
});
