import { tr } from './tr';
import { en } from './en';
import { de } from './de';
import { fr } from './fr';
import { es } from './es';

export { tr, en, de, fr, es };

/**
 * Default locales export
 */
export const locales = {
  tr,
  en,
  de,
  fr,
  es,
} as const;

export type SupportedLocale = keyof typeof locales;
