export const mergerPath = '/tools/merge-pdf/'
export const landingPages = {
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

export const placements = ['header', 'hero', 'rating', 'pricing', 'footer', 'tool', 'limit', 'result', 'guide'] as const
export type Placement = typeof placements[number]
