import type { PDFDocument } from 'pdf-lib'
import { merge, type MergeResult } from './merge.ts'
import { openSingle } from './source.ts'
import { extract } from './extract.ts'
import { split, type SplitResult } from './split.ts'
import { imagePDF } from './images.ts'
import { isConverter, type Mode } from './files.ts'

export type Request = { mode: Mode; files: File[] }
  | { mode: 'extract'; pages: number[] }
  | { mode: 'split'; interval: number }
export type Result = MergeResult | SplitResult | Awaited<ReturnType<typeof extract>> | Awaited<ReturnType<typeof imagePDF>>

// A single job owns the worker. Split and Extract keep their source here
// between reading the page count and exporting the chosen pages.
let source: { mode: 'extract' | 'split'; pdf: PDFDocument } | undefined

async function processFiles(data: Request): Promise<Result> {
  if ('files' in data) {
    source = undefined
    const { mode, files } = data
    if (mode === 'merge') return merge(files)
    if (mode === 'combine' || isConverter(mode)) return imagePDF(mode, files)
    const pdf = await openSingle(files, mode)
    if (typeof pdf === 'string') return { error: pdf }
    source = { mode, pdf }
    return { count: pdf.getPageCount() }
  }
  if (!source || source.mode !== data.mode) return { error: 'count' }
  return data.mode === 'split' ? split(source.pdf, data.interval) : extract(source.pdf, data.pages)
}

self.onmessage = async ({ data }: MessageEvent<Request>) => {
  try {
    self.postMessage(await processFiles(data))
  } catch {
    self.postMessage({ error: 'invalid' })
  }
}
