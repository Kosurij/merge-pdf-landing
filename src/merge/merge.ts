import { EncryptedPDFError, PDFDocument, PDFName } from 'pdf-lib'

export type MergeResult =
  | { pdf: Blob; pages: number }
  | { error: 'count' | 'protected' | 'form' | 'invalid'; position?: number }

// Only whole documents are supported. Keep this check at the processing boundary
// as well as in the picker so a batch can never be silently truncated.
export async function merge(files: File[]): Promise<MergeResult> {
  if (files.length !== 2) return { error: 'count' }
  const output = await PDFDocument.create()
  for (const [index, file] of files.entries()) {
    const position = index + 1
    try {
      const source = await PDFDocument.load(await file.arrayBuffer(), { updateMetadata: false })
      if (!source.getPageCount()) return { error: 'invalid', position }
      // Copying pages alone drops the document-level form and its values.
      const form = source.catalog.getAcroForm()
      if (form && (form.dict.has(PDFName.of('XFA')) || form.getFields().length)) {
        return { error: 'form', position }
      }
      const pages = await output.copyPages(source, source.getPageIndices())
      for (const page of pages) output.addPage(page)
    } catch (error) {
      return { error: error instanceof EncryptedPDFError ? 'protected' : 'invalid', position }
    }
  }
  const bytes = await output.save()
  return { pdf: new Blob([bytes as Uint8Array<ArrayBuffer>], { type: 'application/pdf' }), pages: output.getPageCount() }
}
