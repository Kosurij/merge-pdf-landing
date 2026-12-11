export const operatorName = 'Kobaltstack LLC'
export const postalAddress = {
  streetAddress: '447 Broadway, 2nd Floor, 3436',
  addressLocality: 'New York',
  addressRegion: 'NY',
  postalCode: '10013',
  addressCountry: 'US',
}
export const legalAddress = `${operatorName} ${postalAddress.streetAddress}, ${postalAddress.addressLocality}, ${postalAddress.addressRegion} ${postalAddress.postalCode}, New York, ${postalAddress.addressCountry}`

export const storeUrl = 'https://chromewebstore.google.com/detail/combine-pdf-merge-pdf/onffhmkpneimffpbjfeedikfielemlcb?hl=en'

export const plans = [
  { name: 'Monthly', price: 3.99, period: '/ month', billing: 'Billed monthly' },
  { name: 'Yearly', price: 30, period: '/ year', billing: 'Billed annually', badge: 'Best value', benefit: 'Save 37%' },
  { name: 'Lifetime', price: 40, period: 'one-time', billing: 'Lifetime access', benefit: 'Best deal' },
]

export const steps = [
  { title: 'Add files', description: 'Open Combine PDF in Chrome. Drag in your PDFs or choose files from your device.' },
  { title: 'Arrange order', description: 'In Quick Merge, drag whole files into order. In Organize Pages, preview, move or remove individual pages.' },
  { title: 'Download result', description: 'Merge the files and save the combined PDF to your device.' },
]

export const faqs = [
  { title: 'What is Combine PDF?', description: 'Combine PDF is a Chrome extension for merging PDF documents, rearranging pages, extracting selected pages and splitting a PDF into several files.' },
  { title: 'What’s the difference between Quick Merge and Organize Pages?', description: 'Quick Merge joins whole PDFs in the file order you choose. Organize Pages lets you preview pages from different documents, move them into reading order and remove pages before saving.' },
  { title: 'Will my files stay private?', description: 'Combine PDF processes PDF files on your device. You can merge and arrange documents offline after installing the extension.' },
  { title: 'Can I merge only specific pages?', description: 'Yes. Open Organize Pages, add the source PDFs and keep the pages you need. Arrange them in the order you want and save them as one PDF.' },
  { title: 'How do I split a PDF into separate files?', description: 'Use the split tool to divide a document into separate PDFs. Download the results together in a ZIP archive.' },
  { title: 'How do I get the merged document?', description: 'After you merge your files, download the combined PDF from the extension to your device.' },
  { title: 'What do the paid plans include?', description: 'The planned subscriptions include unlimited PDF saves, billed monthly or annually. Lifetime includes the same tools for a single payment.' },
]
