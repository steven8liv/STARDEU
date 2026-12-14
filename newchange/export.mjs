import { PNG } from 'pngjs'
import { inks, motifs } from './art.ts'
import { mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
const out = fileURLToPath(new URL('.', import.meta.url))
const entries = Object.entries(motifs)
const image = (width, height) => new PNG({ width, height })
function rect(p, x, y, w, h, col) {
  const v = parseInt(col.slice(1), 16) * 256 + 255
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) p.data.writeUInt32BE(v, 4 * ((y + j) * p.width + x + i))
}
const cols = 7,
  rows = Math.ceil(entries.length / cols)
const preview = image(32 + cols * 128, 32 + rows * 128),
  atlas = image(cols * 16, rows * 16)
rect(preview, 0, 0, preview.width, preview.height, '#f8bd72')
const index = {}
function save(name, bitmap) {
  writeFileSync(join(out, name + '.png'), PNG.sync.write(bitmap))
}
for (const dir of ['menu', 'items']) mkdirSync(join(out, dir), { recursive: true })
for (const [i, [key, { rows, color }]] of entries.entries()) {
  const dir = key === 'dresser' || key === 'car' ? 'menu' : 'items',
    path = dir + '/' + key
  const tile = image(16, 16),
    colors = inks(key),
    x = i % cols,
    y = Math.floor(i / cols),
    X = 20 + 128 * x,
    Y = 20 + 128 * y
  index[key] = { path: path + '.png', x: x * 16, y: y * 16, color }
  rect(preview, X, Y, 120, 120, '#ffdf91')
  rect(preview, X, Y, 120, 114, '#c98240')
  rect(preview, X + 6, Y + 6, 114, 108, '#ffcd81')
  for (const [j, row] of rows.entries())
    for (const [k, pixel] of [...row].entries()) {
      if (pixel === '.') continue
      const col = colors[pixel]
      if (!col || k >= 16 || j >= 16) throw Error(key + ' / ' + pixel)
      rect(tile, k, j, 1, 1, col)
      rect(atlas, 16 * x + k, 16 * y + j, 1, 1, col)
      rect(preview, X + 14 + 6 * k, Y + 10 + 6 * j, 6, 6, col)
    }
  save(path, tile)
}
save('icons', atlas)
save('preview', preview)
writeFileSync(
  join(out, 'index.json'),
  JSON.stringify({ tileSize: 16, icons: index }, null, 2) + '\n',
)
