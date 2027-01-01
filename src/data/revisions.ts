import { localeFromPath } from '../i18n/locale'
import { landingPage, type landingPages } from './paths'

// Editorial dates survive shallow checkouts and rebuilds that only change assets.
// Require a date for every public route, including newly added tools.
type Page = (typeof landingPages)[keyof typeof landingPages]
const launch = '2027-01-01'
const revised: Record<Page, string> = {
  home: launch,
  tools: launch,
  merge_pdf: launch,
  tool_split_pdf: launch,
  tool_extract_pages: launch,
  tool_combine_pdf_jpg: launch,
  tool_jpg_to_pdf: launch,
  tool_png_to_pdf: launch,
  tool_webp_to_pdf: launch,
  add_pages: launch,
  split_pdf: launch,
  extract_pages: launch,
  demo: launch,
  company: launch,
  about: launch,
  contact: launch,
  legal: launch,
  privacy: launch,
  terms: '2026-12-11',
  refund: '2026-12-11',
}

export function dateModified(path: string) {
  const page = landingPage(path)
  if (!page) throw new Error('Missing public route for ' + path)
  return localeFromPath(path) === 'en' ? revised[page] : launch
}
