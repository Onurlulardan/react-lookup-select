import type { resolveTranslations } from '../localization';
import type { LookupSelectRuntimeProps } from './lookup-select.types';
import type { useLookupData } from './useLookupData';
import type { useLookupSelectState } from './useLookupSelectState';

export type LookupView<T, R> = {
  props: LookupSelectRuntimeProps<T, R>;
  data: ReturnType<typeof useLookupData<T, R>>;
  selection: ReturnType<typeof useLookupSelectState<T, R>>;
  texts: ReturnType<typeof resolveTranslations>;
};
