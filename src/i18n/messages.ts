import { freeExports, prices } from '../data/product'
import { languages, localPath, localeFromPath, type Locale } from './locale'

type Copy = typeof import('./en/copy.json')
type Meta = typeof import('./en/meta.json')
type UI = typeof import('./en/ui.json')
const copyFiles = import.meta.glob<Copy>('./*/copy.json', { eager: true, import: 'default' })
const metaFiles = import.meta.glob<Meta>('./*/meta.json', { eager: true, import: 'default' })
const uiFiles = import.meta.glob<UI>('./*/ui.json', { eager: true, import: 'default' })

// Only imported by build-time Astro components. Interactive controls get their own small dictionary.
export function messages(locale: Locale, pathname?: string) {
  const copy = copyFiles['./' + locale + '/copy.json']
  const ui = uiFiles['./' + locale + '/ui.json']
  const meta = metaFiles['./' + locale + '/meta.json']
  const withCount = (value: string) => value.replace('{count}', String(freeExports))
  const plans = [
    { name: copy.monthly, price: prices.monthly, period: copy.month, billing: copy.monthlyBilling },
    { name: copy.yearly, price: prices.yearly, period: copy.year, billing: copy.yearlyBilling },
    { name: copy.lifetime, price: prices.lifetime, period: '', billing: copy.once },
  ]
  const faqs = copy.faqs.map(({ title, description }) => ({ title, description: withCount(description) }))
  return {
    locale, tag: languages[locale].tag, ui, meta, copy, plans, faqs, steps: copy.steps,
    pricingIntro: withCount(copy.pricingIntro),
    link: (path: string) => {
      const href = localPath(path, locale)
      // Fragment-only links keep the current query string and avoid reloading the page.
      return pathname && href.startsWith(pathname + '#') ? href.slice(pathname.length) : href
    },
  }
}

export const pageText = (path: string) => messages(localeFromPath(path), path)

export function formatPrice(price: number, tag: string) {
  return new Intl.NumberFormat(tag, {
    style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 2,
  }).format(price)
}
