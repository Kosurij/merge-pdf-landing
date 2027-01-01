import { Zip, ZipPassThrough } from 'fflate'
import { PDFDocument } from 'pdf-lib'
import { readPDF, type SourceError } from './source.ts'

export type SplitResult =
  | { count: number }
  | { zip: Blob; parts: number }
  | { error: SourceError | 'count' | 'short' | 'interval' | 'tooLarge' }

export async function openSingle(files: File[]) {
  if (files.length !== 1) return 'count'
  const pdf = await readPDF(files[0])
  if (typeof pdf !== 'string' && pdf.getPageCount() < 2) return 'short'
  return pdf
}

export async function split(pdf: PDFDocument, interval: number): Promise<SplitResult> {
  const total = pdf.getPageCount()
  if (!Number.isSafeInteger(interval) || interval < 1 || interval >= total) return { error: 'interval' }
  const parts = Math.ceil(total / interval)
  // The ZIP writer uses classic, 32-bit offsets and a 16-bit file count.
  if (parts >= 0xffff) return { error: 'tooLarge' }
  const chunks: Blob[] = []
  let size = 0
  const archive = new Zip((error, chunk) => {
    if (error) throw error
    size += chunk.length
    chunks.push(new Blob([chunk as Uint8Array<ArrayBuffer>]))
  })
  for (let start = 0; start < total; start += interval) {
    const part = await PDFDocument.create()
    const length = Math.min(interval, total - start)
    const pages = await part.copyPages(pdf, Array.from({ length }, (_, index) => start + index))
    for (const page of pages) part.addPage(page)
    const number = String(start / interval + 1).padStart(String(parts).length, '0')
    const file = new ZipPassThrough('Part-' + number + '.pdf')
    archive.add(file)
    file.push(await part.save(), true)
    if (size >= 0xffffffff) return { error: 'tooLarge' }
  }
  archive.end()
  if (size >= 0xffffffff) return { error: 'tooLarge' }
  return { zip: new Blob(chunks, { type: 'application/zip' }), parts }
}
