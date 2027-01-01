export const operatorName = 'Kobaltstack LLC'
export const postalAddress = {
  streetAddress: '447 Broadway, 2nd Floor, 3436',
  addressLocality: 'New York',
  addressRegion: 'NY',
  postalCode: '10013',
  addressCountry: 'US',
}
export const legalAddress = `${operatorName}, ${postalAddress.streetAddress}, ${postalAddress.addressLocality}, ${postalAddress.addressRegion} ${postalAddress.postalCode}, ${postalAddress.addressCountry}`

export const storeUrl = 'https://chromewebstore.google.com/detail/combine-pdf-merge-pdf/onffhmkpneimffpbjfeedikfielemlcb?hl=en'
export const supportEmail = 'kosurij.dm@gmail.com'

// English Chrome Web Store listing, 2027-01-01. Keep the public user count rounded.
export const storeStats = { rating: '5.0', ratings: 27, users: '2,000+' }
export const freeExports = 3
export const plans = [
  { name: 'Monthly', price: 3.99, period: 'month', billing: 'Renews monthly' },
  { name: 'Yearly', price: 30, period: 'year', billing: 'Renews annually' },
  { name: 'Lifetime', price: 40, period: '', billing: 'One payment' },
]

export const steps = [
  { title: 'Add your files', description: 'Open Combine PDF from the Chrome toolbar. Drag your PDFs and images into the side panel or click Add Files.' },
  { title: 'Put them in order', description: 'Drag whole files into reading order and click Quick Merge. To move or remove individual pages, choose Organize Pages instead.' },
  { title: 'Save one PDF', description: 'Check the first and last pages of each attachment in the preview. Rename the combined PDF and click Download.' },
]

export const faqs = [
  { title: 'Can I combine PDF files without uploading them?', description: 'Yes. The Chrome extension processes your PDFs and images on your device. It doesn’t upload their contents for merging, splitting or conversion. Access checks, payments and analytics may need an internet connection.' },
  { title: 'Can I merge my own files on this page?', description: 'The preview on this page shows how three files fit together. To work with your own files, choose Add to Chrome, confirm the installation in the Chrome Web Store, then open Combine PDF from the Extensions menu.' },
  { title: 'How many PDFs can I save for free?', description: `Where the free plan applies, it includes ${freeExports} completed exports. You can preview and rearrange pages before downloading. After the third export, choose a monthly, yearly or lifetime plan for unlimited saves.` },
  { title: 'Can I combine just a few pages from two PDFs?', description: 'Yes. Add both files, open Organize Pages and select the pages you need. Use Extract pages to save them in one PDF. Leave Separate PDFs off if you want a single attachment.' },
  { title: 'Which images can I add to a PDF?', description: 'JPG, PNG and WebP files each become a separate page. You can mix them with PDFs or use Convert to PDF to make a document from images alone.' },
  { title: 'Can I use Combine PDF on a Mac or Chromebook?', description: 'Yes. Use desktop Chrome on macOS, ChromeOS, Windows or Linux. On a phone you can view the sample here and open the store listing for later.' },
  { title: 'Will my original documents change?', description: 'No. The extension saves a new PDF or ZIP file. Removing, rotating or moving pages in the editor leaves the original files on your device unchanged.' },
]
