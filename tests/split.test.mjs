import test from 'node:test'
import assert from 'node:assert/strict'
import { degrees, PDFDocument } from 'pdf-lib'
import { unzipSync } from 'fflate'
import { openSingle as openPDF } from '../src/merge/source.ts'
import { split } from '../src/merge/split.ts'

const openSingle = files => openPDF(files, 'split')

async function sample(count, form = false) {
  const source = await PDFDocument.create()
  for (let i = 0; i < count; i++) {
    const page = source.addPage([410 + i, 720])
    if (i === 1) page.setRotation(degrees(90))
  }
  if (form) source.getForm().createTextField('value').addToPage(source.getPage(0))
  return new File([await source.save()], 'sensitive-name.pdf', { type: 'application/pdf' })
}

test('one PDF splits at fixed intervals with the last page, order and rotation preserved', async () => {
  const original = await sample(13)
  const before = await original.arrayBuffer()
  const source = await openSingle([original])
  for (const size of [1, 2, 3, 12]) {
    const output = await split(source, size)
    assert.equal(output.parts, Math.ceil(13 / size))
    assert.equal(output.zip.type, 'application/zip')
    const archive = unzipSync(new Uint8Array(await output.zip.arrayBuffer()))
    const keys = Object.keys(archive)
    assert.equal(keys.length, output.parts)
    assert.deepEqual(keys, [...keys].sort())
    let position = 0
    for (const key of keys) {
      assert.match(key, /^Part-\d+\.pdf$/)
      const doc = await PDFDocument.load(archive[key])
      assert.equal(doc.getPageCount(), Math.min(size, 13 - position))
      for (const page of doc.getPages()) {
        assert.equal(page.getWidth(), 410 + position)
        assert.equal(page.getRotation().angle, position === 1 ? 90 : 0)
        position++
      }
    }
    assert.equal(position, 13)
  }
  assert.deepEqual(await original.arrayBuffer(), before)
})

test('the split worker refuses a batch before reading files, single pages, forms and invalid PDFs', async () => {
  let reads = 0
  const file = { arrayBuffer() { reads++ } }
  assert.equal(await openSingle([file, file]), 'count')
  assert.equal(await openSingle([]), 'count')
  assert.equal(reads, 0)
  assert.equal(await openSingle([await sample(1)]), 'short')
  assert.equal(await openSingle([await sample(2, true)]), 'form')
  assert.equal(await openSingle([new File(['bad'], 'x.pdf')]), 'invalid')
})

test('no empty or unsplit ZIP can be requested through an invalid interval', async () => {
  const doc = await openSingle([await sample(8)])
  for (const interval of [NaN, Infinity, -1, 0, 1.5, 8, 9]) {
    assert.deepEqual(await split(doc, interval), { error: 'interval' })
  }
})
