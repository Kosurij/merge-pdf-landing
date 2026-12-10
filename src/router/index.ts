import { createRouter, createWebHistory } from 'vue-router'
import IndexPage from "@/pages/IndexPage.vue";
import WelcomePage from "@/pages/WelcomePage.vue";
import UninstallPage from "@/pages/UninstallPage.vue";
import PolicyPage from '@/pages/PolicyPage.vue'
import PrivacyPolicyPage from "@/pages/PrivacyPolicyPage.vue";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior(to, _from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.hash) {
      const section = document.getElementById(to.hash.slice(1))
      if (section) {
        return { el: section, top: parseFloat(getComputedStyle(section).scrollMarginTop) || 0 }
      }
    }
    return { top: 0 }
  },
  routes: [
    {
      path: '/',
      name: 'index',
      component: IndexPage,
    },
    {
      path: '/welcome',
      name: 'welcome',
      component: WelcomePage,
    },
    {
      path: '/uninstall',
      name: 'uninstall',
      component: UninstallPage,
    },
    {
      path: '/privacyPolicy',
      alias: '/privacy',
      name: 'privacyPolicy',
      component: PrivacyPolicyPage,
    },
    {
      path: '/terms',
      component: PolicyPage,
      props: { title: 'Terms of Service', contactText: 'For the terms that apply to Combine PDF, contact our support team.' },
    },
    {
      path: '/refund',
      component: PolicyPage,
      props: { title: 'Refund Policy', contactText: 'For questions about a purchase or to request a refund, contact support with the email used for your purchase.' },
    },
    { path: '/:pathMatch(.*)*', redirect: '/' }
  ],
})

export default router
