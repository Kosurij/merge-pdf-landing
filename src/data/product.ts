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
  { title: 'Add your files', description: 'Open Combine PDF from the Chrome toolbar. Drop your PDFs into the side panel or click Add Files. To include a photo, choose Try converting if prompted.' },
  { title: 'Put them in order', description: 'Drag the files into reading order. For an expense claim, start with the report and put the receipts in the same order as the charges.' },
  { title: 'Save one PDF', description: 'Choose Quick Merge to save all pages immediately. To rearrange or remove pages first, choose Organize Pages, click Merge, check the preview and click Download.' },
]

export const faqs = [
  { title: 'Can I combine PDF files without uploading them?', description: 'Yes. The Chrome extension processes your PDFs and images on your device. It doesn’t upload their contents for merging, splitting or conversion. Access checks, payments and analytics may need an internet connection.' },
  { title: 'Can I merge two PDFs without installing the extension?', description: 'Yes. The free web merger combines two complete PDF files in your browser. To merge three or more files, include images or edit individual pages, use the Chrome extension.', link: true },
  { title: 'How many free exports does the extension include?', description: `Where the free plan applies, it includes ${freeExports} completed exports. You can preview and rearrange pages before downloading. After the third export, choose a monthly, yearly or lifetime plan for unlimited saves.` },
  { title: 'Can I combine just a few pages from two PDFs?', description: 'Yes. Add both files, open Organize Pages and choose Extract pages. Check the pages you need, then click Extract. Leave Separate PDFs off if you want a single attachment.' },
  { title: 'Which images can I add to a PDF?', description: 'JPG, PNG and WebP files each become a separate page. You can mix them with PDFs or use Convert to PDF to make a document from images alone.' },
  { title: 'Can I use Combine PDF on a Mac or Chromebook?', description: 'Yes. Use desktop Chrome on macOS, ChromeOS, Windows or Linux. On a phone you can use the two-file web merger without installing the extension.' },
  { title: 'Will my original documents change?', description: 'No. The extension saves a new PDF or ZIP file. Removing, rotating or moving pages in the editor leaves the original files on your device unchanged.' },
]
