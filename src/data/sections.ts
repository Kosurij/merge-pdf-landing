import { directory, tools } from './tools'

export const demo = {
  path: '/demo/',
  label: 'Video demo',
  heading: 'How to combine PDF files in Chrome',
  title: 'How to Combine PDF Files in Chrome – Video Demo | Combine PDF',
  description: 'Watch the 44-second Combine PDF tutorial. Follow the steps to add files, arrange pages and save a single PDF from the Chrome side panel.',
  watchUrl: 'https://www.youtube.com/watch?v=TR6j5O9A4x0',
  embedUrl: 'https://www.youtube-nocookie.com/embed/TR6j5O9A4x0',
  thumbnail: '/demo-cover.webp',
  uploadDate: '2025-10-15T04:44:47-07:00',
  seconds: 44,
}

export const company = {
  path: '/company/',
  label: 'Company',
  title: 'Combine PDF Company Information and Support',
  description: 'Learn about Kobaltstack LLC, the company behind Combine PDF, and find the right contact for the Chrome extension, web tools and billing.',
  pages: [
    { path: '/company/about/', label: 'About us', title: 'About Combine PDF and Kobaltstack LLC', description: 'Who makes Combine PDF, which features run on your device and how the Chrome extension differs from the web tools.' },
    { path: '/company/contact/', label: 'Contact', title: 'Contact Combine PDF Support – Files, Access and Billing', description: 'Contact Combine PDF support for help with files, Chrome installation, payments, subscription access or refunds.' },
  ],
}

export const legal = {
  path: '/legal/',
  label: 'Legal',
  title: 'Privacy, Terms and Refunds | Combine PDF',
  description: 'Find the privacy policy, terms of service and refund policy for Combine PDF, its web tools and the Chrome extension.',
  pages: [
    { path: '/legal/privacy/', label: 'Privacy Policy', description: 'How the web tools and extension handle documents, account information and analytics.' },
    { path: '/legal/terms/', label: 'Terms of Service', description: 'The terms for using Combine PDF, including account access, licensing and subscriptions.' },
    { path: '/legal/refund/', label: 'Refund Policy', description: 'How to request a refund, when to expect it and when a subscription cancellation takes effect.' },
  ],
}

export const sections = [{ ...directory, pages: tools }, company, legal]

export function parentSection(path: string) {
  return sections.find(section => section.pages.some(page => page.path === path))
}
