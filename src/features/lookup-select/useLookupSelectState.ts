import { useModalOpen } from '../modal';
import { useSelection } from '../selection';
import type { LookupSelectRuntimeProps } from './lookup-select.types';

export function useLookupSelectState<T, R>(props: LookupSelectRuntimeProps<T, R>, loadedRows?: T[]) {
  return useSelection(props, loadedRows, useModalOpen(props));
}
