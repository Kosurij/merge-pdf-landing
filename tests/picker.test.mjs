import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { parseHTML } from 'linkedom'

test('picker and drop zone refuse overflow, preserve the original pair and release files on exit', async () => {
  const { window } = parseHTML(readFileSync('dist/tools/merge-pdf/index.html', 'utf8'))
  const { document, Event } = window
  Object.assign(globalThis, { document, window, location: new URL('http://localhost/tools/merge-pdf/') })
  const { setupPicker } = await import('../src/merge/picker.ts')
  const get = id => document.getElementById(id)
  setupPicker(get('merger'))
  const input = get('pdf-input')
  const file = name => new File(['mock'], name, { type: 'application/pdf' })
  const a = file('A.pdf'), b = file('B.pdf'), c = file('C.pdf')
  function choose(...files) {
    input.files = files
    input.dispatchEvent(new Event('change'))
  }
  function drop(...files) {
    const event = new Event('drop', { bubbles: true })
    event.dataTransfer = { files, types: ['Files'] }
    get('drop-area').dispatchEvent(event)
  }
  const names = () => [...document.querySelectorAll('#files bdi')].map(el => el.textContent)
  choose(a, b, c)
  assert.equal(get('limit').hidden, false)
  assert.equal(get('select').hidden, true)
  assert.deepEqual(names(), ['', ''])
  get('back').click()
  choose(a)
  drop(b, c)
  assert.equal(get('limit').hidden, false)
  assert.deepEqual(names(), ['A.pdf', ''])
  get('back').click()
  drop(b)
  assert.equal(get('pair-actions').hidden, false)
  get('swap').click()
  drop(c)
  assert.equal(get('limit').hidden, false)
  assert.deepEqual(names(), ['B.pdf', 'A.pdf'])
  get('back').click()
  get('more').click()
  assert.equal(get('limit').hidden, false)
  get('back').click()
  document.querySelector('#files button').click()
  assert.deepEqual(names(), ['A.pdf', ''])
  assert.equal(get('pair-actions').hidden, true)
  window.dispatchEvent(new Event('pagehide'))
  assert.deepEqual(names(), ['', ''])
})
