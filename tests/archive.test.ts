import 'fake-indexeddb/auto'
import Dexie from 'dexie'
import { describe, it, expect, afterEach } from 'vitest'
import { Archive } from '../src/data/db'
import { serialize, parseBackup, restore } from '../src/data/backup'
import { id, type Revision } from '../src/domain/model'
import { newItem } from '../src/domain/rules'
import { demo } from '../src/data/demo'
const day = '2026-12-14'
const item = { ...newItem(0, day), name: '旅行手册', price: 1100 }
const first: Revision = {
  id: id(),
  seq: 1,
  day,
  time: '11:31',
  label: '物品',
  change: { items: [item] },
}
const db = new Archive('personal')
afterEach(async () => {
  await db.delete({ disableAutoOpen: false })
})
describe('存档与事务', () => {
  it('同一天两个版本保留原价并拒绝过期窗口写入', async () => {
    const h = await db.load()
    const after = await db.append(h, first, [])
    const second = { ...first, id: id(), seq: 2, change: { items: [{ ...item, price: 1200 }] } }
    await expect(db.append(h, second, [])).rejects.toThrow('版本不连续')
    await expect(db.append(h, { ...second, seq: 1 }, [])).rejects.toThrow('其他窗口')
    await db.append(after, second, [])
    expect((await db.at(1)).items[0].price).toBe(1100)
    expect((await db.load()).state.items[0].price).toBe(1200)
  })
  it('禁止混用档案与损坏的备份', async () => {
    const h = await db.load()
    await db.append(h, first, [])
    const json = await serialize(db)
    await expect(parseBackup(json, 'demo')).rejects.toThrow('类型')
    await expect(parseBackup(json.replace('1100', '2200'), 'personal')).rejects.toThrow('校验')
    expect((await db.load()).seq).toBe(1)
  })
  it('演示存档完整往返不改变历史，独立于个人存档', async () => {
    const demoDB = new Archive('demo')
    const head = await demoDB.load()
    const body = await parseBackup(await serialize(demoDB), 'demo')
    const res = await restore(demoDB, head.token, body)
    expect(res.state).toEqual(head.state)
    expect((await demoDB.at(1)).profile?.job).toBe('插画师')
    expect((await db.load()).state.items).toHaveLength(0)
    await demoDB.delete()
  })
  it('写入冲突回滚已清空的表', async () => {
    const head = await db.append(await db.load(), first, [])
    const body = await parseBackup(await serialize(db), 'personal')
    body.events.push(first)
    await expect(restore(db, head.token, body)).rejects.toThrow()
    expect(await db.events.count()).toBe(1)
    expect(await db.load()).toEqual(head)
  })
  it('演示版本按序生成', () => expect(demo(day).map((e) => e.seq)).toEqual([1]))
})
it('定期检查点保持前后版本，恢复时从日志重建', async () => {
  let head = await db.load()
  for (let seq = 1; seq <= 129; seq++)
    head = await db.append(head, { ...first, id: id(), seq, change: { funds: seq } }, [])
  expect(await db.checkpoints.count()).toBe(1)
  expect((await db.at(127)).funds).toBe(127)
  expect((await db.at(128)).funds).toBe(128)
  expect((await db.at(129)).funds).toBe(129)
  const body = await parseBackup(await serialize(db), 'personal')
  await db.checkpoints.clear()
  await restore(db, head.token, body)
  expect(await db.checkpoints.count()).toBe(1)
  expect((await db.at(129)).funds).toBe(129)
})

it('能从旧的 v1 事件表升级并重建当前投影', async () => {
  const old = new Dexie('stardeu-personal')
  old.version(1).stores({ events: 'seq,day', media: 'id' })
  await old.table('events').add(first)
  old.close()
  const upgraded = await db.load()
  expect(upgraded.seq).toBe(1)
  expect(upgraded.state.items[0]).toEqual(item)
})

it('新版演示档和旧演示档各自保留金额与版本', async () => {
  const old = new Archive('demo', 'farm')
  const fresh = new Archive('demo')
  try {
    const previous = await old.load()
    await old.append(
      previous,
      { ...first, id: id(), seq: previous.seq + 1, change: { funds: 202600 } },
      [],
    )
    const active = await fresh.load()
    expect(active.state.funds).not.toEqual(202600)
    expect(active.state.items.filter((i) => !i.ended)).toHaveLength(1)
    expect((await old.load()).state.funds).toBe(202600)
    expect((await db.load()).state.items).toHaveLength(0)
  } finally {
    await old.delete()
    await fresh.delete()
  }
})

it('升级 v3 的投影和检查点时，保留超出十行的格位及历史', async () => {
  const old = new Dexie('stardeu-personal')
  old.version(3).stores({ events: 'seq,day', media: 'id', head: 'key', checkpoints: 'seq' })
  const outside = { ...item, pos: 180 }
  const state = { items: [outside], funds: 999, unit: '¥', days: [], looks: [], gear: {} }
  await old.table('events').put({ ...first, change: { items: [outside], funds: 999 } })
  await old.table('head').put({ key: 'live', seq: 1, state, token: first.id })
  await old.table('checkpoints').put({ seq: 1, state })
  old.close()
  const h = await db.load()
  expect(h.state).toMatchObject({ ...state, skills: [], people: [], achievements: [] })
  expect(await db.at(1)).toEqual(h.state)
  await db.append(h, { ...first, id: id(), seq: 2 }, [])
  expect((await db.at(1)).items[0].pos).toBe(180)
  expect((await db.load()).state.items[0].pos).toBe(0)
})
it('限制新格位、重复格位和 121 件物品，离手可释放格位', async () => {
  const rows = Array.from({ length: 120 }, (_, pos) => ({ ...item, pos, id: id() }))
  const h = await db.append(await db.load(), { ...first, change: { items: rows } }, [])
  const change = (seq: number, items: (typeof item)[]) => ({
    ...first,
    id: id(),
    seq,
    change: { items },
  })
  await expect(db.append(h, change(2, [{ ...item, pos: 120 }]), [])).rejects.toThrow('已满')
  await expect(db.append(h, change(2, [{ ...rows[0], pos: 3 }]), [])).rejects.toThrow('占用')
  await expect(db.append(h, change(2, [{ ...rows[0], pos: 120 }]), [])).rejects.toThrow('10 行')
  const retired = await db.append(h, change(2, [{ ...rows[0], ended: day, status: '已退役' }]), [])
  const next = await db.append(retired, change(3, [item]), [])
  expect(next.state.items).toHaveLength(121)
  expect((await db.at(1)).items[0].status).toBe('在用')
})
it('回放三类新记录，拒绝越界等级、星星编号和第 31 个成就，恢复完整历史', async () => {
  const seed = demo(day)[0]
  const start = await db.append(await db.load(), seed, [])
  const { skills, people, achievements } = start.state
  expect([skills.length, people.length, achievements.length]).toEqual([1, 1, 1])
  const second = { ...first, seq: 2, id: id() }
  const entries = Array.from({ length: 30 }, (_, pos) => ({ ...achievements[0], pos, id: id() }))
  for (const change of [
    { skills: [{ ...skills[0], level: 11 }] },
    { people: [{ ...people[0], affinity: -1 }] },
    { achievements: [{ ...achievements[0], star: 13 }] },
    { achievements: [...entries, achievements[0]] },
  ]) {
    await expect(db.append(start, { ...second, change }, [])).rejects.toThrow()
  }
  const next = await db.append(
    start,
    {
      ...second,
      change: { people: [], skills: [{ ...skills[0], level: 10 }], achievements: entries },
    },
    [],
  )
  await restore(db, next.token, await parseBackup(await serialize(db), 'personal'))
  expect(await db.at(1)).toEqual(start.state)
  expect((await db.load()).state).toEqual(next.state)
})
it.each([1, 2, 3, 4])('可恢复没有新字段的格式 %i 备份', async (version) => {
  const body = { format: 'STARDEU', version, mode: 'personal', events: [first], media: [] }
  const sha256 = Buffer.from(
    await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(body))),
  ).toString('hex')
  const data = await parseBackup(JSON.stringify({ body, sha256 }), 'personal')
  const head = await restore(db, (await db.load()).token, data)
  expect(head.state.items).toEqual([item])
  expect(head.state.people).toEqual([])
})
it('2.0 的 v4 投影升级后可编辑、备份和恢复新增记录与开关', async () => {
  const old = new Dexie('stardeu-personal')
  old.version(4).stores({ events: 'seq,day', media: 'id', head: 'key', checkpoints: 'seq' })
  const state = {
    items: [item],
    gear: {},
    funds: 100,
    unit: '¥',
    days: [],
    looks: [],
    people: [],
    skills: [],
    achievements: [],
  }
  await old.table('events').put({ ...first, change: { items: [item], funds: 100 } })
  await old.table('head').put({ key: 'live', seq: 1, state, token: first.id })
  old.close()
  const h = await db.load()
  expect(h.state).toMatchObject({
    ...state,
    records: [],
    showAnimals: true,
    showVehicles: true,
    homeLevel: 1,
    assetOverride: null,
  })
  const next = await db.append(
    h,
    {
      ...first,
      id: id(),
      seq: 2,
      change: {
        records: [
          {
            id: id(),
            group: '特殊物品与能力',
            symbol: 'license',
            name: '驾照',
            date: day,
            expiry: '',
            note: '',
            kind: '',
          },
        ],
        showVehicles: false,
        assetOverride: 100,
        homeLevel: 3,
      },
    },
    [],
  )
  const data = await parseBackup(await serialize(db), 'personal')
  expect(data.version).toBe(5)
  expect((await restore(db, next.token, data)).state).toEqual(next.state)
  expect((await db.at(1)).records).toHaveLength(0)
})

it('兼容 2.0 格式的演示备份，保留原人物与技能', async () => {
  const sample = demo(day)[0]
  const body = {
    format: 'STARDEU',
    version: 2,
    mode: 'demo',
    events: [{ ...sample, change: { ...sample.change, items: [item] } }],
    media: [],
  }
  const sha256 = Buffer.from(
    await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(body))),
  ).toString('hex')
  const data = await parseBackup(JSON.stringify({ body, sha256 }), 'demo')
  const archive = new Archive('demo', 'journal')
  try {
    const head = await restore(archive, (await archive.load()).token, data)
    expect(head.state.profile).toEqual(sample.change.profile)
    expect(head.state.skills).toEqual(sample.change.skills)
    expect(head.state.showAnimals).toBe(true)
  } finally {
    await archive.delete()
  }
})

it('v5 存档升级，城市自定义地图和照片完整恢复，删除不影响回看', async () => {
  const old = new Dexie('stardeu-personal')
  old.version(5).stores({ events: 'seq,day', media: 'id', head: 'key', checkpoints: 'seq' })
  await old.table('events').add(first)
  await old.table('head').add({ key: 'live', seq: 1, token: id(), state: { items: [item] } })
  old.close()
  const before = await db.load()
  expect(before.state.cities).toEqual([])
  const city = {
    id: 'qingdao',
    name: '青岛',
    note: '栈桥',
    region: '山东',
    map: id(),
    photos: [id()],
    visits: [{ start: day, end: '', purpose: '旅行' }],
  }
  const files = [city.map, ...city.photos].map((id) => ({ id, data: 'data:image/png;base64,AA==' }))
  const saved = await db.append(
    before,
    { ...first, id: id(), seq: 2, change: { cities: [city] } },
    files,
  )
  const cleared = await db.append(saved, { ...first, id: id(), seq: 3, change: { cities: [] } }, [])
  const body = await parseBackup(await serialize(db), 'personal')
  await restore(db, cleared.token, body)
  expect((await db.load()).state.cities).toEqual([])
  expect((await db.at(2)).cities).toEqual([city])
  expect(await db.media.count()).toBe(2)
  for (const f of files) {
    await db.media.delete(f.id)
    await expect(parseBackup(await serialize(db), 'personal')).rejects.toThrow('缺少图片')
    await db.media.add(f)
  }
})
it('帽子、鞋色和两枚戒指的独立装备格随备份恢复', async () => {
  const items = (['头部', '鞋履', '左戒指', '右戒指'] as const).map((slot, pos) => ({
    ...item,
    pos,
    id: id(),
    wear: { slot, style: pos === 0 ? '棒球帽' : pos === 1 ? '短靴' : '戒指', color: '#995533' },
    ...(pos === 0
      ? { variant: { kind: 'hat' as const, no: 122 } }
      : pos === 1
        ? { variant: { kind: 'boots' as const, no: 18 } }
        : {}),
  }))
  const gear = Object.fromEntries(items.map((i) => [i.wear.slot, i.id]))
  const h = await db.append(await db.load(), { ...first, change: { items, gear } }, [])
  const body = await parseBackup(await serialize(db), 'personal')
  const restored = await restore(db, h.token, body)
  expect(restored.state.gear).toEqual(gear)
  expect(restored.state.items).toEqual(items)
})
