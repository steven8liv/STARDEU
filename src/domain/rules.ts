import {
  id,
  CAPACITY,
  type Item,
  type State,
  type Gear,
  type Change,
  type Slot,
  initial,
  type Revision,
} from './model'

export const today = (now = new Date()) =>
  [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-')
export const shift = (date: string, days: number) =>
  new Date(Date.parse(date) + days * 86400000).toISOString().slice(0, 10)
export const span = (from: string, to: string) =>
  Math.max(1, 1 + (Date.parse(to) - Date.parse(from)) / 86400000)
export const age = (birth: string, day: string) =>
  Number(day.slice(0, 4)) - Number(birth.slice(0, 4)) - Number(day.slice(5) < birth.slice(5))
export const held = (i: Item) => !i.ended
export const wearable = (i: Item) => !!i.wear && held(i) && i.status !== '已损坏'
export function available(gear: Gear, items: Item[]): Gear {
  return Object.fromEntries(
    Object.entries(gear).filter(([s, k]) =>
      items.some((i) => i.id === k && wearable(i) && i.wear?.slot === s),
    ),
  )
}
export function toggle(s: State, slot: Slot, key?: string): Change {
  const gear = { ...s.gear }
  if (!key || gear[slot] === key) delete gear[slot]
  else gear[slot] = key
  return { gear }
}
// Old archives could contain more than ten rows. Keep them readable and editable,
// but don't let a new acquisition or a move create another out-of-range slot.
export function capacityError(before: State, after: State) {
  const active = after.items.filter(held)
  if (active.length > CAPACITY && active.length > before.items.filter(held).length)
    return '物品栏已满，最多 120 格'
  const positions = new Set<number>()
  for (const i of active) {
    if (positions.has(i.pos)) return '物品格已被占用'
    if (
      i.pos >= CAPACITY &&
      !before.items.some((old) => held(old) && old.id === i.id && old.pos === i.pos)
    )
      return '物品栏最多 10 行'
    positions.add(i.pos)
  }
  return ''
}
export function free(items: Item[]) {
  const used = new Set(items.filter(held).map((i) => i.pos))
  let pos = 0
  while (used.has(pos)) pos++
  return pos
}
export const newItem = (pos: number, day = today()): Item => ({
  id: id(),
  pos,
  name: '',
  nick: '',
  brand: '',
  model: '',
  category: '电子产品',
  tags: '',
  location: '',
  icon: 'laptop',
  tint: '#5a95cc',
  photos: [],
  qty: 1,
  price: 0,
  value: 0,
  repair: 0,
  proceeds: 0,
  uses: 0,
  acquired: day,
  method: '购买',
  expiry: '',
  status: '在用',
  ended: '',
  note: '',
  favorite: false,
})
export function starterSeeds(day: string): Item {
  return {
    ...newItem(0, day),
    name: '防风草种子',
    icon: 'seeds',
    category: '消耗品',
    qty: 15,
    method: '赠送',
  }
}
export function apply(state: State, change: Change): State {
  const { items: patch, remove, daily, ...rest } = change
  let items = state.items
  if (patch || remove) {
    const byId = new Map(items.map((i) => [i.id, i]))
    patch?.forEach((i) => byId.set(i.id, i))
    if (remove) byId.delete(remove)
    items = [...byId.values()]
  }
  const next = { ...state, ...rest, items, gear: available(change.gear ?? state.gear, items) }
  if (daily) next.days = [daily, ...state.days.filter((d) => d.day !== daily.day)]
  return next
}
export function replay(events: Revision[], until: number) {
  let state = initial()
  for (const e of events) {
    if (e.seq > until) break
    state = apply(state, e.change)
  }
  return state
}
export function costs(i: Item, s: State, day: string, wearCount?: number) {
  const days = span(i.acquired, i.ended || day)
  const wears = wearCount ?? s.days.filter((d) => Object.values(d.gear).includes(i.id)).length
  const uses = i.uses + wears
  const net = i.price + i.repair - i.proceeds
  return {
    days,
    uses,
    wears,
    net,
    consumed: net - (held(i) ? i.value : 0),
    daily: net / days,
    perUse: uses ? net / uses : null,
  }
}
export function totals(s: State, day: string) {
  const live = s.items.filter(held)
  const sum = (items: Item[], fn: (i: Item) => number) => items.reduce((a, i) => a + fn(i), 0)
  const purchase = sum(live, (i) => i.price),
    value = sum(live, (i) => i.value)
  const groups = new Map<string, number>()
  for (const i of live) groups.set(i.category, (groups.get(i.category) ?? 0) + i.value)
  const wears = new Map<string, number>()
  for (const d of s.days)
    for (const key of Object.values(d.gear)) wears.set(key, (wears.get(key) ?? 0) + 1)
  const ranked = live.map((item) => ({ item, ...costs(item, s, day, wears.get(item.id) ?? 0) }))
  return {
    count: sum(live, (i) => i.qty),
    purchase,
    value,
    all: sum(s.items, (i) => i.price),
    sales: sum(s.items, (i) => i.proceeds),
    net: sum(s.items, (i) => i.price + i.repair - i.proceeds),
    depreciation: purchase - value,
    daily: ranked.reduce((a, i) => a + i.daily, 0),
    groups: [...groups].sort((a, b) => b[1] - a[1]),
    most: ranked.filter((r) => r.uses > 0).sort((a, b) => b.uses - a.uses),
    best: ranked
      .filter((r) => r.perUse !== null && r.item.price > 0)
      .sort((a, b) => a.perUse! - b.perUse!),
    idle: ranked
      .filter((r) => r.days >= 30 && (r.item.status === '闲置' || !r.uses))
      .sort((a, b) => b.days - a.days),
  }
}

export function seasonDate(day: string, birth?: string) {
  const [year, month, date] = day.split('-').map(Number)
  const season = ['冬', '春', '夏', '秋'][Math.floor((month % 12) / 3)]
  return (
    '第' +
    Math.max(0, year - Number(birth?.slice(0, 4) || 2000)) +
    '年' +
    season +
    '季' +
    date +
    '日'
  )
}
export function mastery(s: State) {
  const points = s.skills.reduce((n, i) => n + i.level, 0)
  return { level: Math.floor(points / 10), progress: points % 10, points }
}
export function socialChecks(p: import('./model').Person, day: string) {
  const sunday = shift(day, -new Date(day + 'T00:00:00Z').getUTCDay())
  const gift = (index: number) =>
    !!p.gifts?.[index] && p.gifts[index] >= sunday && p.gifts[index] <= day
  return [gift(0), gift(1), p.talked === day]
}
export function assets(s: State, day: string) {
  return s.assetOverride ?? s.funds + totals(s, day).value
}
