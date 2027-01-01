export const languages = {
  en: { label: 'English', tag: 'en', og: 'en_US' },
  es: { label: 'Español', tag: 'es', og: 'es_ES' },
  ko: { label: '한국어', tag: 'ko', og: 'ko_KR' },
  ja: { label: '日本語', tag: 'ja', og: 'ja_JP' },
  de: { label: 'Deutsch', tag: 'de', og: 'de_DE' },
  'pt-br': { label: 'Português (Brasil)', tag: 'pt-BR', og: 'pt_BR' },
  it: { label: 'Italiano', tag: 'it', og: 'it_IT' },
  fr: { label: 'Français', tag: 'fr', og: 'fr_FR' },
} as const
export type Locale = keyof typeof languages
export const locales = Object.keys(languages) as Locale[]
export function localeFromPath(path: string): Locale {
  return locales.find(key => key !== 'en' && (path === '/' + key || path.startsWith('/' + key + '/'))) ?? 'en'
}
export function localPath(path: string, locale: Locale): string {
  const from = localeFromPath(path)
  const suffix = from === 'en' ? path : path.slice(from.length + 1) || '/'
  return locale === 'en' ? suffix : '/' + locale + suffix
}

// A future English-only pilot can list ['en'] here until its translations ship.
const available: Record<string, Locale[]> = {}
export function translations(path: string) {
  return available[localPath(path, 'en')] ?? locales
}
