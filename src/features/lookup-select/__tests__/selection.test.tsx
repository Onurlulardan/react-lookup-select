import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { useLookupSelectState } from '../useLookupSelectState';
import { createMockUsers, mockMapper, mockColumns } from '../../../testing';

const mockUsers = createMockUsers(5);

function defaultProps() {
  return {
    columns: mockColumns as any,
    mapper: mockMapper,
    data: mockUsers,
  };
}

describe('useLookupSelectState', () => {
  it('returns initial state with modalOpen false and empty selections', () => {
    const { result } = renderHook(() => useLookupSelectState(defaultProps()));

    expect(result.current.modalOpen).toBe(false);
    expect(result.current.committedRows).toEqual([]);
    expect(result.current.draftRows).toEqual([]);
  });

  it('openModal sets modalOpen to true', () => {
    const { result } = renderHook(() => useLookupSelectState(defaultProps()));

    act(() => {
      result.current.openModal();
    });

    expect(result.current.modalOpen).toBe(true);
  });

  it('cancelSelection discards the draft and keeps the committed rows', () => {
    const { result } = renderHook(() =>
      useLookupSelectState({
        ...defaultProps(),
        mode: 'multiple',
        defaultValue: [mockUsers[0]],
      })
    );

    act(() => {
      result.current.openModal();
    });
    expect(result.current.draftRows).toEqual([mockUsers[0]]);

    act(() => {
      result.current.toggleRowSelection(mockUsers[1]);
    });
    expect(result.current.draftRows).toEqual([mockUsers[0], mockUsers[1]]);
    expect(result.current.committedRows).toEqual([mockUsers[0]]);

    act(() => {
      result.current.cancelSelection();
    });

    expect(result.current.committedRows).toEqual([mockUsers[0]]);
    expect(result.current.draftRows).toEqual([mockUsers[0]]);
    expect(result.current.modalOpen).toBe(false);
  });

  it('toggleRowSelection adds and removes rows', () => {
    const { result } = renderHook(() =>
      useLookupSelectState({ ...defaultProps(), mode: 'multiple', defaultOpen: true })
    );

    // Add first row
    act(() => {
      result.current.toggleRowSelection(mockUsers[0]);
    });
    expect(result.current.draftRows).toEqual([mockUsers[0]]);
    expect(result.current.isRowSelected(mockUsers[0])).toBe(true);

    // Add second row
    act(() => {
      result.current.toggleRowSelection(mockUsers[1]);
    });
    expect(result.current.draftRows).toEqual([mockUsers[0], mockUsers[1]]);

    // Remove first row by toggling again
    act(() => {
      result.current.toggleRowSelection(mockUsers[0]);
    });
    expect(result.current.draftRows).toEqual([mockUsers[1]]);
    expect(result.current.isRowSelected(mockUsers[0])).toBe(false);
  });

  it('clearSelections empties all selections', () => {
    const { result } = renderHook(() =>
      useLookupSelectState({ ...defaultProps(), mode: 'multiple', defaultOpen: true })
    );

    act(() => {
      result.current.toggleRowSelection(mockUsers[0]);
      result.current.toggleRowSelection(mockUsers[1]);
    });
    expect(result.current.draftRows).toEqual([mockUsers[0], mockUsers[1]]);

    act(() => {
      result.current.clearSelections();
    });

    expect(result.current.draftRows).toEqual([]);
  });

  it('confirmSelection calls onChange with mapped value', () => {
    const onChange = vi.fn();
    const { result } = renderHook(() =>
      useLookupSelectState({
        ...defaultProps(),
        mode: 'single',
        returnShape: 'id-text',
        onChange,
      })
    );

    act(() => {
      result.current.openModal();
    });

    act(() => {
      result.current.toggleRowSelection(mockUsers[0]);
    });

    act(() => {
      result.current.confirmSelection();
    });

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith({
      id: mockUsers[0].userId,
      text: `${mockUsers[0].name} ${mockUsers[0].surname}`,
    });
    expect(result.current.committedRows).toEqual([mockUsers[0]]);
    expect(result.current.modalOpen).toBe(false);
  });

});
