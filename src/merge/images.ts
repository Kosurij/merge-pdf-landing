import { PDFDocument } from 'pdf-lib'
import { fileRules, kind, validTypes, type ImageFormat } from './files.ts'
import { appendPDF, savePDF, type SourceError } from './source.ts'

type ImageError = 'image' | 'unsupported' | 'animated'
type ImageResult =
  | { pdf: Blob; pages: number; preview?: Blob }
  | { error: 'count' | 'format' | SourceError | ImageError }

// Check the container before passing bytes to the browser's general-purpose decoder.
export async function checkImage(file: File, type: ImageFormat): Promise<ImageError | undefined> {
  const head = new Uint8Array(await file.slice(0, 21).arrayBuffer())
  if (type === 'jpeg') {
    if (head[0] !== 0xff || head[1] !== 0xd8 || head[2] !== 0xff) return 'image'
    return
  }
  const signature = String.fromCharCode(...head)
  if (type === 'png') {
    if (!signature.startsWith('\x89PNG\r\n\x1a\n')) return 'image'
    // In an animated PNG, acTL must precede the first image data chunk.
    // Skip the payloads of metadata chunks without scanning compressed pixels.
    for (let offset = 8; offset + 12 <= file.size;) {
      const bytes = await file.slice(offset, offset + 8).arrayBuffer()
      const chunk = String.fromCharCode(...new Uint8Array(bytes, 4))
      if (chunk === 'acTL') return 'animated'
      if (chunk === 'IDAT') return
      offset += 12 + new DataView(bytes).getUint32(0)
    }
    return 'image'
  }
  if (!signature.startsWith('RIFF') || !signature.startsWith('WEBP', 8)) return 'image'
  if (signature.startsWith('VP8X', 12) && (head[20] & 2)) return 'animated'
}

async function addImage(pdf: PDFDocument, file: File, type: ImageFormat): Promise<Blob | ImageError> {
  const error = await checkImage(file, type)
  if (error) return error
  if (typeof createImageBitmap !== 'function' || typeof OffscreenCanvas !== 'function' ||
    typeof OffscreenCanvas.prototype.convertToBlob !== 'function') return 'unsupported'
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  try {
    // Match the extension's page sizing, orientation and white background.
    const ratio = Math.min(1, 4096 / Math.max(bitmap.width, bitmap.height))
    const canvas = new OffscreenCanvas(Math.max(1, Math.round(bitmap.width * ratio)), Math.max(1, Math.round(bitmap.height * ratio)))
    const context = canvas.getContext('2d')
    if (!context) return 'unsupported'
    context.fillStyle = '#fff'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.imageSmoothingQuality = 'high'
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    const blob = await canvas.convertToBlob({ type: type === 'jpeg' ? 'image/jpeg' : 'image/png', quality: 0.95 })
    const bytes = await blob.arrayBuffer()
    const image = blob.type === 'image/jpeg' ? await pdf.embedJpg(bytes) : await pdf.embedPng(bytes)
    const { width, height } = image.scaleToFit(842, 842)
    pdf.addPage([width, height]).drawImage(image, { x: 0, y: 0, width, height })
    return blob
  } finally {
    bitmap.close()
  }
}

export async function imagePDF(mode: 'combine' | ImageFormat, files: File[]): Promise<ImageResult> {
  if (files.length !== fileRules[mode].count) return { error: 'count' }
  if (!validTypes(mode, files)) return { error: 'format' }
  const output = await PDFDocument.create()
  let preview: Blob | undefined
  for (const file of files) {
    if (kind(file) === 'pdf') {
      const error = await appendPDF(output, file)
      if (error) return { error }
    } else {
      try {
        const image = await addImage(output, file, mode === 'combine' ? 'jpeg' : mode)
        if (typeof image === 'string') return { error: image }
        if (mode !== 'combine') preview = image
      } catch {
        return { error: 'image' }
      }
    }
  }
  return { ...await savePDF(output), preview }
}
