import { catalog } from '../i18n/catalog'
import { type Locale } from '../i18n/locale'
import { messages } from '../i18n/messages'

export function siteSections(locale: Locale) {
  const { directory, tools } = catalog(locale)
  const { meta, ui } = messages(locale)
  const demo = {
    path: '/demo/', label: ui.demoLabel, heading: meta.videoHeading, title: meta.videoTitle, description: meta.videoDescription,
    watchUrl: 'https://www.youtube.com/watch?v=TR6j5O9A4x0',
    embedUrl: 'https://www.youtube-nocookie.com/embed/TR6j5O9A4x0',
    thumbnail: locale === 'en' ? '/demo-cover.webp' : '/social/' + locale + '/demo-cover.webp',
    uploadDate: '2025-10-15T04:44:47-07:00',
    seconds: 44,
  }
  const company = {
    path: '/company/', label: meta.company, title: meta.companyTitle, description: meta.companyDescription,
    pages: [
      { path: '/company/about/', label: meta.about, title: meta.aboutTitle, description: meta.aboutDescription },
      { path: '/company/contact/', label: meta.contactLabel, title: meta.contactTitle, description: meta.contactDescription },
    ],
  }
  const legal = {
    path: '/legal/', label: meta.legal, title: meta.legalTitle, description: meta.legalDescription,
    pages: [
      { path: '/legal/privacy/', label: meta.privacy, description: meta.privacyDescription },
      { path: '/legal/terms/', label: meta.terms, description: meta.termsDescription },
      { path: '/legal/refund/', label: meta.refund, description: meta.refundDescription },
    ],
  }
  const sections = [{ ...directory, pages: tools }, company, legal]
  const parentSection = (path: string) => sections.find(section => section.pages.some(page => page.path === path))
  return { sections, parentSection, demo, company, legal }
}
