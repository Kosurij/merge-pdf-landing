import panel from '../assets/guides/side-panel.webp'
import { isConverter } from '../merge/files'
import { picker } from './picker'
import { catalog } from '../i18n/catalog'
import { languages, locales, localeFromPath, localPath, translations } from '../i18n/locale'
import { pageText } from '../i18n/messages'
import { siteSections } from './sections'
import { operatorName, postalAddress, supportEmail } from './product'
import { listing } from './store'
import { landingPage } from './paths'
import { dateModified } from './revisions'
import { origin } from './site.mjs'

const siteUrl = origin + '/'
const logo = { '@type': 'ImageObject', url: siteUrl + 'favicon/web-app-manifest-512x512.png', width: 512, height: 512 }
const website = { '@id': siteUrl + '#website' }
const publisher = { '@id': siteUrl + '#organization' }
const software = { '@id': siteUrl + '#software' }
function pageType(path: string, sections: { path: string }[]) {
  if (sections.some(section => section.path === path)) return 'CollectionPage'
  if (path === '/company/contact/') return 'ContactPage'
  if (path === '/company/about/') return 'AboutPage'
  return 'WebPage'
}

export function socialPreview(pathname: string, title: string) {
  const locale = localeFromPath(pathname)
  if (locale !== 'en') {
    const key = landingPage(pathname) ?? 'home'
    return { image: siteUrl + 'social/' + locale + '/' + key + '.png', imageAlt: title }
  }
  const path = pathname
  const { directory, webSplitter, additionalTools, webMerger, workflows } = catalog('en')
  const { demo } = siteSections('en')
  if (path === demo.path) {
    return { image: siteUrl + 'social/demo.png', imageAlt: 'Combine PDF — How it works.' }
  }
  if (path === directory.path) {
    return { image: siteUrl + 'social/tools.png', imageAlt: 'Seven free tools to merge, split and extract PDF pages or convert images on your device.' }
  }
  const tool = [webSplitter, ...additionalTools].find(item => item.path === path)
  if (tool) {
    return { image: siteUrl + 'social/tool-' + path.split('/')[2] + '.png', imageAlt: tool.label + '. ' + tool.summary }
  }
  const workflow = workflows.find(item => item.path === path)
  if (workflow) {
    return {
      image: new URL('/social/' + path.split('/')[2] + '.png', siteUrl).href,
      imageAlt: workflow === webMerger ? 'Merge two PDF files online for free in your browser.' : workflow.heading + ' with Combine PDF.',
    }
  }
  return {
    image: siteUrl + 'social-preview.png',
    imageAlt: 'Combine PDF for Chrome with text, a picture and a chart combined in one PDF.',
  }
}

export function structuredData(url: string, title: string, description: string) {
  const pathname = new URL(url).pathname
  const path = localPath(pathname, 'en')
  const { locale, tag, copy, link, faqs, plans, steps } = pageText(pathname)
  const { webMerger, webSplitter, additionalTools, guides, tools } = catalog(locale)
  const { sections, company, parentSection, demo } = siteSections(locale)
  const absolute = (target: string) => new URL(link(target), siteUrl).href
  const storeUrl = listing(locale)
  const isHome = path === '/'
  const publicPages = isHome ? [demo, ...guides, ...sections.flatMap(section => [section, ...section.pages])]
    .filter(page => translations(page.path).includes(locale))
    .map(page => {
      const url = absolute(page.path)
      return { '@type': pageType(page.path, sections), '@id': url + '#webpage', url, name: page.label, inLanguage: tag }
    }) : []
  const section = sections.find(item => item.path === path)
  const parent = parentSection(path)
  const isDemo = path === demo.path
  const app = [webMerger, webSplitter, ...additionalTools].find(item => item.path === path)
  const guide = guides.find(item => item.path === path)
  const workflow = app ?? guide
  const label = section?.label ?? workflow?.label ?? parent?.pages.find(page => page.path === path)?.label
    ?? (isDemo ? demo.label : title.split(' | ')[0])
  const appId = app && url + '#' + picker[app.key].id
  const mainEntity = isHome ? software
    : isDemo ? { '@id': url + '#video' }
    : section ? { '@id': url + '#items' }
    : parent === company ? publisher
    : app ? { '@id': appId }
    : workflow ? { '@id': url + '#instructions' } : null
  const { image, imageAlt } = socialPreview(pathname, title)
  const primary = guide
    ? { url: new URL(guide.image.src, siteUrl).href, width: guide.image.width, height: guide.image.height, caption: guide.alt }
    : isDemo
      ? { url: new URL(demo.thumbnail, siteUrl).href, width: 1280, height: 720, caption: demo.heading }
      : { url: image, width: 1200, height: 630, caption: imageAlt }
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite', ...website, url: siteUrl, name: 'Combine PDF', publisher, inLanguage: locales.map(key => languages[key].tag),
        ...(isHome && { hasPart: publicPages.map(page => ({ '@id': page['@id'] })) }),
      },
      {
        '@type': 'Organization', ...publisher, name: operatorName, legalName: operatorName,
        url: absolute('/company/about/'), logo,
        description: copy.organization,
        knowsAbout: tools.map(tool => tool.label),
        address: { '@type': 'PostalAddress', ...postalAddress },
        contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', email: supportEmail, url: absolute('/company/contact/') },
      },
      {
        '@type': pageType(path, sections), '@id': url + '#webpage', url, name: title, description, image: primary.url,
        dateModified: dateModified(pathname),
        primaryImageOfPage: { '@type': 'ImageObject', ...primary },
        isPartOf: website, publisher, inLanguage: tag,
        ...(mainEntity && { mainEntity }),
        ...(isHome && { hasPart: [{ '@id': url + '#how-it-works' }, { '@id': url + '#faq' }] }),
        ...(isDemo && { video: mainEntity }),
        ...(!isHome && { breadcrumb: { '@id': url + '#breadcrumb' } }),
      },
      ...(isHome ? [
        ...publicPages,
        {
          '@type': 'SoftwareApplication', ...software, name: 'Combine PDF', description, url, publisher,
          applicationCategory: 'UtilitiesApplication', operatingSystem: ['Windows', 'macOS', 'ChromeOS', 'Linux'],
          inLanguage: locales.map(key => languages[key].tag), softwareRequirements: copy.desktop, image: logo.url,
          sameAs: [storeUrl], screenshot: new URL(locale === 'en' ? panel.src : '/examples/' + locale + '/panel.webp', siteUrl).href,
          subjectOf: [{ '@id': absolute(demo.path) + '#video' },
            ...guides.map(guide => ({ '@id': absolute(guide.path) + '#instructions' }))],
          mainEntityOfPage: { '@id': url + '#webpage' },
          downloadUrl: storeUrl, installUrl: storeUrl, softwareHelp: { '@type': 'WebPageElement', '@id': url + '#support', url: url + '#support' },
          featureList: copy.extensionFeatures,
          offers: plans.map(plan => ({
            '@type': 'Offer', name: plan.name, price: plan.price, priceCurrency: 'USD', url: url + '#pricing',
            description: copy.unlimited + ' · ' + plan.billing,
          })),
        },
        {
          '@type': 'FAQPage', inLanguage: tag, '@id': url + '#faq', isPartOf: { '@id': url + '#webpage' },
          mainEntity: faqs.map(faq => ({ '@type': 'Question', name: faq.title, acceptedAnswer: { '@type': 'Answer', text: faq.description } })),
        },
      ] : [{
        '@type': 'BreadcrumbList', '@id': url + '#breadcrumb', itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Combine PDF', item: absolute('/') },
          ...(parent ? [{ '@type': 'ListItem', position: 2, name: parent.label, item: absolute(parent.path) }] : []),
          { '@type': 'ListItem', position: parent ? 3 : 2, name: label, item: url },
        ],
      }]),
      ...(isDemo ? [{
        '@type': 'VideoObject', '@id': url + '#video', name: demo.heading, description, publisher, inLanguage: 'en',
        mainEntityOfPage: { '@id': url + '#webpage' }, about: software, isAccessibleForFree: true,
        embedUrl: demo.embedUrl, thumbnailUrl: new URL(demo.thumbnail, siteUrl).href,
        uploadDate: demo.uploadDate, duration: 'PT' + demo.seconds + 'S',
      }] : []),
      ...(section ? [{
        '@type': 'ItemList', '@id': url + '#items', name: section.label, numberOfItems: section.pages.length,
        itemListElement: section.pages.map((page, index) => ({
          '@type': 'ListItem', position: index + 1, name: page.label, url: absolute(page.path),
        })),
      }] : []),
      ...(app ? [{
        '@type': 'WebApplication', '@id': appId, name: app.heading, url, description, publisher, image,
        applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', inLanguage: tag,
        mainEntityOfPage: { '@id': url + '#webpage' }, softwareHelp: { '@id': url + '#instructions' },
        browserRequirements: app.key === 'combine' || isConverter(app.key)
          ? 'JavaScript, Web Workers, createImageBitmap and OffscreenCanvas'
          : 'JavaScript and Web Workers',
        isAccessibleForFree: true, offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD', url },
        featureList: [...app.features, copy.localProcessing],
      }] : []),
      ...(isHome || workflow ? [{
        '@type': 'HowTo', '@id': url + (isHome ? '#how-it-works' : '#instructions'),
        name: workflow?.howTo ?? copy.howTitle, inLanguage: tag, publisher,
        ...(guide && { mainEntityOfPage: { '@id': url + '#webpage' }, description: guide.intro }),
        isPartOf: { '@id': url + '#webpage' },
        about: app ? { '@id': appId } : software,
        image: guide ? new URL(guide.image.src, siteUrl).href : image,
        tool: { '@type': 'HowToTool', name: app?.heading ?? 'Combine PDF', url: app ? url : absolute('/') },
        step: (workflow?.steps ?? steps).map((step, index) => ({
          '@type': 'HowToStep', position: index + 1, name: step.title, text: step.description,
        })),
      }] : []),
    ],
  }
}
