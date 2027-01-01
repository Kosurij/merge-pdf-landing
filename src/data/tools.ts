import { isConverter } from '../merge/files'
import { mergerPath, toolPaths, splitterPath } from './paths'

export const directory = {
  path: '/tools/',
  label: 'Tools',
  title: 'Free PDF Tools – Merge, Split, Extract and Convert | Combine PDF',
  description: 'Merge or split PDFs, extract pages, add a photo or convert JPG, PNG and WebP images to PDF. Work on your device for free without uploading files.',
}

export const webSplitter = {
  key: 'split',
  features: ['Split one PDF at regular intervals', 'Preview page ranges', 'Download a ZIP of PDFs'],
  path: splitterPath,
  label: 'Split PDF',
  title: 'Split PDF Online for Free – Split Every N Pages | Combine PDF',
  description: 'Split one PDF into smaller files every 1, 2 or more pages. Check the page ranges and download all parts in one ZIP. Your PDF stays on your device.',
  heading: 'Split PDF',
  summary: 'Split one PDF at regular intervals and save a ZIP.',
  howTo: 'How to split a PDF into multiple files',
  steps: [
    { title: 'Choose one PDF', description: 'Select a single PDF with at least two pages. Your browser reads the page count locally, including covers and blank pages.' },
    { title: 'Set pages per file', description: 'Enter 1 to split a PDF into separate pages, or choose a larger interval. Check the ranges. A 13-page scan split every 3 pages ends with page 13 in its own file.' },
    { title: 'Download the ZIP', description: 'Click Split PDF, then Download ZIP. Open the archive to find the numbered PDFs in reading order. The original stays intact.' },
  ],
  guide: '/guides/split-pdf/',
} as const

export const additionalTools = ([
  {
    key: 'extract',
    path: toolPaths.extract,
    label: 'Extract PDF pages',
    title: 'Extract Pages from PDF Online for Free | Combine PDF',
    description: 'Extract one or two pages from a PDF and download them together in the original order. Select any page numbers in your browser without uploading the file.',
    lead: 'Extract pages', accent: 'from PDF',
    summary: 'Save one or two selected pages from a PDF.',
    intro: 'Choose one or two pages from a PDF and save them together for free. Your document stays on your device.',
    features: ['Select up to two pages from one PDF', 'Keep original page order', 'Download one PDF'],
    howTo: 'How to extract pages from a PDF',
    steps: [
      { title: 'Choose one PDF', description: 'Open your own document or try the sample report. The first page is page 1, even if it is a cover and the printed page numbers start later.' },
      { title: 'Select up to two pages', description: 'Select one or two thumbnails. You can also select by number. To jump ahead in a long document, enter a page number and click Go.' },
      { title: 'Download the new PDF', description: 'Click Extract pages, then Download PDF. If you picked pages 8 and 2, Extracted.pdf contains page 2 followed by page 8.' },
    ],
    questions: [
      { title: 'Can I extract nonconsecutive pages?', answer: 'Yes. Choose any two page numbers in the same PDF. For a monthly report, you could keep the totals on pages 2 and 5 without including the worksheets in between.' },
      { title: 'How can I save each page separately?', answer: 'For a separate file for every page, use Split PDF with one page per file. For separate files from just the pages you pick, use Extract pages in the extension and turn on Separate PDFs.' },
    ],
    about: 'Choosing pages to extract',
    guide: '/guides/extract-pages-from-pdf/',
    guideLabel: 'Extract report pages in Chrome',
    related: { path: splitterPath, label: 'Split every page' },
  },
  {
    key: 'combine',
    path: toolPaths.combine,
    label: 'Combine PDF and JPG',
    title: 'Combine PDF and JPG into One PDF Online Free | Combine PDF',
    description: 'Combine one PDF and one JPG or JPEG photo into a single PDF. Place the image first or last and download the result for free. Both files stay on your device.',
    lead: 'Combine', accent: 'PDF and JPG',
    summary: 'Add one JPG photo before or after a PDF.',
    intro: 'Add one JPG or JPEG photo to the start or end of one PDF for free. Both files stay on your device.',
    features: ['Combine one PDF and one JPEG photo', 'Place the photo first or last', 'Download one PDF'],
    howTo: 'How to combine a PDF and a JPG into one file',
    steps: [
      { title: 'Choose a PDF and a JPG', description: 'Drop the two files together or choose them one at a time. A camera photo ending in .jpeg works just like a .jpg file.' },
      { title: 'Put the photo in place', description: 'Check the numbered list. Use Swap order to put a cover image first or a receipt after the last page of your report.' },
      { title: 'Save the combined file', description: 'Click Combine PDF and JPG, then Download PDF. A two-page report and one receipt become a three-page file named Combined.pdf.' },
    ],
    questions: [
      { title: 'Can I insert a JPG between two PDF pages?', answer: 'Here the photo goes before or after the whole document. In the Chrome extension, open Organize Pages and drag the photo between the two pages.' },
      { title: 'Will my photo fill a sheet of paper?', answer: 'The new page follows the shape of your photo, so the picture fits without cropping. The existing PDF pages keep their original sizes and orientation.' },
    ],
    about: 'Adding photos to a PDF',
    example: 'Try ordering three files as in the extension',
    exampleIntro: 'Move the two sample receipts next to the expense report. The extension accepts several photos and PDFs together.',
    guide: '/guides/add-pages-to-pdf/',
    guideLabel: 'Insert a photo between pages in Chrome',
    related: { path: mergerPath, label: 'Merge two PDFs' },
  },
  {
    key: 'jpeg',
    path: toolPaths.jpeg,
    label: 'JPG to PDF',
    title: 'JPG to PDF – Convert a JPG or JPEG for Free | Combine PDF',
    description: 'Convert one JPG or JPEG photo to a PDF in your browser. Check the orientation and download a single-page PDF for free without uploading the picture.',
    lead: 'Convert', accent: 'JPG to PDF',
    summary: 'Save one JPG or JPEG photo as a PDF.',
    intro: 'Turn one JPG or JPEG photo into a single-page PDF for free. Your photo stays on your device.',
    features: ['Convert one JPG or JPEG photo', 'Apply camera orientation', 'Download a single-page PDF'],
    howTo: 'How to convert a JPG to PDF',
    steps: [
      { title: 'Choose a photo', description: 'Select a JPG or JPEG file, such as a picture of a receipt. Conversion starts automatically.' },
      { title: 'Check the orientation', description: 'The preview follows the camera orientation stored in your photo. Check that the amount and date read the right way up.' },
      { title: 'Save the receipt as a PDF', description: 'Click Download PDF to save Image.pdf. Rename the file to match the purchase before attaching it to your claim.' },
    ],
    about: 'Turning a photo into a PDF',
    questions: [
      { title: 'Do I need to rename a .jpeg file to .jpg?', answer: 'No. Both extensions identify JPEG images. Choose either file directly. A portrait photo gets a tall page and a landscape photo gets a wide one.' },
      { title: 'Can I add the photo to an existing PDF?', answer: 'Yes. Use Combine PDF and JPG to put a single receipt before or after a report. To place several receipts between report pages, use Organize Pages in the extension.' },
      { title: 'Will the dimensions or quality change?', answer: 'The page keeps the proportions of the original photo. The converter re-encodes the JPEG and scales its longest side down to 4,096 pixels if needed. Keep the original for editing.' },
    ],
    guide: toolPaths.combine,
    guideLabel: 'Combine a PDF with a JPG',
    related: { path: mergerPath, label: 'Merge two PDFs' },
  },
  {
    key: 'png',
    path: toolPaths.png,
    label: 'PNG to PDF',
    title: 'PNG to PDF – Convert a PNG Image for Free | Combine PDF',
    description: 'Convert one PNG screenshot or graphic to a PDF for free. Preview transparent areas on white and download a single-page PDF without uploading the image.',
    lead: 'Convert', accent: 'PNG to PDF',
    summary: 'Make a PDF from a PNG screenshot or graphic.',
    intro: 'Turn one still PNG into a PDF for free. Transparent areas appear white. Your image stays on your device.',
    features: ['Convert one still PNG image', 'Preview transparent areas on white', 'Download a single-page PDF'],
    howTo: 'How to convert a PNG to PDF',
    steps: [
      { title: 'Choose a PNG', description: 'Drop in a single screenshot, chart or diagram. The converter reads the image locally and creates a PDF page that fits it.' },
      { title: 'Review the background', description: 'Check that labels and light lines are visible against the white page. If white text disappears, add a dark background to the original graphic first.' },
      { title: 'Download your document', description: 'Click Download PDF to save Image.pdf. Open it at the size you plan to share and check that you can read the smallest labels.' },
    ],
    about: 'Saving screenshots and graphics',
    questions: [
      { title: 'Does a transparent PNG stay transparent?', answer: 'No. The converter puts the image on white before creating the page. The preview shows how it will look in the PDF.' },
      { title: 'Will a long screenshot fit on one page?', answer: 'Yes. The page follows the shape of the image. The entire screenshot fits without cropping. Images larger than 4,096 pixels on the longest side are scaled down.' },
      { title: 'Can I put several screenshots in one PDF?', answer: 'This tool converts one still PNG per operation. In the Chrome extension, select multiple screenshots, arrange them in reading order and save them together.' },
    ],
    guide: '/guides/add-pages-to-pdf/',
    guideLabel: 'Insert screenshots between pages in Chrome',
    related: { path: mergerPath, label: 'Merge two PDFs' },
  },
  {
    key: 'webp',
    path: toolPaths.webp,
    label: 'WebP to PDF',
    title: 'WebP to PDF Converter Online Free | Combine PDF',
    description: 'Convert one still WebP image into a one-page PDF for free in your browser. Keep the picture’s proportions and download the PDF without uploading your image.',
    lead: 'Convert', accent: 'WebP to PDF',
    summary: 'Turn one still WebP image into a one-page PDF.',
    intro: 'Convert one still WebP image to a single-page PDF for free. Your image stays on your device.',
    features: ['Convert one still WebP image', 'Preserve image proportions', 'Download a one-page PDF'],
    howTo: 'How to convert WebP to PDF',
    steps: [
      { title: 'Choose a WebP image', description: 'Select a still image or drop it in the box above. Conversion starts as soon as you choose the file.' },
      { title: 'Check the preview', description: 'The page matches the shape of the image. A landscape photo gets a wide page and a portrait gets a tall one. Transparent areas appear white.' },
      { title: 'Download the PDF', description: 'Click Download PDF to save Image.pdf. Choose Start over to convert another image. Your original WebP stays unchanged.' },
    ],
    questions: [
      { title: 'Will my WebP image be cropped?', answer: 'No. The entire image fits the page. Images wider or taller than 4,096 pixels are scaled down proportionally before conversion.' },
      { title: 'Can I search the text in a converted screenshot?', answer: 'The PDF contains a picture of the text. To select or search the words you would need optical character recognition (OCR).' },
    ],
    about: 'Converting WebP images',
    example: 'Compare landscape, portrait and square PDFs',
    exampleIntro: 'Pick a sample image and open its PDF to see how the page size changes.',
    guide: '/tools/combine-pdf-and-jpg/',
    guideLabel: 'Add a JPG to an existing PDF',
    related: { path: mergerPath, label: 'Merge two PDFs' },
  },
] as const).map(tool => ({ ...tool, heading: tool.lead + ' ' + tool.accent }))

export const tools = [
  { key: 'merge', path: mergerPath, label: 'Merge PDF', summary: 'Combine two complete PDFs in either order.' },
  webSplitter,
  ...additionalTools,
] as const

export const converters = tools.filter(tool => isConverter(tool.key))
export const toolGroups = [
  { name: 'PDF documents', pages: tools.filter(tool => !isConverter(tool.key)) },
  { name: 'Images to PDF', pages: converters },
]
