import { PDFDocument } from 'pdf-lib'
import { appendPDF, savePDF, type SourceError } from './source.ts'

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
    const error = await appendPDF(output, file)
    if (error) return { error, position }
  }
  return savePDF(output)
}
