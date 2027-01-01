import { EncryptedPDFError, PDFDocument, PDFName } from 'pdf-lib'

export type SourceError = 'protected' | 'invalid' | 'form'

export async function readPDF(file: File): Promise<PDFDocument | SourceError> {
  try {
    const source = await PDFDocument.load(await file.arrayBuffer(), { updateMetadata: false })
    if (!source.getPageCount()) return 'invalid'
    // Copying pages alone drops the document-level form and its values.
    const form = source.catalog.getAcroForm()
    if (form && (form.dict.has(PDFName.of('XFA')) || form.getFields().length)) return 'form'
    return source
  } catch (error) {
    return error instanceof EncryptedPDFError ? 'protected' : 'invalid'
  }
}

export async function openSingle(files: File[], mode: 'split' | 'extract') {
  if (files.length !== 1) return 'count'
  const pdf = await readPDF(files[0])
  if (mode === 'split' && typeof pdf !== 'string' && pdf.getPageCount() < 2) return 'short'
  return pdf
}

export async function appendPDF(output: PDFDocument, file: File) {
  const source = await readPDF(file)
  if (typeof source === 'string') return source
  try {
    const pages = await output.copyPages(source, source.getPageIndices())
    for (const page of pages) output.addPage(page)
  } catch {
    return 'invalid' as const
  }
}

export async function savePDF(output: PDFDocument) {
  const bytes = await output.save()
  return { pdf: new Blob([bytes as Uint8Array<ArrayBuffer>], { type: 'application/pdf' }), pages: output.getPageCount() }
}
