import { describe, expect, it } from 'vitest';
import { createMockUsers, mockMapper } from '../../../testing';
import { mapReturnValue } from '../selection-output';

describe('Core Logic', () => {
  const mockData = createMockUsers(5);
  describe('mapReturnValue', () => {
    const selectedRows = [mockData[0], mockData[1]];

    it('should return id-text for single mode', () => {
      const result = mapReturnValue([mockData[0]], {
        returnShape: 'id-text',
        mapper: mockMapper,
        mode: 'single',
      });

      expect(result).toEqual({
        id: 1,
        text: 'User 1 Surname 1',
      });
    });

    it('should return id-text array for multiple mode', () => {
      const result = mapReturnValue(selectedRows, {
        returnShape: 'id-text',
        mapper: mockMapper,
        mode: 'multiple',
      });

      expect(result).toEqual([
        { id: 1, text: 'User 1 Surname 1' },
        { id: 2, text: 'User 2 Surname 2' },
      ]);
    });

    it('should return row object for single mode', () => {
      const result = mapReturnValue([mockData[0]], {
        returnShape: 'row',
        mapper: mockMapper,
        mode: 'single',
      });

      expect(result).toEqual(mockData[0]);
    });

    it('should return row array for multiple mode', () => {
      const result = mapReturnValue(selectedRows, {
        returnShape: 'row',
        mapper: mockMapper,
        mode: 'multiple',
      });

      expect(result).toEqual([mockData[0], mockData[1]]);
    });

    it('should return custom mapped value', () => {
      const returnMap = {
        map: (row: any) => ({
          fullName: `${row.name} ${row.surname}`,
          age: row.age,
        }),
      };

      const result = mapReturnValue(selectedRows, {
        returnShape: 'custom',
        returnMap,
        mapper: mockMapper,
        mode: 'multiple',
      });

      expect(result).toEqual([
        { fullName: 'User 1 Surname 1', age: 21 },
        { fullName: 'User 2 Surname 2', age: 22 },
      ]);
    });

    it('should return null for empty single selection', () => {
      const result = mapReturnValue([], {
        returnShape: 'id-text',
        mapper: mockMapper,
        mode: 'single',
      });

      expect(result).toBeNull();
    });

    it('should return empty array for empty multiple selection', () => {
      const result = mapReturnValue([], {
        returnShape: 'id-text',
        mapper: mockMapper,
        mode: 'multiple',
      });

      expect(result).toEqual([]);
    });

    it('should throw error for custom shape without returnMap', () => {
      expect(() => {
        mapReturnValue([mockData[0]], {
          returnShape: 'custom',
          mapper: mockMapper,
          mode: 'single',
        });
      }).toThrow('returnMap is required when returnShape is "custom"');
    });
  });
});
