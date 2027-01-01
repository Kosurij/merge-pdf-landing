import { faqs, freeExports, legalAddress, plans, steps, storeUrl, supportEmail } from './product'
import { company, demo, legal } from './sections'
import { directory, webSplitter, additionalTools } from './tools'
import { guides, webMerger } from './workflows'

const apps = [webMerger, webSplitter, ...additionalTools]

function instructions(items: ReadonlyArray<{ title: string; description: string }>) {
  return items.map((step, i) => `${i + 1}. **${step.title}** — ${step.description}`)
}

function details(site: URL) {
  return [
    '## Using the web tools',
    '',
    ...apps.flatMap(app => [
      `### [${app.howTo}](${new URL(app.path, site)})`,
      '',
      ...instructions(app.steps),
      '',
      ...('questions' in app ? app.questions.flatMap(q => [`**${q.title}** ${q.answer}`, '']) : []),
    ]),
    '## Using Combine PDF in Chrome',
    '',
    ...instructions(steps),
    '',
    ...guides.flatMap(guide => [
      `### [${guide.heading}](${new URL(guide.path, site)})`,
      '',
      guide.intro,
      '',
      guide.howTo,
      '',
      ...instructions(guide.steps),
      '',
      ...guide.variations.flatMap(item => [`**${item.title}** ${item.description}`, '']),
    ]),
    '## Extension questions',
    '',
    ...faqs.flatMap(faq => [`**${faq.title}** ${faq.description}`, '']),
  ]
}

export function llms(site: URL, full = false) {
  const link = (label: string, path: string, description: string) =>
    `- [${label}](${new URL(path, site)}) — ${description}`
  const entry = (page: { label: string; path: string; description: string }) =>
    link(page.label, page.path, page.description)
  const pricing = plans.map(plan => plan.name + ' $' + plan.price + (plan.period ? '/' + plan.period : ' once')).join(', ')
  const lines = [
    '# Combine PDF',
    '',
    '> Combine PDF provides seven free browser tools and a desktop Chrome extension for combining PDFs and photos, splitting documents, extracting pages and converting images on your device.',
    '',
    '## Free web tools',
    '',
    entry(directory),
    ...apps.map(entry),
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
    ...(full ? details(site) : [
      '## Detailed instructions',
      '',
      link('Full reference', '/llms-full.txt', 'Read step-by-step instructions for each web tool, Chrome workflows and answers to common questions.'),
      '',
    ]),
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
