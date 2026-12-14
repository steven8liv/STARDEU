import type { Item, IconName } from './model'

// A single category may contain many names. Keep these hints out of saved data.
const defaults = new Map<string, IconName>([
  ['电子产品', 'laptop'],
  ['服装', 'top'],
  ['鞋履', 'shoe'],
  ['饰品', 'scarf'],
  ['包袋', 'handbag'],
  ['家居用品', 'mug'],
  ['书籍', 'book'],
  ['收藏品', 'crystal'],
  ['纪念品', 'ticket'],
  ['消耗品', 'apple'],
  ['蔬菜', 'vegetable'],
  ['蔬菜类', 'vegetable'],
  ['绿叶菜', 'vegetable'],
  ['水果', 'apple'],
  ['食品', 'meal'],
  ['餐食', 'meal'],
  ['洗护用品', 'toiletries'],
  ['药品', 'medicine'],
])

export function categoryIcon(category: string, name: string): IconName {
  const group = category.trim()
  if (group === '服装' || group === '饰品') {
    if (/帽/.test(name)) return 'cap'
    if (/戒指|指环/.test(name)) return 'ring'
    if (/眼镜|墨镜/.test(name)) return 'glasses'
    if (/手表|腕表/.test(name)) return 'watch'
  }
  if (group === '鞋履' && /靴/.test(name)) return 'boot'
  if (group === '服装') {
    if (/连衣裙|连身裙|洋装/.test(name)) return 'dress'
    if (/衬衫|衬衣/.test(name)) return 'shirt'
    if (/毛衣|针织衫/.test(name)) return 'sweater'
    if (/夹克|外套|大衣/.test(name)) return 'coat'
    if (/裤/.test(name)) return 'pants'
    if (/裙/.test(name)) return 'skirt'
  }
  if (group === '包袋' && /双肩|背包|书包/.test(name)) return 'bag'
  if (group === '消耗品' || group === '食品') {
    if (
      /蔬菜|青菜|生菜|白菜|菠菜|西兰花|油麦菜|菜心|芹菜|番茄|西红柿|黄瓜|土豆|萝卜|茄子|南瓜|青椒/.test(
        name,
      )
    )
      return 'vegetable'
    if (/洗发|护发|沐浴|洁面|洗手液|洗面奶|洗护/.test(name)) return 'toiletries'
    if (/药片|药品|胶囊|药膏|感冒药/.test(name)) return 'medicine'
    if (/便当|午餐|早餐|晚餐|盒饭/.test(name)) return 'meal'
  }
  return defaults.get(group) ?? 'box'
}

export function garmentLabel(item: Item) {
  const v = item.variant,
    w = item.wear
  if (!w) return item.category
  if (v?.kind === 'hat' && w.slot === '头部') return '帽子 ' + v.no
  if (v?.kind === 'boots' && w.slot === '鞋履') return w.style + ' · 鞋色 ' + v.no
  return w.style
}
