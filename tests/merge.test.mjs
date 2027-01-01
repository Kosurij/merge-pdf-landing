import { test } from 'node:test'
import assert from 'node:assert/strict'
import { degrees, PDFDocument } from 'pdf-lib'
import { merge } from '../src/merge/merge.ts'

async function pdf(name, widths, withForm = false) {
  const doc = await PDFDocument.create()
  for (const width of widths) doc.addPage([width, 800]).setRotation(degrees(width === 602 ? 90 : 0))
  if (withForm) doc.getForm().createTextField('test').addToPage(doc.getPage(0))
  return new File([await doc.save()], name, { type: 'application/pdf' })
}

test('two whole PDFs preserve order, dimensions and rotation without changing originals', async () => {
  const a = await pdf('private-1.pdf', [601, 602])
  const b = await pdf('private-2.pdf', [603])
  const original = await a.arrayBuffer()
  for (const [files, expected] of [[[a, b], [601, 602, 603]], [[b, a], [603, 601, 602]]]) {
    const result = await merge(files)
    assert.equal(result.pages, 3)
    assert.equal(result.pdf.type, 'application/pdf')
    const doc = await PDFDocument.load(await result.pdf.arrayBuffer())
    assert.deepEqual(doc.getPages().map(p => p.getWidth()), expected)
    assert.equal(doc.getPage(expected.indexOf(602)).getRotation().angle, 90)
  }
  assert.deepEqual(await a.arrayBuffer(), original)
})

test('the two-file boundary is enforced before reading any document', async () => {
  let reads = 0
  const file = { arrayBuffer() { reads++ } }
  for (const files of [[], [file], [file, file, file]]) {
    assert.deepEqual(await merge(files), { error: 'count' })
  }
  assert.equal(reads, 0)
})

test('a malformed file or active form aborts the whole operation without exposing a name', async () => {
  const ok = await pdf('ok.pdf', [601])
  const broken = new File(['bad file'], 'private.pdf')
  const form = await pdf('form.pdf', [600], true)
  assert.deepEqual(await merge([ok, broken]), { error: 'invalid', position: 2 })
  assert.deepEqual(await merge([form, ok]), { error: 'form', position: 1 })
})
