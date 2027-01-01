type Counter = ((...args: unknown[]) => void) & { a?: unknown[][]; l?: number }

declare global {
  interface Window { ym?: Counter }
}

const counterId = Number(document.body.dataset.counter)
const enabled = location.hostname === 'combinepdf.now' && counterId > 0

export function track(goal: 'cws_install_click' | 'sample_page' | 'video_click' | 'welcome_open', params = {}) {
  if (!enabled) return
  try {
    window.ym?.(counterId, 'reachGoal', goal, params)
  } catch {
    // A blocked counter must never prevent navigation.
  }
}

function trackClick(event: MouseEvent) {
  if (event.type === 'auxclick' && event.button !== 1) return
  if (!(event.target instanceof Element)) return
  const link = event.target.closest('a')
  if (link?.dataset.placement) track('cws_install_click', { placement: link.dataset.placement })
  if (link?.hasAttribute('data-tutorial')) track('video_click')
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

  window.ym(counterId, 'init', { ssr: true, trackLinks: true, webvisor: false })
  document.addEventListener('click', trackClick)
  document.addEventListener('auxclick', trackClick)
  // This is a page view. Confirm installations in the store's GA4 property.
  if (location.pathname === '/welcome/' || location.pathname === '/welcome') {
    const [navigation] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[]
    if (navigation?.type === 'navigate') track('welcome_open')
  }
}
