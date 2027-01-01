import mergeDemo from '../assets/demos/merge.mp4?url'
import splitDemo from '../assets/demos/split.mp4?url'
import extractDemo from '../assets/demos/extract.mp4?url'
import convertDemo from '../assets/demos/convert.mp4?url'
import { nextInput, type Mode } from '../merge/files'

const receipts = {
  demo: mergeDemo,
  caption: 'In the extension, the supplies receipt moves ahead of the courier receipt.',
}
const onePDF = { button: 'Choose a PDF', hint: 'or drop one PDF here', label: 'PDF file' }

interface Picker {
  id: string
  button: string
  hint: string
  label: string
  limit: string
  explanation: string
  back: string
  prompt: string
  offer: string
  demo: string
  caption: string
}

export const picker = {
  merge: {
    ...nextInput('merge'), ...receipts, id: 'merger', label: 'PDF files',
    limit: 'Combine 3+ files in Chrome',
    explanation: 'This page merges two PDFs at a time. For more files, install Combine PDF and select the whole set in the Chrome side panel.',
    back: 'Use just two PDFs here',
    prompt: 'Need more than two files?',
    offer: 'Merge more PDFs, add photos and drag individual pages into order with Combine PDF for Chrome.',
  },
  split: {
    ...onePDF, id: 'splitter',
    limit: 'Working with multiple PDFs?',
    explanation: 'This page splits one PDF at a time. To work across several documents, open them in Combine PDF for Chrome and choose Organize Pages.',
    back: 'Use one PDF here',
    prompt: 'Need different page ranges?',
    offer: 'Mark custom breaks between pages with the scissors in Combine PDF for Chrome.',
    demo: splitDemo,
    caption: 'In the extension, a cut after page two separates April and May into two PDFs.',
  },
  extract: {
    ...onePDF, id: 'extractor',
    limit: 'Need more pages or files?',
    explanation: 'Here you can save up to two pages from one PDF. In Combine PDF for Chrome, select pages from multiple files and save them together or as separate PDFs.',
    back: 'Choose up to two pages here',
    prompt: 'Want to extract more than two pages?',
    offer: 'Pick pages by thumbnail across several documents in Combine PDF for Chrome. Save one PDF or a ZIP of separate pages.',
    demo: extractDemo,
    caption: 'In the extension, three page thumbnails are selected for extraction from a monthly report.',
  },
  combine: {
    ...nextInput('combine'), ...receipts, id: 'combiner', label: 'PDF and JPG files',
    limit: 'Combining more than two files?',
    explanation: 'This tool takes one PDF and one JPG. Add more documents and pictures in Combine PDF for Chrome to arrange the whole set in one go.',
    back: 'Use one PDF and one JPG here',
    prompt: 'Adding several receipts?',
    offer: 'Use Combine PDF for Chrome to insert JPG, PNG or WebP photos between PDF pages. Drag each receipt next to its expense.',
  },
  convert: {
    id: 'converter', button: 'Choose a WebP', hint: 'or drop one WebP here to convert it', label: 'WebP image',
    limit: 'Want several images in one PDF?',
    explanation: 'This page converts one WebP at a time. In Combine PDF for Chrome, add multiple pictures and arrange the pages before saving.',
    back: 'Convert one WebP here',
    prompt: 'Need a multi-page PDF?',
    offer: 'Add WebP, JPG and PNG images to Combine PDF for Chrome and arrange them in one document. Each image gets its own page.',
    demo: convertDemo,
    caption: 'In the extension, three WebP images become PDF pages. The portrait moves before the square image.',
  },
} satisfies Record<Mode, Picker>
