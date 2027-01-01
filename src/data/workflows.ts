import expenses from '../assets/guides/expenses.webp'
import invoices from '../assets/guides/invoices.webp'
import totals from '../assets/guides/totals.webp'
import { mergerPath } from './paths'

export const webMerger = {
  key: 'merge' as const,
  features: ['Combine two complete PDF files', 'Swap file order', 'Download one PDF'],
  path: mergerPath,
  label: 'Merge PDF',
  title: 'Merge PDF Files Online Free – Join Two PDFs | Combine PDF',
  heading: 'Merge PDF files',
  description: 'Merge two PDF files for free in your browser. Choose the order, combine all pages and download a new PDF. No uploads or installation required.',
  howTo: 'How to merge two PDFs into one',
  steps: [
    { title: 'Choose your PDFs', description: 'Drop both PDFs into the box or choose one file at a time. Use ordinary PDFs without password protection or interactive form fields.' },
    { title: 'Check the order', description: 'All pages from the first file come before the second. Use Swap order to put a cover letter before a résumé, for example.' },
    { title: 'Save the new file', description: 'Click Merge PDFs, then Download PDF. Open Combined.pdf and check the page where the second document begins.' },
  ],
}

export const guides = [
  {
    path: '/guides/add-pages-to-pdf/',
    label: 'Add pages to a PDF',
    title: 'How to Add Pages and Images to a PDF in Chrome | Combine PDF',
    heading: 'How to add pages to a PDF in Chrome',
    description: 'Insert a page from another PDF or place JPG, PNG and WebP receipts after an expense report. See how to reorder, rotate and check the pages before saving.',
    summary: 'Insert a scan between pages or attach photos of receipts to an expense report.',
    intro: 'To insert a page in the middle of a PDF, open both files in Organize Pages and drag the new page into place. A photo works too. Each image becomes one PDF page.',
    tool: 'Organize Pages',
    image: expenses,
    alt: 'The Merge editor shows an expense report followed by a green receipt for supplies and an orange receipt for delivery.',
    caption: 'The report lists supplies first and delivery second. The receipt pages follow the same order.',
    howTo: 'Attach two receipts to an expense report',
    steps: [
      { title: 'Add the report and both receipts', description: 'Open Combine PDF in the Chrome toolbar. Drop the report PDF, a JPG photo and a PNG receipt into the side panel. If the image prompt appears, choose Try converting to include both pictures.' },
      { title: 'Position the receipts', description: 'Choose Organize Pages. Drag the supplies receipt directly after the page with the expense table and put the delivery receipt next. Rotate a sideways photo until you can read the amount.' },
      { title: 'Check the totals and save', description: 'Click Merge. In the preview, compare the two receipts ($68 and $34) with the $102 total. Rename the file April expenses and click Download.' },
    ],
    variations: [
      { title: 'What if the new page is inside a longer PDF?', description: 'Suppose the supplier sent a full five-page quote with a correction on page 3. Add both versions, then drag the corrected page beside the original. Check the revision date before deleting the outdated page and the four extra pages from the new copy. The final count should still be five.' },
      { title: 'How do I insert a blank page?', description: 'Use the plus sign between two thumbnails. For double-sided printing, count from the cover. If the next section would start on page 6, adding one blank page before it moves the start to page 7.' },
    ],
  },
  {
    path: '/guides/split-pdf/',
    label: 'Split a PDF',
    title: 'How to Split a PDF Every 2 Pages or at Custom Breaks | Combine PDF',
    heading: 'How to split a PDF in Chrome',
    description: 'Split a scan into separate PDF files at fixed intervals or custom page breaks. Follow a 12-page invoice example and check the six files in your ZIP.',
    summary: 'Turn a 12-page scan into six invoices, or mark the start of each document by hand.',
    intro: 'Use Split every when documents have the same number of pages. If their lengths differ, use the scissors between thumbnails to mark each break. Each part becomes a PDF inside one ZIP file.',
    tool: 'Split PDF',
    image: invoices,
    alt: 'Split every is set to two pages, with six ranges from pages 1–2 through 11–12 and a count of six PDFs in one ZIP.',
    caption: 'Each color marks one invoice and its item list. A blue cut comes after every second page.',
    howTo: 'Split six invoices from one scan',
    steps: [
      { title: 'Check the first pair', description: 'Add the 12-page scan to Combine PDF. Choose Page tools, then Split PDF. Check that page 1 shows the first invoice and page 2 its item list. A cover sheet would shift every pair by one page.' },
      { title: 'Set the interval', description: 'Turn on Split every and choose 2 pages. Check that the ranges begin with 1–2 and 3–4 and end with 11–12. There should be six PDFs in the ZIP.' },
      { title: 'Review the files', description: 'Click Split and review the list of PDFs. Click Download, open the ZIP and check that each invoice number matches its item list before sending files to customers.' },
    ],
    variations: [
      { title: 'How do I split a PDF into separate pages?', description: 'Set Split every to 1 page. For the same 12-page scan you should now see 12 PDFs. Choose this when every sheet is a separate document. If an invoice continues onto the next page, keep those two pages together.' },
      { title: 'What if there is a cover sheet?', description: 'For a 13-page scan with a cover and six two-page invoices, use Clear splits. Mark breaks after pages 1, 3, 5, 7, 9 and 11. The cover gets its own PDF and the last invoice includes pages 12 and 13.' },
      { title: 'How do I split at different page numbers?', description: 'For an eight-page proposal with a one-page letter, four-page quote and three-page appendix, click the scissors after pages 1 and 5. Check the three ranges before saving. They should read 1, 2–5 and 6–8.' },
    ],
  },
  {
    path: '/guides/extract-pages-from-pdf/',
    label: 'Extract pages from a PDF',
    title: 'How to Extract Selected Pages from a PDF in Chrome | Combine PDF',
    heading: 'How to extract pages from a PDF',
    description: 'Select pages 2, 5 and 8 of a report in Chrome. Save the selected pages as one PDF or download a ZIP with a separate PDF for each page.',
    summary: 'Keep just the totals from three monthly reports in a single attachment.',
    intro: 'Select the pages you need in Extract pages. Leave Separate PDFs off for a single document, or turn it on to save one file per selected page in a ZIP.',
    tool: 'Extract pages',
    image: totals,
    alt: 'Pages 2, 5 and 8 are checked in the Extract view. The counter shows three of eight pages selected and Separate PDFs is off.',
    caption: 'Only the three Totals pages are checked. The blue counter confirms that three of eight pages will be saved.',
    howTo: 'Send three monthly totals in one PDF',
    steps: [
      { title: 'Find the totals pages', description: 'Open Combine PDF and add the eight-page report. Choose Page tools, then Extract pages. Use the thumbnail numbers to find the April, May and June totals.' },
      { title: 'Select pages 2, 5 and 8', description: 'Check the box on each of the three Totals pages. If the count is higher than three, clear any extra selections. Leave Separate PDFs off.' },
      { title: 'Check the three-page result', description: 'Click Extract. Confirm that the preview starts in April, ends in June and contains no order lists. Click Download to save a new PDF. The original report keeps all eight pages.' },
    ],
    variations: [
      { title: 'Can I save one page of a PDF?', description: 'Yes. Select just the page you need and leave Separate PDFs off. To share the May total in this example, check only page 5. Confirm that the counter shows one selected page, then click Extract and Download.' },
      { title: 'Can each month go to a different person?', description: 'Keep the same three selections and turn on Separate PDFs before clicking Extract. Open the downloaded ZIP and check the month on each page. Attach only the relevant PDF to each message.' },
      { title: 'Why is page 2 different from the printed page number?', description: 'The editor counts physical pages from the start of the PDF, including covers and unnumbered inserts. If the report has a cover, its printed page 1 may be thumbnail 2. Check the heading and month before extracting.' },
    ],
  },
]

export const workflows = [webMerger, ...guides]
