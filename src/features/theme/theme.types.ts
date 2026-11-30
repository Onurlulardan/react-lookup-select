import type { CSSProperties } from 'react';

/**
 * Theme types
 */
export type Theme = 'default' | 'dark' | 'minimal' | 'compact';

/**
 * Size variants
 */
export type Size = 'small' | 'medium' | 'large';

/**
 * CSS class names - class override for each part
 */
export type ClassNames = {
  /** Root container class */
  root?: string;
  /** Trigger class */
  trigger?: string;
  /** Modal class */
  modal?: string;
  /** Header class */
  header?: string;
  /** Footer class */
  footer?: string;
  /** Grid class */
  grid?: string;
  /** Row class */
  row?: string;
  /** Cell class */
  cell?: string;
  /** Selected item chip/tag class */
  tag?: string;
};

export type PartStyle = CSSProperties | (CSSProperties & {
  [name: `--${string}`]: string | number | undefined;
});

/**
 * Inline style injection areas
 */
export type Styles = Partial<{
  /** Root container styles */
  root: PartStyle;
  /** Trigger styles */
  trigger: PartStyle;
  /** Modal styles */
  modal: PartStyle;
  /** Header styles */
  header: PartStyle;
  /** Footer styles */
  footer: PartStyle;
  /** Grid styles */
  grid: PartStyle;
  /** Row styles */
  row: PartStyle;
  /** Cell styles */
  cell: PartStyle;
  /** Tag styles */
  tag: PartStyle;
}>;

/**
 * Theme tokens - can be bridged with CSS variables
 */
export type ThemeTokens = Partial<{
  /** Primary color */
  colorPrimary: string;
  /** Background color */
  colorBg: string;
  /** Text color */
  colorText: string;
  /** Border radius */
  borderRadius: string | number;
  /** Spacing multiplier */
  spacing: number;
}>;
