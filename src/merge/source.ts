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
