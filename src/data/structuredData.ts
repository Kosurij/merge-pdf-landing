import { faqs, plans, steps, storeUrl } from './product'

export const siteUrl = 'https://combinepdf.now/'
const website = { '@id': `${siteUrl}#website` }
const publisher = { '@id': `${siteUrl}#organization` }
const software = { '@id': `${siteUrl}#software` }

export function structuredData(url: string, title: string, description: string) {
  const isHome = url === siteUrl
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', ...website, url: siteUrl, name: 'Combine PDF', publisher, inLanguage: 'en' },
      {
        '@type': 'Organization', ...publisher, name: 'Combine PDF', url: siteUrl,
        contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', email: 'kosurij.dm@gmail.com' },
      },
      {
        '@type': 'WebPage', '@id': `${url}#webpage`, url, name: title, description,
        isPartOf: website, publisher, inLanguage: 'en',
        ...(isHome ? { mainEntity: software } : { breadcrumb: { '@id': `${url}#breadcrumb` } }),
      },
      ...(isHome ? [
        {
          '@type': 'SoftwareApplication', ...software, name: 'Combine PDF', description, url, publisher,
          applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any operating system supported by Chrome',
          downloadUrl: storeUrl, installUrl: storeUrl, softwareHelp: { '@id': `${url}#support` },
          featureList: ['Quick Merge', 'Reorder individual PDF pages', 'Extract selected pages', 'Split PDFs into a ZIP archive', 'Local PDF processing'],
          offers: plans.map(plan => ({
            '@type': 'Offer', name: plan.name, price: plan.price, priceCurrency: 'USD', url: `${url}#pricing`,
            description: `Preview plan. Unlimited PDF saves. ${plan.billing}.`,
          })),
        },
        {
          '@type': 'HowTo', '@id': `${url}#how-it-works`, name: 'How to combine PDF files in Chrome',
          step: steps.map((step, index) => ({ '@type': 'HowToStep', position: index + 1, name: step.title, text: step.description })),
        },
        {
          '@type': 'FAQPage', '@id': `${url}#faq`, isPartOf: { '@id': `${url}#webpage` },
          mainEntity: faqs.map(faq => ({ '@type': 'Question', name: faq.title, acceptedAnswer: { '@type': 'Answer', text: faq.description } })),
        },
      ] : [{
        '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`, itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Combine PDF', item: siteUrl },
          { '@type': 'ListItem', position: 2, name: title.split(' | ')[0], item: url },
        ],
      }]),
    ],
  }
}
