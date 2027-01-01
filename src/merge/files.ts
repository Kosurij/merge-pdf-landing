const pdf = '.pdf,application/pdf'
const jpeg = '.jpg,.jpeg,image/jpeg'

export const fileRules = {
  merge: { count: 2, accept: pdf, output: 'Combined.pdf' },
  split: { count: 1, accept: pdf, output: 'Split.zip' },
  extract: { count: 1, accept: pdf, output: 'Extracted.pdf' },
  combine: { count: 2, accept: pdf + ',' + jpeg, output: 'Combined.pdf' },
  jpeg: { count: 1, accept: jpeg, output: 'Image.pdf' },
  png: { count: 1, accept: '.png,image/png', output: 'Image.pdf' },
  webp: { count: 1, accept: '.webp,image/webp', output: 'Image.pdf' },
} as const

export type Mode = keyof typeof fileRules
export const pageLimit = 2
export const imageLabels = { jpeg: 'JPG', png: 'PNG', webp: 'WebP' } as const
export type ImageFormat = keyof typeof imageLabels
export const isConverter = (mode: Mode): mode is ImageFormat => Object.hasOwn(imageLabels, mode)

export function kind(file: File) {
  if (/\.pdf$/i.test(file.name)) return 'pdf'
  if (/\.jpe?g$/i.test(file.name)) return 'jpeg'
  if (/\.png$/i.test(file.name)) return 'png'
  if (/\.webp$/i.test(file.name)) return 'webp'
  if (!file.name.includes('.')) {
    if (file.type === 'application/pdf') return 'pdf'
    if (file.type === 'image/jpeg') return 'jpeg'
    if (file.type === 'image/png') return 'png'
    if (file.type === 'image/webp') return 'webp'
  }
}

export function validTypes(mode: Mode, files: File[]) {
  const types = files.map(kind)
  if (mode === 'combine') {
    return types.every(type => type === 'jpeg' || type === 'pdf') && new Set(types).size === types.length
  }
  return types.every(type => type === (isConverter(mode) ? mode : 'pdf'))
}

export function nextInput(mode: 'combine' | 'merge', first?: File) {
  if (mode === 'merge') return first
    ? { accept: pdf, button: 'Choose second PDF', hint: 'or drop your second PDF here' }
    : { accept: pdf, button: 'Choose PDF files', hint: 'or drop two PDFs here' }
  if (!first) return { accept: fileRules.combine.accept, button: 'Choose PDF and JPG', hint: 'or drop one PDF and one JPG here' }
  return kind(first) === 'pdf'
    ? { accept: jpeg, button: 'Choose a JPG', hint: 'or drop one JPG here' }
    : { accept: pdf, button: 'Choose a PDF', hint: 'or drop one PDF here' }
}
