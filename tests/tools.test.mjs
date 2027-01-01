import test from 'node:test'
import assert from 'node:assert/strict'
import { degrees, PDFDocument } from 'pdf-lib'
import { extract } from '../src/merge/extract.ts'
import { openSingle } from '../src/merge/source.ts'
import { imagePDF, checkImage } from '../src/merge/images.ts'
import { nextInput, validTypes } from '../src/merge/files.ts'

const pdf = new File([], 'document.PDF')
const jpeg = new File([], 'receipt.JPEG')
const webp = new File([], 'photo.webp')
const png = new File([], 'photo.png')

test('Extract accepts one input, keeps source order, page geometry and rotations', async () => {
  const doc = await PDFDocument.create()
  for (const width of [500, 520, 540, 560]) doc.addPage([width, 800])
  doc.getPage(3).setRotation(degrees(90))
  const file = new File([await doc.save()], 'private.pdf')
  const source = await openSingle([file], 'extract')
  const selection = [4, 1]
  const result = await extract(source, selection)
  assert.deepEqual(selection, [4, 1])
  assert.equal(result.pages, 2)
  assert.equal(result.pdf.type, 'application/pdf')
  const output = await PDFDocument.load(await result.pdf.arrayBuffer())
  assert.deepEqual(output.getPages().map(p => [p.getWidth(), p.getRotation().angle]), [[500, 0], [560, 90]])
  assert.equal(source.getPageCount(), 4)
  assert.equal((await extract(source, [3])).pages, 1)
})

test('Extract rejects oversized batches and invalid selections without making a partial file', async () => {
  const doc = await PDFDocument.create()
  doc.addPage()
  const single = new File([await doc.save()], 'cover.pdf')
  assert.equal((await extract(await openSingle([single], 'extract'), [1])).pages, 1)
  for (const files of [[], [pdf, pdf]]) assert.equal(await openSingle(files, 'extract'), 'count')
  assert.equal(await openSingle([pdf], 'extract'), 'invalid')
  doc.addPage()
  doc.addPage()
  for (const pages of [[], [1, 2, 3], [1, 1], [4], [0], [1.1], [NaN], [1, -1], ['1']]) {
    assert.deepEqual(await extract(doc, pages), { error: 'selection' })
  }
  doc.getForm().createTextField('field').addToPage(doc.getPage(0))
  assert.equal(await openSingle([new File([await doc.save()], 'form.pdf')], 'extract'), 'form')
})

test('Combine accepts either order and narrows the picker to the remaining file type', async () => {
  assert.ok(validTypes('combine', [pdf, jpeg]))
  assert.ok(validTypes('combine', [jpeg, pdf]))
  assert.ok(validTypes('combine', [new File([], 'other.jpg')]))
  assert.ok(nextInput('combine', pdf).accept.includes('.jpeg'))
  assert.ok(nextInput('combine', jpeg).accept.includes('.pdf'))
  for (const pair of [[pdf, pdf], [jpeg, jpeg], [pdf, webp], [png, pdf]]) {
    assert.deepEqual(await imagePDF('combine', pair), { error: 'format' })
  }
  for (const input of [[], [pdf], [pdf, jpeg, jpeg]]) {
    assert.deepEqual(await imagePDF('combine', input), { error: 'count' })
  }
  assert.deepEqual(await imagePDF('combine', [pdf, jpeg]), { error: 'invalid' })
  assert.deepEqual(await imagePDF('combine', [jpeg, pdf]), { error: 'image' })
})

test('WebP requires a single still image and ignores misleading filenames and MIME types', async () => {
  for (const input of [[], [webp, webp]]) {
    assert.deepEqual(await imagePDF('convert', input), { error: 'count' })
  }
  for (const file of [jpeg, pdf, png]) {
    assert.deepEqual(await imagePDF('convert', [file]), { error: 'format' })
  }
  const fake = new File(['%PDF-1.7'], 'private.webp', { type: 'image/webp' })
  assert.deepEqual(await imagePDF('convert', [fake]), { error: 'image' })
  const animation = new File(['RIFF0000WEBPVP8X0000', Uint8Array.of(2)], 'moving.webp')
  assert.deepEqual(await imagePDF('convert', [animation]), { error: 'animated' })
  assert.equal(await checkImage(animation, 'jpeg'), 'image')
})
