// The example clips contain only synthetic documents. Wait for a selection
// before attaching the media URL and play once when the clip is in view.
export function setupDemo(promotion: HTMLElement, labels: { play: string; pause: string }) {
  const control = promotion.querySelector<HTMLButtonElement>('#demo-control')!
  const video = control.querySelector('video')!
  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')
  let manual = false
  let onScreen = !window.IntersectionObserver
  let unavailable = false

  function play() {
    video.muted = true
    video.play?.().catch(() => { /* The play button is available if autoplay is blocked. */ })
  }

  function autoplay() {
    if (!control.hidden && onScreen && !manual && !reduceMotion?.matches && !video.ended) play()
    else if (!onScreen || control.hidden) video.pause?.()
  }

  if (window.IntersectionObserver) {
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.intersectionRatio >= 0.45
      autoplay()
    }, { threshold: 0.45 })
    observer.observe(control)
  }

  function setPlaying(playing: boolean) {
    control.classList.toggle('playing', playing)
    control.setAttribute('aria-label', playing ? labels.pause : labels.play)
  }

  control.addEventListener('click', () => {
    manual = true
    if (video.paused) play()
    else video.pause()
  })
  video.addEventListener('play', () => setPlaying(true))
  video.addEventListener('pause', () => setPlaying(false))
  video.addEventListener('ended', () => setPlaying(false))
  video.addEventListener('error', () => {
    unavailable = true
    show(false)
  })
  reduceMotion?.addEventListener('change', () => {
    if (reduceMotion.matches) video.pause()
  })

  function show(visible: boolean) {
    const hide = !visible || unavailable
    if (control.hidden === hide) return
    control.hidden = hide
    promotion.classList.toggle('demo', !hide)
    if (!hide && !video.hasAttribute('src')) {
      video.preload = 'auto'
      video.src = video.dataset.src!
    }
    autoplay()
  }
  return show
}
