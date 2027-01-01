import { landingPage, landingPages, placements } from './data/paths.ts'
import { languages, localeFromPath, localPath, locales } from './i18n/locale.ts'

type Counter = ((...args: unknown[]) => void) & { a?: unknown[][]; l?: number }

declare global {
  interface Window { ym?: Counter }
}

const counterId = Number(document.body.dataset.counter)
const enabled = location.hostname === 'combinepdf.now' && counterId > 0
const onWelcome = /^\/welcome\/?$/.test(localPath(location.pathname, 'en'))
const page = landingPage(location.pathname)
const locale = languages[localeFromPath(location.pathname)].tag
const clickKey = 'combinepdf:last-store-click'
const day = 24 * 60 * 60 * 1000
type Goal = 'cws_install_click' | 'sample_page' | 'video_click' | 'welcome_open' | 'cws_welcome_24h'
  | 'preview_started' | 'preview_succeeded' | 'preview_download' | 'preview_limit'

export function track(goal: Goal, params = {}) {
  if (!enabled) return
  try {
    window.ym?.(counterId, 'reachGoal', goal, {
      locale,
      page: onWelcome ? 'welcome' : page,
      ...params,
    })
  } catch {
    // A blocked counter must never prevent navigation.
  }
}

function trackClick(event: MouseEvent) {
  if (event.type === 'auxclick' && event.button !== 1) return
  if (!(event.target instanceof Element)) return
  const link = event.target.closest('a')
  const placement = link?.dataset.placement
  if (page && placement && placements.some(value => value === placement)) {
    try {
      localStorage.setItem(clickKey, JSON.stringify({ page, placement, locale, at: Date.now() }))
    } catch { /* Storage is optional. */ }
    track('cws_install_click', { placement })
  }
  if (link?.hasAttribute('data-tutorial')) track('video_click')
}

// Chrome opens welcome in a new tab. Attribute it once to the last store link.
function checkWelcome() {
  const [navigation] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[]
  const opened = onWelcome && navigation?.type === 'navigate'
  if (opened) track('welcome_open')

  try {
    const raw = localStorage.getItem(clickKey)
    if (!raw) return
    const { placement, at, page: source_page = 'home', locale: source_locale = 'en' } = JSON.parse(raw)
    const age = Date.now() - at
    if (!Number.isSafeInteger(at) || age < 0 || age > day || !placements.includes(placement)
      || !locales.some(key => languages[key].tag === source_locale) || !Object.values(landingPages).includes(source_page)) {
      localStorage.removeItem(clickKey)
      return
    }
    if (!opened || document.referrer.startsWith(location.origin + '/')) return
    localStorage.removeItem(clickKey)
    track('cws_welcome_24h', { placement, source_page, source_locale })
  } catch {
    try { localStorage.removeItem(clickKey) } catch { /* Storage is blocked. */ }
  }
}

export function startAnalytics() {
  if (!enabled) return
  if (!window.ym) {
    const queue: Counter = (...args) => { queue.a?.push(args) }
    queue.a = []
    queue.l = Date.now()
    window.ym = queue
    const script = document.createElement('script')
    script.async = true
    script.src = `https://mc.yandex.ru/metrika/tag.js?id=${counterId}`
    document.head.append(script)
  }

  // On file tools use only explicit, fixed-name events for interactions.
  const recordInteractions = page !== 'merge_pdf' && !page?.startsWith('tool_') && !document.querySelector('input[type=file]')
  window.ym(counterId, 'init', {
    ssr: true, accurateTrackBounce: true,
    trackLinks: recordInteractions, clickmap: recordInteractions, webvisor: recordInteractions,
  })
  document.addEventListener('click', trackClick)
  document.addEventListener('auxclick', trackClick)
  checkWelcome()
}
