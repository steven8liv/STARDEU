import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { PNG } from 'pngjs'
import { inks, motifs, type Motif } from '../newchange/art'
import { categoryIcon } from '../src/domain/itemIcons'
import { itemSchema, icons } from '../src/domain/model'
import { newItem } from '../src/domain/rules'

describe('分类图标', () => {
  it('不同尺寸和款式共用图案，双肩包保留独立轮廓', () => {
    for (const name of ['托特包', '大包', '小号手提包', '帆布包'])
      expect(categoryIcon('包袋', name)).toBe('handbag')
    expect(categoryIcon('包袋', '旅行双肩包')).toBe('bag')
    expect(categoryIcon('服装', '亚麻衬衫')).toBe('shirt')
    expect(categoryIcon('服装', '棉麻连衣裙')).toBe('dress')
    expect(categoryIcon('服装', '上衣')).toBe('top')
    expect(categoryIcon('自选', '')).toBe('box')
  })
  it('蔬菜固定为绿色，不受色板和种类影响', () => {
    for (const name of ['娃娃菜', '西兰花', '紫甘蓝', '土豆'])
      expect(categoryIcon('蔬菜', name)).toBe('vegetable')
    expect(categoryIcon('消耗品', '生菜')).toBe('vegetable')
    expect(inks('vegetable', '#ff0000')).toEqual(inks('vegetable', '#000000'))
    expect(inks('dress', '#ff0000')).not.toEqual(inks('dress', '#000000'))
  })
  it('物品可按新旧键存档并通过校验', () => {
    const item = newItem(0, '2026-01-01')
    for (const icon of Object.keys(icons))
      expect(itemSchema.parse({ ...item, icon, name: '示例' }).icon).toBe(icon)
  })
  it('单图、合图和应用使用同一套像素与透明度', () => {
    const read = (file: string) => readFileSync(new URL('../newchange/' + file, import.meta.url))
    const atlas = PNG.sync.read(read('icons.png'))
    const index = JSON.parse(read('index.json').toString()).icons
    expect(Object.keys(index)).toEqual(Object.keys(motifs))
    for (const key of Object.keys(motifs) as Motif[]) {
      const { x, y, path } = index[key],
        ink = inks(key),
        tile = PNG.sync.read(read(path))
      if (key !== 'car' && key !== 'dresser') expect(Object.hasOwn(icons, key)).toBe(true)
      expect([tile.width, tile.height]).toEqual([16, 16])
      const expected = Buffer.alloc(16 * 16 * 4)
      const area = Buffer.alloc(expected.length)
      motifs[key].rows.forEach((row, j) => {
        expect(row.length).toBe(16)
        atlas.data.copy(
          area,
          j * 64,
          ((y + j) * atlas.width + x) * 4,
          ((y + j) * atlas.width + x + 16) * 4,
        )
        for (const [i, k] of [...row].entries())
          if (k !== '.') {
            if (!ink[k]) throw new Error(key + ' 缺少色值 ' + k)
            expected.writeUInt32BE(Number.parseInt(ink[k].slice(1) + 'ff', 16), (j * 16 + i) * 4)
          }
      })
      expect(expected.equals(tile.data), key).toBe(true)
      expect(expected.equals(area), key).toBe(true)
    }
  })
})
