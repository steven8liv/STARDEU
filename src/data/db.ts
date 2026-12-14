import Dexie, { type Table } from 'dexie'
import {
  eventSchema,
  initial,
  id,
  type Mode,
  type State,
  type Media,
  type Revision,
} from '../domain/model'
import { apply, replay, capacityError } from '../domain/rules'
import { demo } from './demo'

export const demoStores = {
  classic: 'stardeu-demo',
  farm: 'stardeu-demo-farm',
  journal: 'stardeu-demo-journal',
  seed: 'stardeu-demo-seed',
} as const
export const availableDemos = async () =>
  (
    await Promise.all(
      (Object.keys(demoStores) as (keyof typeof demoStores)[]).map(async (key) =>
        key === 'seed' || (await Dexie.exists(demoStores[key])) ? key : null,
      ),
    )
  ).filter((k) => k !== null)
export const interval = 128
export type Checkpoint = { seq: number; state: State }
export type Head = { key: 'live'; seq: number; token: string; state: State }
export class Archive extends Dexie {
  head!: Table<Head, string>
  checkpoints!: Table<Checkpoint, number>
  events!: Table<Revision, number>
  media!: Table<Media, string>
  constructor(
    readonly mode: Mode,
    edition: keyof typeof demoStores = 'seed',
  ) {
    super(mode === 'personal' ? 'stardeu-personal' : demoStores[edition])
    this.version(1).stores({ events: 'seq,day', media: 'id' })
    this.version(2)
      .stores({ head: 'key' })
      .upgrade(async (tx) => {
        const rows: Revision[] = await tx.table('events').toArray()
        if (rows.length) await tx.table('head').put(materialize(rows))
      })
    this.version(3).stores({ checkpoints: 'seq' })
    // These upgrades extend the derived state only. Never rewrite past events.
    for (const version of [4, 5, 6]) {
      this.version(version)
        .stores({ head: 'key', checkpoints: 'seq' })
        .upgrade(async (tx) => {
          for (const table of ['head', 'checkpoints']) {
            await tx
              .table(table)
              .toCollection()
              .modify((record) => {
                record.state = { ...initial(), ...record.state }
              })
          }
        })
    }
  }
  async load() {
    return this.transaction('rw', this.head, this.events, async () => {
      const found = await this.head.get('live')
      if (found) return found
      const rows = this.mode === 'demo' ? demo().map((e) => eventSchema.parse(e)) : []
      const head = materialize(rows)
      await this.events.bulkAdd(rows)
      await this.head.add(head)
      return head
    })
  }
  async assertCurrent(token: string) {
    if ((await this.head.get('live'))?.token !== token)
      throw new Error('存档已在其他窗口更新，请刷新后再操作。')
  }
  async append(head: Head, row: Revision, media: Media[]) {
    const e = eventSchema.parse(row)
    if (e.seq !== head.seq + 1) throw new Error('版本不连续')
    const updated: Head = {
      key: 'live',
      seq: e.seq,
      token: e.id,
      state: apply(head.state, e.change),
    }
    const reason = capacityError(head.state, updated.state)
    if (reason) throw new Error(reason)
    return this.transaction(
      'rw',
      this.head,
      this.events,
      this.media,
      this.checkpoints,
      async () => {
        await this.assertCurrent(head.token)
        await this.media.bulkAdd(media)
        await this.events.add(e)
        if (e.seq % interval === 0) await this.checkpoints.add({ seq: e.seq, state: updated.state })
        await this.head.put(updated)
        return updated
      },
    )
  }
  image(key: string) {
    return this.media.get(key)
  }
  async onDate(day: string) {
    return (await this.events.where('day').belowOrEqual(day).reverse().first())?.seq ?? 0
  }
  history(seq: number, marks: boolean, count: number) {
    return this.events
      .where('seq')
      .belowOrEqual(seq)
      .reverse()
      .filter((row) => !marks || !!row.mark)
      .limit(count)
      .toArray()
  }
  async at(seq: number) {
    return this.transaction('r', this.events, this.checkpoints, async () => {
      const nearest = await this.checkpoints.where('seq').belowOrEqual(seq).last()
      if (nearest?.seq === seq) return nearest.state
      const rows = await this.events
        .where('seq')
        .between(nearest?.seq ?? 0, seq, false, true)
        .toArray()
      return rows.reduce((state, e) => apply(state, e.change), nearest?.state ?? initial())
    })
  }
}
export function materialize(rows: Revision[]): Head {
  return {
    key: 'live',
    seq: rows.length,
    token: id(),
    state: replay(rows, rows.length),
  }
}
