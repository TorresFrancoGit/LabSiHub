import { useCanvasStore } from '../store/useCanvasStore';
import type { Locale } from '../types/scene';
import { en } from './en';
import { es, type LocaleDict } from './es';

export type { LocaleDict };

export function getLocaleDict(locale: Locale = 'es'): LocaleDict {
  return locale === 'en' ? en : es;
}

export function useI18n(): { locale: Locale; t: LocaleDict } {
  const locale = useCanvasStore((s) => s.locale);
  return { locale, t: getLocaleDict(locale) };
}
