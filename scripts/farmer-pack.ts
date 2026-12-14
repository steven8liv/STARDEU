import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { PNG } from 'pngjs'
// Slots are four views wide. Keep the supplied coordinates, including the
// second row of shirt dye masks and the female set on the pants sheets.
interface Piece {
  type: string
  no: number
  id: number | string
  colors: string[]
  hatOffset: number
  variants: Record<string, { hairstyle: number | null; bald: boolean }>
  hairMode: string
  color: string
  sleeves: boolean
}
export function farmerPack(root: string) {
  const dir = join(root, '01-Farmer')
  if (!existsSync(join(dir, 'catalog.json'))) return null
  const items: Piece[] = JSON.parse(readFileSync(join(dir, 'catalog.json'), 'utf8')).items
  const atlas = new PNG({ width: 1024, height: 1536 })
  let x = 0,
    y = 0,
    h = 0
  const slots: Record<string, number[]> = {}
  function add(key: string, path: string) {
    const source = PNG.sync.read(readFileSync(join(dir, path + '.png')))
    if (x + source.width > atlas.width) {
      x = 0
      y += h
      h = 0
    }
    PNG.bitblt(source, atlas, 0, 0, source.width, source.height, x, y)
    slots[key] = [x, y]
    x += source.width
    h = Math.max(h, source.height)
  }
  for (const body of ['male', 'female', 'male-bald', 'female-bald']) add(body, 'Body/' + body)
  const group = (type: string) => items.filter((i) => i.type === type).sort((a, b) => a.no - b.no)
  const styles = group('Hair')
  const hairKey = (id: number | null) =>
    id === null
      ? null
      : id < 0
        ? 'alt' + id
        : 'Hair' + (styles.find((row) => row.id === id)?.no ?? 1)
  for (const type of ['Pants', 'MorePants', 'Hair', 'Hats', 'Acc', 'Shirt', 'MoreShirts']) {
    for (const item of group(type)) {
      const key = type === 'MorePants' ? 'Pants' : type === 'MoreShirts' ? 'Shirt' : type
      add(key + item.no, type + '/views/' + String(item.no).padStart(3, '0'))
    }
  }
  for (const id of [-101, -110, -111, -114, -115]) add('alt' + id, 'HatHair/id-' + id)
  return {
    png: PNG.sync.write(atlas),
    slots,
    skin: group('Skin').map((i) => i.colors),
    boot: group('Boots').map((i) => i.colors),
    hair: styles.map((i) => ({
      offset: i.hatOffset,
      modes: Object.fromEntries(
        Object.entries(i.variants).map(([k, v]) => [k, [hairKey(v.hairstyle), v.bald]]),
      ),
    })),
    hats: group('Hats').map((i) => i.hairMode),
    shirts: [...group('Shirt'), ...group('MoreShirts')].map((i) => [i.color, i.sleeves]),
  }
}
