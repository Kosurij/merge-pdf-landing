import mergeDemo from '../assets/demos/merge.mp4?url'
import splitDemo from '../assets/demos/split.mp4?url'
import extractDemo from '../assets/demos/extract.mp4?url'
import convertDemo from '../assets/demos/convert.mp4?url'
import type { Mode } from '../merge/files'

const converter = { id: 'converter', demo: convertDemo, caption: 'convert' } as const

// Shared by the tool markup and its WebApplication schema.
export const picker = {
  merge: { id: 'merger', demo: mergeDemo, caption: 'merge' },
  split: { id: 'splitter', demo: splitDemo, caption: 'split' },
  extract: { id: 'extractor', demo: extractDemo, caption: 'extract' },
  combine: { id: 'combiner', demo: mergeDemo, caption: 'merge' },
  jpeg: converter,
  png: converter,
  webp: converter,
} as const satisfies Record<Mode, { id: string; demo: string; caption: string }>
