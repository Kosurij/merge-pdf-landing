import logo from '../assets/logo.png'
import { directory, samples, webSplitter } from './tools'
import { company, demo, parentSection, sections } from './sections'
import { faqs, operatorName, plans, postalAddress, steps, storeUrl, supportEmail } from './product'
import { guides, workflows, webMerger } from './workflows'

export const siteUrl = 'https://combinepdf.now/'
const website = { '@id': siteUrl + '#website' }
const publisher = { '@id': siteUrl + '#organization' }
const software = { '@id': siteUrl + '#software' }
function pageType(path: string) {
  if (sections.some(section => section.path === path)) return 'CollectionPage'
  if (path === '/company/contact/') return 'ContactPage'
  if (path === '/company/about/') return 'AboutPage'
  return 'WebPage'
}

const publicPages = [demo, ...guides, ...sections.flatMap(section => [section, ...section.pages])].map(({ path, label }) => {
  const url = new URL(path, siteUrl).href
  return { '@type': pageType(path), '@id': url + '#webpage', url, name: label }
})

export function socialPreview(path: string) {
  if (path === demo.path) {
    return { image: siteUrl + 'social/demo.png', imageAlt: 'Combine PDF — How it works.' }
  }
  if (path === directory.path) {
    return { image: siteUrl + 'social/tools.png', imageAlt: 'PDF tools for Chrome. Merge or split PDFs, or explore sample files.' }
  }
  const tool = [webSplitter, ...samples].find(item => item.path === path)
  if (tool) {
    return { image: siteUrl + 'social/tool-' + path.split('/')[2] + '.png', imageAlt: tool.label + '. ' + tool.summary }
  }
  const workflow = workflows.find(item => item.path === path)
  if (workflow) {
    return {
      image: new URL('/social/' + path.split('/')[2] + '.png', siteUrl).href,
      imageAlt: workflow === webMerger ? 'Combine two PDFs online for free in your browser.' : workflow.heading + ' with Combine PDF.',
    }
  }
  return {
    image: siteUrl + 'social-preview.png',
    imageAlt: 'Combine PDF for Chrome with text, a picture and a chart combined in one PDF.',
  }
}

export function structuredData(url: string, title: string, description: string) {
  const path = new URL(url).pathname
  const isHome = url === siteUrl
  const section = sections.find(item => item.path === path)
  const parent = parentSection(path)
  const isDemo = path === demo.path
  const app = [webMerger, webSplitter].find(item => item.path === path)
  const guide = guides.find(item => item.path === path)
  const workflow = app ?? guide ?? samples.find(item => item.path === path)
  const label = section?.label ?? workflow?.label ?? parent?.pages.find(page => page.path === path)?.label
    ?? (isDemo ? demo.label : title.split(' | ')[0])
  const appId = url + (app === webSplitter ? '#splitter' : '#merger')
  const mainEntity = isHome ? software
    : isDemo ? { '@id': url + '#video' }
    : section ? { '@id': url + '#items' }
    : parent === company ? publisher
    : app ? { '@id': appId }
    : workflow ? { '@id': url + '#instructions' } : null
  const { image } = socialPreview(path)
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite', ...website, url: siteUrl, name: 'Combine PDF', publisher, inLanguage: 'en',
        ...(isHome && { hasPart: publicPages.map(page => ({ '@id': page['@id'] })) }),
      },
      {
        '@type': 'Organization', ...publisher, name: operatorName, legalName: operatorName,
        address: { '@type': 'PostalAddress', ...postalAddress },
        contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', email: supportEmail },
      },
      {
        '@type': pageType(path), '@id': url + '#webpage', url, name: title, description, image,
        isPartOf: website, publisher, inLanguage: 'en',
        ...(mainEntity && { mainEntity }),
        ...(!isHome && { breadcrumb: { '@id': url + '#breadcrumb' } }),
      },
      ...(isHome ? [
        ...publicPages,
        {
          '@type': 'SoftwareApplication', ...software, name: 'Combine PDF', description, url, publisher,
          applicationCategory: 'UtilitiesApplication', operatingSystem: ['Windows', 'macOS', 'ChromeOS', 'Linux'],
          softwareRequirements: 'Google Chrome on desktop', image: new URL(logo.src, siteUrl).href,
          downloadUrl: storeUrl, installUrl: storeUrl, softwareHelp: { '@type': 'WebPageElement', '@id': url + '#support', url: url + '#support' },
          featureList: ['Quick Merge', 'Organize Pages', 'Rotate and remove pages', 'Convert JPG, PNG and WebP to PDF', 'Extract selected pages', 'Split PDFs into a ZIP archive', 'Local PDF processing'],
          offers: plans.map(plan => ({
            '@type': 'Offer', name: plan.name, price: plan.price, priceCurrency: 'USD', url: url + '#pricing',
            description: 'Unlimited PDF saves. ' + plan.billing + '.',
          })),
        },
        {
          '@type': 'FAQPage', '@id': url + '#faq', isPartOf: { '@id': url + '#webpage' },
          mainEntity: faqs.map(faq => ({ '@type': 'Question', name: faq.title, acceptedAnswer: { '@type': 'Answer', text: faq.description } })),
        },
      ] : [{
        '@type': 'BreadcrumbList', '@id': url + '#breadcrumb', itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Combine PDF', item: siteUrl },
          ...(parent ? [{ '@type': 'ListItem', position: 2, name: parent.label, item: new URL(parent.path, siteUrl).href }] : []),
          { '@type': 'ListItem', position: parent ? 3 : 2, name: label, item: url },
        ],
      }]),
      ...(isDemo ? [{
        '@type': 'VideoObject', '@id': url + '#video', name: 'How to combine PDF files in Chrome', description,
        mainEntityOfPage: { '@id': url + '#webpage' }, about: software, isAccessibleForFree: true,
        embedUrl: demo.embedUrl, thumbnailUrl: new URL(demo.thumbnail, siteUrl).href,
        uploadDate: demo.uploadDate, duration: 'PT' + demo.seconds + 'S',
      }] : []),
      ...(section ? [{
        '@type': 'ItemList', '@id': url + '#items', name: section.label, numberOfItems: section.pages.length,
        itemListElement: section.pages.map((page, index) => ({
          '@type': 'ListItem', position: index + 1, name: page.label, url: new URL(page.path, siteUrl).href,
        })),
      }] : []),
      ...(app ? [{
        '@type': 'WebApplication', '@id': appId, name: app.heading, url, description, publisher, image,
        applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', browserRequirements: 'JavaScript and Web Workers',
        isAccessibleForFree: true, offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD', url },
        featureList: app === webSplitter
          ? ['Split one PDF at regular intervals', 'Preview page ranges', 'Download a ZIP of PDFs', 'On-device processing']
          : ['Combine two complete PDF files', 'Swap file order', 'Download one PDF', 'On-device processing'],
      }] : []),
      ...(isHome || workflow ? [{
        '@type': 'HowTo', '@id': url + (isHome ? '#how-it-works' : '#instructions'),
        name: workflow?.howTo ?? 'How to combine PDF files in Chrome', inLanguage: 'en', publisher,
        isPartOf: { '@id': url + '#webpage' },
        image: guide ? new URL(guide.image.src, siteUrl).href : image,
        tool: { '@type': 'HowToTool', name: app?.heading ?? 'Combine PDF for Chrome', url: app ? url : siteUrl },
        step: (workflow?.steps ?? steps).map((step, index) => ({
          '@type': 'HowToStep', position: index + 1, name: step.title, text: step.description,
        })),
      }] : []),
    ],
  }
}
