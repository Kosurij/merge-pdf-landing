import type { PDFDocument } from 'pdf-lib'
import { openSingle, split, type SplitResult } from './split.ts'

// Keep the parsed source in this worker between the page count and export.
let pdf: PDFDocument | undefined
const send = (result: SplitResult) => self.postMessage(result)
self.onmessage = async ({ data }: MessageEvent<File[] | number>) => {
  try {
    if (Array.isArray(data)) {
      pdf = undefined
      const source = await openSingle(data)
      if (typeof source === 'string') return send({ error: source })
      pdf = source
      send({ count: pdf.getPageCount() })
    } else {
      send(pdf ? await split(pdf, data) : { error: 'count' })
    }
  } catch {
    send({ error: 'invalid' })
  }
}
