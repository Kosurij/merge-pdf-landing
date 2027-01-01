export const mergerPath = '/tools/merge-pdf/'
export const splitterPath = '/tools/split-pdf/'
export const samplePaths = {
  extract: '/tools/extract-pdf-pages/',
  combine: '/tools/combine-pdf-and-jpg/',
  convert: '/tools/webp-to-pdf/',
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
  [samplePaths.extract]: 'tool_extract_pages',
  [samplePaths.combine]: 'tool_combine_pdf_jpg',
  [samplePaths.convert]: 'tool_webp_to_pdf',
  '/': 'home',
  [mergerPath]: 'merge_pdf',
  '/guides/add-pages-to-pdf/': 'add_pages',
  '/guides/split-pdf/': 'split_pdf',
  '/guides/extract-pages-from-pdf/': 'extract_pages',
} as const

export function landingPage(path: string) {
  const key = path.replace(/\/index\.html$/, '/').replace(/\/?$/, '/') as keyof typeof landingPages
  return Object.hasOwn(landingPages, key) ? landingPages[key] : undefined
}

export const placements = ['header', 'hero', 'rating', 'pricing', 'footer', 'tool', 'limit', 'result', 'guide', 'video'] as const
export type Placement = typeof placements[number]
