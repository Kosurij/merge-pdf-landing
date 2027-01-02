import { writeFile } from 'node:fs/promises'
import sharp from 'sharp'

const svg = 'public/favicon/favicon.svg'
const blue = '#0076ff'
const render = size => sharp(svg, { density: 288 }).resize(size)

// ICO stores a six-byte header, one 16-byte directory entry per size, then the PNGs.
const sizes = [16, 32, 48]
const frames = await Promise.all(sizes.map(size => render(size).png().toBuffer()))
const directory = Buffer.alloc(6 + 16 * sizes.length)
directory.writeUInt16LE(1, 2)
directory.writeUInt16LE(sizes.length, 4)
let offset = directory.length
for (const [index, frame] of frames.entries()) {
  const entry = 6 + index * 16
  directory[entry] = directory[entry + 1] = sizes[index]
  directory.writeUInt16LE(1, entry + 4)
  directory.writeUInt16LE(32, entry + 6)
  directory.writeUInt32LE(frame.length, entry + 8)
  directory.writeUInt32LE(offset, entry + 12)
  offset += frame.length
}
await writeFile('public/favicon.ico', Buffer.concat([directory, ...frames]))

await render(96).toFile('public/favicon/favicon-96x96.png')
await render(180).flatten({ background: blue }).toFile('public/apple-touch-icon.png')

for (const size of [192, 512]) {
  await render(size).toFile(`public/favicon/web-app-manifest-${size}x${size}.png`)
  // Keep the entire document and plus inside the central 80% diameter.
  const pad = Math.ceil(size / 12)
  await render(size - 2 * pad).flatten({ background: blue })
    .extend({ top: pad, bottom: pad, left: pad, right: pad, background: blue })
    .toFile(`public/favicon/maskable-${size}x${size}.png`)
}
