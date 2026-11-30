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
  it('respects controlled modal state via open prop', () => {
    const onOpenChange = vi.fn();
    const { result, rerender } = renderHook(
      (props) => useLookupSelectState(props),
      {
        initialProps: {
          ...defaultProps(),
          open: false,
          onOpenChange,
        } as any,
      }
    );

    // Modal should follow the controlled open prop
    expect(result.current.modalOpen).toBe(false);

    // Calling openModal should not change modalOpen directly (controlled)
    act(() => {
      result.current.openModal();
    });
    // Still false because open prop is false
    expect(result.current.modalOpen).toBe(false);
    // But onOpenChange should have been called
    expect(onOpenChange).toHaveBeenCalledWith(true);

    // Parent updates the open prop
    rerender({
      ...defaultProps(),
      open: true,
      onOpenChange,
    } as any);

    expect(result.current.modalOpen).toBe(true);
  });

  it('cancelSelection calls onCancel callback', () => {
    const onCancel = vi.fn();
    const { result } = renderHook(() =>
      useLookupSelectState({ ...defaultProps(), onCancel })
    );

    act(() => {
      result.current.openModal();
    });

    act(() => {
      result.current.cancelSelection();
    });

    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('confirmSelection calls onConfirm callback', () => {
    const onConfirm = vi.fn();
    const { result } = renderHook(() =>
      useLookupSelectState({ ...defaultProps(), onConfirm })
    );

    act(() => {
      result.current.openModal();
    });

    act(() => {
      result.current.toggleRowSelection(mockUsers[2]);
    });

    act(() => {
      result.current.confirmSelection();
    });

    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onConfirm).toHaveBeenCalledWith({
      id: mockUsers[2].userId,
      text: `${mockUsers[2].name} ${mockUsers[2].surname}`,
    });
  });
});
