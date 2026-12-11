import type { RouteRecordRaw, RouterScrollBehavior } from 'vue-router'
import IndexPage from '@/pages/IndexPage.vue'

declare module 'vue-router' {
  interface RouteMeta {
    title: string
    description: string
    noindex?: boolean
  }
}

export const routes: RouteRecordRaw[] = [
  {
    path: '/', name: 'index', component: IndexPage,
    meta: {
      title: 'Combine PDF | Merge, extract and split PDFs in Chrome',
      description: 'Merge PDF files in Chrome, reorder or extract selected pages, and split a PDF into separate files. Combine PDF processes your documents on your device.',
    },
  },
  {
    path: '/privacypolicy/', name: 'privacyPolicy', component: () => import('@/pages/PrivacyPolicyPage.vue'),
    meta: { title: 'Privacy Policy | Combine PDF', description: 'Read how Combine PDF collects, uses and shares information, what privacy choices you have and how to contact the team.' },
  },
  { path: '/privacy', redirect: '/privacypolicy/' },
  {
    path: '/terms/', component: () => import('@/pages/TermsPage.vue'),
    meta: { title: 'Terms of Service | Combine PDF', description: 'Read the terms for using Combine PDF, including licensing, subscriptions and account responsibilities.' },
  },
  {
    path: '/refund/', component: () => import('@/pages/RefundPage.vue'),
    meta: { title: 'Refund Policy | Combine PDF', description: 'Read the 14-day refund policy for Combine PDF, how to request a refund and when a subscription cancellation takes effect.' },
  },
  {
    path: '/welcome/', name: 'welcome', component: () => import('@/pages/WelcomePage.vue'),
    meta: { title: 'Welcome | Combine PDF', description: 'Pin Combine PDF to your Chrome toolbar and open the extension to merge your first PDF files.', noindex: true },
  },
  {
    path: '/uninstall/', name: 'uninstall', component: () => import('@/pages/UninstallPage.vue'),
    meta: { title: 'Uninstall feedback | Combine PDF', description: 'Share your feedback after uninstalling the Combine PDF extension.', noindex: true },
  },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

export const scrollBehavior: RouterScrollBehavior = (to, _from, savedPosition) => {
  if (savedPosition) return savedPosition
  if (to.hash) {
    const section = document.getElementById(to.hash.slice(1))
    if (section) return { el: section, top: parseFloat(getComputedStyle(section).scrollMarginTop) || 0 }
  }
  return { top: 0 }
}
