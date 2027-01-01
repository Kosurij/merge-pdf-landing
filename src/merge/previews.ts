import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

GlobalWorkerOptions.workerSrc = workerUrl

// Parse only the local buffer. PDF.js never receives a source URL or file name.
export function openPreviews(data: ArrayBuffer) {
  const loading = getDocument({ data, useWorkerFetch: false, useWasm: false, enableXfa: false })
  let rendering: { cancel(): void } | undefined
  let generation = 0

  async function draw(buttons: HTMLButtonElement[], start: number) {
    const current = ++generation
    rendering?.cancel()
    const pdf = await loading.promise
    for (const [i, button] of buttons.entries()) {
      if (current !== generation) return
      const page = await pdf.getPage(start + i)
      if (current !== generation) return
      try {
        const { width, height } = page.getViewport({ scale: 1 })
        const viewport = page.getViewport({ scale: Math.min(220 / width, 300 / height) })
        const canvas = document.createElement('canvas')
        canvas.width = Math.max(1, Math.ceil(viewport.width))
        canvas.height = Math.max(1, Math.ceil(viewport.height))
        const task = page.render({ canvas, viewport })
        rendering = task
        await task.promise
        if (current === generation) button.querySelector('.sheet')!.replaceChildren(canvas)
      } finally {
        page.cleanup()
      }
    }
  }

  function close() {
    generation++
    rendering?.cancel()
    void loading.destroy().catch(() => {})
  }

  return { draw, close }
}
