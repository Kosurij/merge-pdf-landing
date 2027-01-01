import { localPath } from '../i18n/locale.ts'

export const mergerPath = '/tools/merge-pdf/'
export const splitterPath = '/tools/split-pdf/'
export const toolPaths = {
  extract: '/tools/extract-pdf-pages/',
  combine: '/tools/combine-pdf-and-jpg/',
  jpeg: '/tools/jpg-to-pdf/',
  png: '/tools/png-to-pdf/',
  webp: '/tools/webp-to-pdf/',
} as const

export const landingPages = {
  '/demo/': 'demo',
  '/company/': 'company',
  '/company/about/': 'about',
  '/company/contact/': 'contact',
  '/legal/': 'legal',
  '/legal/privacy/': 'privacy',
  '/legal/terms/': 'terms',
  '/legal/refund/': 'refund',
  '/tools/': 'tools',
  [splitterPath]: 'tool_split_pdf',
  [toolPaths.extract]: 'tool_extract_pages',
  [toolPaths.combine]: 'tool_combine_pdf_jpg',
  [toolPaths.jpeg]: 'tool_jpg_to_pdf',
  [toolPaths.png]: 'tool_png_to_pdf',
  [toolPaths.webp]: 'tool_webp_to_pdf',
  '/': 'home',
  [mergerPath]: 'merge_pdf',
  '/guides/add-pages-to-pdf/': 'add_pages',
  '/guides/split-pdf/': 'split_pdf',
  '/guides/extract-pages-from-pdf/': 'extract_pages',
} as const

export function landingPage(path: string) {
  const key = localPath(path, 'en').replace(/\/index\.html$/, '/').replace(/\/?$/, '/') as keyof typeof landingPages
  return Object.hasOwn(landingPages, key) ? landingPages[key] : undefined
}

export const placements = ['header', 'hero', 'rating', 'pricing', 'footer', 'tool', 'limit', 'result', 'guide', 'video'] as const
export type Placement = typeof placements[number]
