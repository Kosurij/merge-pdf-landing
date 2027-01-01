import { PDFDocument } from 'pdf-lib'
import { readPDF, type SourceError } from './source.ts'

export type MergeResult =
  | { pdf: Blob; pages: number }
  | { error: 'count' | SourceError; position?: number }

// Only whole documents are supported. Keep this check at the processing boundary
// as well as in the picker so a batch can never be silently truncated.
export async function merge(files: File[]): Promise<MergeResult> {
  if (files.length !== 2) return { error: 'count' }
  const output = await PDFDocument.create()
  for (const [index, file] of files.entries()) {
    const position = index + 1
    const source = await readPDF(file)
    if (typeof source === 'string') return { error: source, position }
    try {
      const pages = await output.copyPages(source, source.getPageIndices())
      for (const page of pages) output.addPage(page)
    } catch {
      return { error: 'invalid', position }
    }
  }
  const bytes = await output.save()
  return { pdf: new Blob([bytes as Uint8Array<ArrayBuffer>], { type: 'application/pdf' }), pages: output.getPageCount() }
}
