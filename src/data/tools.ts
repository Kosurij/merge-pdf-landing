import { mergerPath, samplePaths, splitterPath } from './paths'

export const directory = {
  path: '/tools/',
  label: 'Tools',
  title: 'PDF Tools for Chrome – Merge, Split and Extract | Combine PDF',
  description: 'Merge two PDFs or split one PDF in your browser. Try selecting pages, combining photos and documents, or converting WebP images with sample files.',
}

export const webSplitter = {
  key: 'split',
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

export const samples = [
  {
    key: 'extract',
    path: samplePaths.extract,
    label: 'Extract PDF pages',
    title: 'Extract Pages from PDF – Try a Page Selection | Combine PDF',
    description: 'Select pages from an eight-page sample report. Compare one combined PDF with one file per page, then extract your own pages in Chrome.',
    lead: 'Extract pages', accent: 'from PDF',
    summary: 'Choose individual pages for one PDF or separate files.',
    intro: 'Select pages in the sample report and compare the two ways to save them.',
    prompt: 'Need pages from your own document?',
    offer: 'Open Extract pages in the Chrome extension to save a new PDF or a ZIP of individual pages.',
    howTo: 'How to extract pages in Chrome',
    steps: [
      { title: 'Open Extract pages', description: 'Add a PDF in Combine PDF and choose Page tools. For multiple files, choose Organize Pages. Open Extract pages in the editor.' },
      { title: 'Check the thumbnails', description: 'Select the pages you want to keep. To save a single page, check just that thumbnail. The counter shows how many pages will be included.' },
      { title: 'Choose the output', description: 'Leave Separate PDFs off for one attachment. Switch it on for one PDF per page in a ZIP. Click Extract, check the selection and click Download.' },
    ],
    tip: 'Use extraction when you only need selected pages. To keep every page and divide the whole document into parts, use Split PDF.',
    guide: '/guides/extract-pages-from-pdf/',
    guideLabel: 'Follow the monthly report example',
  },
  {
    key: 'combine',
    path: samplePaths.combine,
    label: 'Combine PDF and JPG',
    title: 'Combine PDF and JPG in One Document | Combine PDF',
    description: 'Arrange a PDF report and two JPG receipts in a sample document. See the page order, then combine your own PDFs and photos in Chrome.',
    lead: 'Combine', accent: 'PDF and JPG',
    summary: 'Place photos and scans alongside an existing PDF.',
    intro: 'Use the arrows to put the sample expense report and two JPG receipts in reading order.',
    prompt: 'Have your own PDFs and photos?',
    offer: 'Combine PDFs with JPG, PNG and WebP files in the Chrome extension. Each image gets its own page.',
    howTo: 'How to combine a PDF and a JPG in Chrome',
    steps: [
      { title: 'Choose both formats', description: 'Drop your PDF and photos into Combine PDF. If prompted, choose Try converting. Choosing PDFs only would leave out your pictures.' },
      { title: 'Place the pictures', description: 'Drag the files into order. To place a receipt between two pages of a longer report, open Organize Pages and move it beside the relevant entry.' },
      { title: 'Check and save', description: 'Rotate any sideways photos in the editor. Click Merge and check that each amount is legible before you click Download.' },
    ],
    tip: 'A two-page PDF plus a single JPG makes a three-page PDF. If you have photos only, choose Convert to PDF in the extension.',
    guide: '/guides/add-pages-to-pdf/',
    guideLabel: 'See how to insert and replace pages',
  },
  {
    key: 'convert',
    path: samplePaths.convert,
    label: 'WebP to PDF',
    title: 'WebP to PDF – Preview Image Sizes in Chrome | Combine PDF',
    description: 'See how portrait, landscape and square WebP images fit PDF pages. Open a sample PDF and convert your own WebP images with Combine PDF for Chrome.',
    lead: 'Convert', accent: 'WebP to PDF',
    summary: 'See how a WebP image fits a page without cropping.',
    intro: 'Choose a sample WebP image and open the matching PDF to check the page shape.',
    prompt: 'Convert your own WebP images',
    offer: 'Use Convert to PDF in Chrome for WebP, PNG and JPG images. Put several pictures in one document.',
    howTo: 'How to convert WebP to PDF in Chrome',
    steps: [
      { title: 'Choose the images', description: 'Open Convert to PDF in Combine PDF. Select one WebP file or add several pictures for a multi-page document.' },
      { title: 'Check the orientation', description: 'A wide image gets a wide page and a tall image gets a tall page. Drag the images into the order you want to read them.' },
      { title: 'Save the document', description: 'Convert the images, review the first and last pages and click Download. The original WebP files stay on your device.' },
    ],
    tip: 'Transparent parts of an image appear white in the PDF. An image of text remains a picture, so converting a screenshot does not make its words searchable.',
    guide: '/tools/combine-pdf-and-jpg/',
    guideLabel: 'See how photos fit into an existing PDF',
  },
] as const

export const tools = [
  { key: 'merge', path: mergerPath, label: 'Merge PDF', summary: 'Combine two of your own PDFs here for free.' },
  webSplitter,
  ...samples,
] as const

export const toolGroups = [
  { name: 'Use your files', pages: tools.filter(tool => tool.key === 'merge' || tool.key === 'split') },
  { name: 'Try a sample', pages: samples },
]
