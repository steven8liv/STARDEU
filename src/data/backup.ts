import { z } from 'zod'
import { eventSchema, initial, id, type Mode } from '../domain/model'
import { apply, held } from '../domain/rules'
import { Archive, type Head, interval, type Checkpoint } from './db'

const payloadSchema = z.object({
  format: z.literal('STARDEU'),
  version: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]),
  mode: z.enum(['personal', 'demo']),
  events: z.array(eventSchema),
  media: z.array(
    z.object({
      id: z.string().regex(/^[a-zA-Z0-9-]{1,80}$/),
      data: z.string().regex(/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/),
    }),
  ),
})
export type Backup = z.infer<typeof payloadSchema>
async function digest(body: unknown) {
  const bytes = new TextEncoder().encode(JSON.stringify(body))
  const hash = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, '0')).join('')
}
export async function serialize(db: Archive) {
  const body = await db.transaction('r', db.events, db.media, async () => ({
    format: 'STARDEU',
    version: 5,
    mode: db.mode,
    events: await db.events.toArray(),
    media: await db.media.toArray(),
  }))
  return JSON.stringify({ body, sha256: await digest(body) })
}
export async function parseBackup(json: string, mode: Mode): Promise<Backup> {
  const file = JSON.parse(json)
  if (file?.body?.format !== 'STARDEU' || ![1, 2, 3, 4, 5].includes(file.body.version))
    throw new Error('不是支持的 STARDEU 备份版本。')
  if (file.sha256 !== (await digest(file.body)))
    throw new Error('备份校验失败，请检查文件是否损坏。')
  const body = payloadSchema.parse(file.body)
  if (body.mode !== mode)
    throw new Error(
      '档案类型不同。请先切换至' + (body.mode === 'demo' ? '演示' : '个人') + '存档。',
    )
  const media = new Set(body.media.map((m) => m.id))
  const ids = new Set<string>()
  if (media.size !== body.media.length) throw new Error('图片编号重复。')
  let state = initial()
  for (const [index, e] of body.events.entries()) {
    if (
      e.seq !== index + 1 ||
      ids.has(e.id) ||
      (e.mark && e.mark.seq >= e.seq) ||
      (e.change.daily && e.change.daily.seq >= e.seq)
    )
      throw new Error('历史版本链不完整。')
    ids.add(e.id)
    const photos = [
      ...(e.mark?.photos ?? []),
      ...(e.change.cities?.flatMap((c) => (c.map ? [...c.photos, c.map] : c.photos)) ?? []),
      ...(e.change.items?.flatMap((i) => [...i.photos, ...(i.custom ? [i.custom] : [])]) ?? []),
    ]
    if (photos.some((key) => !media.has(key))) throw new Error('备份缺少图片。')
    state = apply(state, e.change)
    const live = state.items.filter(held)
    if (new Set(live.map((i) => i.pos)).size !== live.length) throw new Error('背包位置冲突。')
    if (e.change.gear && Object.keys(state.gear).length !== Object.keys(e.change.gear).length)
      throw new Error('装备引用错误。')
  }
  return body
}
export async function restore(db: Archive, token: string, body: Backup) {
  if (db.mode !== body.mode) throw new Error('档案类型不同。')
  // Restore via replay instead of trusting a second, possibly stale, materialized state.
  const checkpoints: Checkpoint[] = []
  const state = body.events.reduce((s, e) => {
    const next = apply(s, e.change)
    if (e.seq % interval === 0) checkpoints.push({ seq: e.seq, state: next })
    return next
  }, initial())
  const head: Head = { key: 'live', seq: body.events.length, state, token: id() }
  await db.transaction('rw', db.events, db.media, db.head, db.checkpoints, async () => {
    await db.assertCurrent(token)
    await db.events.clear()
    await db.media.clear()
    await db.events.bulkAdd(body.events)
    await db.media.bulkAdd(body.media)
    await db.checkpoints.clear()
    await db.checkpoints.bulkAdd(checkpoints)
    await db.head.put(head)
  })
  return head
}
