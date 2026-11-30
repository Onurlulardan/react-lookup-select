import type React from 'react';
import type { SelectMode, ValueMapper } from '../selection';

export interface TriggerProps<T> {
  isOpen: boolean;
  onToggle: () => void;
  selectedItems: T[];
  selectedCount?: number;
  pendingSelectionLabel?: string;
  removeDisabledReason?: string;
  placeholder?: string;
  icon?: React.ReactNode;
  mapper: ValueMapper<T>;
  mode?: SelectMode;
  className?: string;
  style?: React.CSSProperties;
  renderTrigger?: (selected: T | T[] | null) => React.ReactNode;
  onClear?: () => void;
  onRemoveTag?: (item: T) => void;
  triggerRef?: (node: HTMLElement | null) => void;
  dialogId?: string;
  clearLabel?: string;
  tagClassName?: string;
  tagStyle?: React.CSSProperties;
  removeTagLabel?: (text: string) => string;
}
