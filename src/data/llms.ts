import { freeExports, legalAddress, storeUrl, supportEmail } from './product'
import { siteSections } from './sections'
import { languages, locales, translations, type Locale } from '../i18n/locale'
import { messages } from '../i18n/messages'
import { answerParts, articleCopy, catalog } from '../i18n/catalog'

const { plans } = messages('en')
const { company, demo, legal } = siteSections('en')
const { directory, webMerger, webSplitter, additionalTools, guides } = catalog('en')
const apps = [webMerger, webSplitter, ...additionalTools]

function instructions(items: ReadonlyArray<{ title: string; description: string }>) {
  return items.map((step, i) => `${i + 1}. **${step.title}** — ${step.description}`)
}

function details(site: URL, locale: Locale) {
  const { link, copy, steps, faqs } = messages(locale)
  const { directory, webMerger, webSplitter, additionalTools, guides } = catalog(locale)
  const text = articleCopy(locale)
  const apps = [
    { ...webMerger, questions: text.merge.questions },
    { ...webSplitter, questions: text.split.questions },
    ...additionalTools,
  ]
  const visible = (s: string) => answerParts(s, locale).map(part => part.text).join('')
  return [
    '## ' + (locale === 'en' ? 'Using the web tools' : directory.label),
    '',
    ...apps.filter(app => translations(app.path).includes(locale)).flatMap(app => [
      `### [${app.howTo}](${new URL(link(app.path), site)})`,
      '',
      ...instructions(app.steps),
      '',
      ...app.questions.flatMap(q => [`**${q.title}** ${visible(q.answer)}`, '']),
    ]),
    '## ' + (locale === 'en' ? 'Using Combine PDF in Chrome' : copy.howTitle),
    '',
    ...instructions(steps),
    '',
    ...guides.filter(guide => translations(guide.path).includes(locale)).flatMap(guide => [
      `### [${guide.heading}](${new URL(link(guide.path), site)})`,
      '',
      guide.intro,
      '',
      guide.howTo,
      '',
      ...instructions(guide.steps),
      '',
      ...guide.variations.flatMap(item => [`**${item.title}** ${item.description}`, '']),
    ]),
    '## ' + (locale === 'en' ? 'Extension questions' : copy.faqTitle),
    '',
    ...faqs.flatMap(faq => [`**${faq.title}** ${faq.description}`, '']),
  ]
}

function localizedPages(site: URL, locale: Locale, full: boolean) {
  const { meta, copy, link, pricingIntro } = messages(locale)
  const { demo, company, legal } = siteSections(locale)
  const { directory, webMerger, webSplitter, additionalTools, guides } = catalog(locale)
  const pages = [
    { label: meta.homeTitle, path: '/', description: meta.description },
    directory, webMerger, webSplitter, ...additionalTools, demo, ...guides,
    company, ...company.pages, legal, ...legal.pages,
  ]
  return [
    '## ' + languages[locale].label,
    '',
    copy.toolsIntro, '', pricingIntro, '',
    ...pages.filter(page => translations(page.path).includes(locale)).map(page =>
      `- [${page.label}](${new URL(link(page.path), site)}) — ${page.description}`),
    '',
    ...(full ? details(site, locale) : []),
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
    ...(full ? details(site, 'en') : [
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
    ...locales.filter(key => key !== 'en').flatMap(locale => localizedPages(site, locale, full)),
  ]
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
