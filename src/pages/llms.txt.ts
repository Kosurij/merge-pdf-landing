import type { APIRoute } from 'astro'
import { freeExports, legalAddress, plans, storeUrl, supportEmail } from '../data/product'
import { company, demo, legal } from '../data/sections'
import { directory, webSplitter, additionalTools } from '../data/tools'
import { guides, webMerger } from '../data/workflows'

export const GET: APIRoute = ({ site }) => {
  const link = (label: string, path: string, description: string) =>
    `- [${label}](${new URL(path, site)}) — ${description}`
  const entry = (page: { label: string; path: string; description: string }) =>
    link(page.label, page.path, page.description)
  const pricing = plans.map(plan => plan.name + ' $' + plan.price).join(', ')
  const lines = [
    '# Combine PDF',
    '',
    '> Combine PDF provides seven free browser tools and a desktop Chrome extension for combining PDFs and photos, splitting documents, extracting pages and converting images on your device.',
    '',
    '## Free web tools',
    '',
    entry(directory),
    ...[webMerger, webSplitter, ...additionalTools].map(entry),
    '',
    '## Chrome extension',
    '',
    link('Combine PDF', '/', 'Merge more than two files, organize pages, add photos and convert batches of images in desktop Chrome.'),
    link('Chrome Web Store', storeUrl, 'Install Combine PDF from its official listing and review the extension permissions.'),
    entry(demo),
    link('How it works', '/#how-it-works', 'Quick Merge joins whole files. Organize Pages lets you preview, reorder, rotate and remove individual pages.'),
    link('Extension pricing', '/#pricing', `Where available, the free plan includes ${freeExports} exports. Paid plans include unlimited saves. ${pricing} (USD).`),
    link('Frequently asked questions', '/#faq', 'Find supported devices and image formats, how to keep originals intact and which features need Chrome.'),
    '',
    '## Chrome guides',
    '',
    ...guides.map(entry),
    '',
    '## Key facts',
    '',
    '- Web tool limits apply to each operation. There is no daily quota. Using a web tool does not count toward free extension exports.',
    '- The web tools process documents in browser memory. Files, names and page selections stay on the device.',
    '- Web tools require ordinary PDFs without password protection or interactive forms.',
    '- The extension keeps working copies locally. Access checks, billing and analytics can require a network connection.',
    '- The extension runs in desktop Chrome on Windows, macOS, ChromeOS and Linux.',
    '',
    '## Company and support',
    '',
    '- ' + legalAddress,
    '- Email ' + supportEmail,
    entry(company),
    ...company.pages.map(entry),
    '',
    '## Policies',
    '',
    entry(legal),
    ...legal.pages.map(entry),
    '',
  ]
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
