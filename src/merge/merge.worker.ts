import { merge } from './merge'

// The main thread can terminate the parser without waiting for a large or
// malformed PDF. Only the result or a fixed error code crosses this boundary.
self.onmessage = async (event: MessageEvent<File[]>) => {
  try {
    self.postMessage(await merge(event.data))
  } catch {
    self.postMessage({ error: 'invalid' })
  }
}
