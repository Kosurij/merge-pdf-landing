type Counter = ((...args: unknown[]) => void) & { a?: unknown[][]; l?: number }

declare global {
  interface Window { ym?: Counter }
}

const counterId = Number(document.body.dataset.counter)
const enabled = location.hostname === 'combinepdf.now' && counterId > 0
const onWelcome = /^\/welcome\/?$/.test(location.pathname)
const clickKey = 'combinepdf:last-store-click'
const day = 24 * 60 * 60 * 1000
const placements = ['header', 'hero', 'rating', 'pricing', 'footer']

type Goal = 'cws_install_click' | 'sample_page' | 'video_click' | 'welcome_open' | 'cws_welcome_24h'

export function track(goal: Goal, params = {}) {
  if (!enabled) return
  try {
    window.ym?.(counterId, 'reachGoal', goal, {
      locale: document.documentElement.lang,
      page: onWelcome ? 'welcome' : 'home',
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
  if (placement && placements.includes(placement)) {
    try {
      localStorage.setItem(clickKey, JSON.stringify({ placement, at: Date.now() }))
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
    const { placement, at } = JSON.parse(raw)
    const age = Date.now() - at
    if (!Number.isSafeInteger(at) || age < 0 || age > day || !placements.includes(placement)) {
      localStorage.removeItem(clickKey)
      return
    }
    if (!opened || document.referrer.startsWith(location.origin + '/')) return
    localStorage.removeItem(clickKey)
    track('cws_welcome_24h', { placement })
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

  window.ym(counterId, 'init', {
    ssr: true, trackLinks: true, accurateTrackBounce: true, clickmap: true, webvisor: false,
  })
  document.addEventListener('click', trackClick)
  document.addEventListener('auxclick', trackClick)
  checkWelcome()
}
