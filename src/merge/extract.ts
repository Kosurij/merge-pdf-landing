import { PDFDocument } from 'pdf-lib'
import { pageLimit } from './files.ts'
import { savePDF } from './source.ts'

export async function extract(source: PDFDocument, numbers: number[]) {
  const total = source.getPageCount()
  if (!numbers.length || numbers.length > pageLimit || new Set(numbers).size !== numbers.length ||
    numbers.some(n => !Number.isSafeInteger(n) || n < 1 || n > total)) {
    return { error: 'selection' } as const
  }
  const output = await PDFDocument.create()
  const indices = numbers.map(number => number - 1).sort((a, b) => a - b)
  for (const page of await output.copyPages(source, indices)) output.addPage(page)
  return savePDF(output)
}
