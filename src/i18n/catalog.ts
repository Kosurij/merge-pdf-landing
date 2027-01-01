import { toolPaths } from '../data/paths'
import * as documents from '../data/tools'
import * as instructions from '../data/workflows'
import { isConverter } from '../merge/files'
import { localPath, type Locale } from './locale'
import en from './en/articles.json'
import es from './es/articles.json'
import ko from './ko/articles.json'
import ja from './ja/articles.json'
import de from './de/articles.json'
import ptBR from './pt-br/articles.json'
import it from './it/articles.json'
import fr from './fr/articles.json'

const articles: Record<Exclude<Locale, 'en'>, typeof es> = { es, ko, ja, de, 'pt-br': ptBR, it, fr }

export const articleCopy = (locale: Locale) => locale === 'en' ? en : articles[locale]

// Use the very same space in the visible heading and in WebApplication.name.
export const headingSpace = (locale: Locale) => locale === 'ja' ? '' : ' '

export function catalog(locale: Locale) {
  if (locale === 'en') return { ...documents, ...instructions }
  const copy = articles[locale]

  const heading = ({ lead, accent }: { lead: string; accent: string }) => lead + headingSpace(locale) + accent
  const { documents: pdfGroup, images: imageGroup, ...directoryText } = copy.directory
  const directory = { ...documents.directory, ...directoryText }
  const workflow = (tool: typeof copy.merge) => ({
    label: tool.label, title: tool.title, description: tool.description, heading: heading(tool),
    features: tool.features, howTo: tool.howTo, steps: tool.steps,
  })
  const webMerger = { ...instructions.webMerger, ...workflow(copy.merge) }
  const webSplitter = { ...documents.webSplitter, ...workflow(copy.split), summary: copy.split.summary }
  const additionalTools = documents.additionalTools.map(tool => {
    const { relatedLabel, ...text } = copy[tool.key]
    return { ...tool, ...text, heading: heading(text), related: { ...tool.related, label: relatedLabel } }
  })
  const tools = [
    { ...documents.tools[0], label: webMerger.label, summary: copy.merge.summary },
    webSplitter,
    ...additionalTools,
  ]
  const converters = tools.filter(tool => isConverter(tool.key))
  const toolGroups = [
    { name: pdfGroup, pages: tools.filter(tool => !isConverter(tool.key)) },
    { name: imageGroup, pages: converters },
  ]
  const guideText = [copy.addGuide, copy.splitGuide, copy.extractGuide]
  const guides = instructions.guides.map((guide, index) => ({
    ...guide,
    ...guideText[index],
    image: { ...guide.image, src: '/examples/' + locale + '/' + guide.path.split('/')[2] + '.webp' },
  }))
  const workflows = [webMerger, ...guides]
  return { directory, webMerger, webSplitter, additionalTools, tools, converters, toolGroups, guides, workflows }
}

// Translators can move [destination|link text] within the sentence. URLs are
// fixed here, and Astro escapes both anchor text and ordinary prose as usual.
const links: Record<string, string> = {
  ...toolPaths, splitGuide: documents.webSplitter.guide, pricing: '/#pricing', privacy: '/legal/privacy/',
}
export function answerParts(answer: string, locale: Locale) {
  return answer.split(/(\[\w+\|[^\]]+\])/).map(part => {
    if (!part.startsWith('[')) return { text: part }
    const [key, text] = part.slice(1, -1).split('|')
    if (!Object.hasOwn(links, key) || !text) throw new Error(`Invalid article link in ${locale}: ${part}`)
    return { text, href: localPath(links[key], locale) }
  })
}
