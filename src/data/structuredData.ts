import logo from '../assets/logo.png'
import { faqs, operatorName, plans, postalAddress, steps, storeUrl, supportEmail } from './product'
import { guides, workflows, webMerger } from './workflows'

export const siteUrl = 'https://combinepdf.now/'
const website = { '@id': siteUrl + '#website' }
const publisher = { '@id': siteUrl + '#organization' }
const software = { '@id': siteUrl + '#software' }
const publicPages = [
  { path: '/terms/', label: 'Terms of Service' },
  { path: '/privacypolicy/', label: 'Privacy Policy' },
  { path: '/refund/', label: 'Refund Policy' },
  ...workflows,
].map(({ path, label }) => {
  const url = new URL(path, siteUrl).href
  return { '@type': 'WebPage', '@id': url + '#webpage', url, name: label }
})

export function socialPreview(path: string) {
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
  const isTool = path === webMerger.path
  const guide = guides.find(item => item.path === path)
  const workflow = isTool ? webMerger : guide
  const mainEntity = isHome ? software : isTool ? { '@id': url + '#merger' } : guide ? { '@id': url + '#instructions' } : null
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
        '@type': 'WebPage', '@id': url + '#webpage', url, name: title, description, image,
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
          { '@type': 'ListItem', position: 2, name: workflow?.label ?? title.split(' | ')[0], item: url },
        ],
      }]),
      ...(isTool ? [{
        '@type': 'WebApplication', '@id': url + '#merger', name: webMerger.heading, url, description, publisher, image,
        applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', browserRequirements: 'JavaScript and Web Workers',
        isAccessibleForFree: true, offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD', url },
        featureList: ['Combine two complete PDF files', 'Swap file order', 'Download one PDF', 'On-device processing'],
      }] : []),
      ...(isHome || workflow ? [{
        '@type': 'HowTo', '@id': url + (isHome ? '#how-it-works' : '#instructions'),
        name: workflow?.howTo ?? 'How to combine PDF files in Chrome', inLanguage: 'en', publisher,
        isPartOf: { '@id': url + '#webpage' },
        image: guide ? new URL(guide.image.src, siteUrl).href : image,
        tool: { '@type': 'HowToTool', name: isTool ? webMerger.heading : 'Combine PDF for Chrome', url: isTool ? url : siteUrl },
        step: (workflow?.steps ?? steps).map((step, index) => ({
          '@type': 'HowToStep', position: index + 1, name: step.title, text: step.description,
        })),
      }] : []),
    ],
  }
}
