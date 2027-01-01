import { faqs, operatorName, plans, postalAddress, steps, storeUrl, supportEmail } from './product'

export const siteUrl = 'https://combinepdf.now/'
const website = { '@id': `${siteUrl}#website` }
const publisher = { '@id': `${siteUrl}#organization` }
const policyPages = [
  ['terms/', 'Terms of Service'],
  ['privacypolicy/', 'Privacy Policy'],
  ['refund/', 'Refund Policy'],
].map(([path, name]) => ({ '@type': 'WebPage', '@id': `${siteUrl}${path}#webpage`, url: siteUrl + path, name }))
const software = { '@id': `${siteUrl}#software` }

export function structuredData(url: string, title: string, description: string) {
  const isHome = url === siteUrl
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', ...website, url: siteUrl, name: 'Combine PDF', publisher, inLanguage: 'en', hasPart: policyPages.map(page => ({ '@id': page['@id'] })) },
      {
        '@type': 'Organization', ...publisher, name: operatorName, legalName: operatorName,
        address: { '@type': 'PostalAddress', ...postalAddress },
        contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', email: supportEmail },
      },
      {
        '@type': 'WebPage', '@id': `${url}#webpage`, url, name: title, description,
        isPartOf: website, publisher, inLanguage: 'en',
        ...(isHome ? { mainEntity: software } : { breadcrumb: { '@id': `${url}#breadcrumb` } }),
      },
      ...(isHome ? [
        ...policyPages,
        {
          '@type': 'SoftwareApplication', ...software, name: 'Combine PDF', description, url, publisher,
          applicationCategory: 'UtilitiesApplication', operatingSystem: ['Windows', 'macOS', 'ChromeOS', 'Linux'],
          softwareRequirements: 'Google Chrome on desktop',
          downloadUrl: storeUrl, installUrl: storeUrl, softwareHelp: { '@type': 'WebPageElement', '@id': `${url}#support`, url: `${url}#support` },
          featureList: ['Quick Merge', 'Organize Pages', 'Rotate and remove pages', 'Convert JPG, PNG and WebP to PDF', 'Extract selected pages', 'Split PDFs into a ZIP archive', 'Local PDF processing'],
          offers: plans.map(plan => ({
            '@type': 'Offer', name: plan.name, price: plan.price, priceCurrency: 'USD', url: `${url}#pricing`,
            description: `Unlimited PDF saves. ${plan.billing}.`,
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
