import { create } from 'zustand'
import { id, type Media, type Change, type Revision, type State, type Mode } from '../domain/model'
import { today } from '../domain/rules'
import { Archive, type Head } from './db'

// The first visit starts in character creation. Older demo stores stay independent.
export const mode: Mode = localStorage.getItem('stardeu-mode-v2') === 'demo' ? 'demo' : 'personal'
const chosen = localStorage.getItem('stardeu-demo-v21')
export const edition =
  chosen === 'classic' || chosen === 'farm' || chosen === 'journal' ? chosen : 'seed'
export const db = new Archive(mode, edition)
export const skipEntry = () => localStorage.getItem('stardeu-skip') === 'yes'
export const rememberEntry = (skip: boolean) =>
  localStorage.setItem('stardeu-skip', skip ? 'yes' : 'no')
export function switchEdition(next: typeof edition) {
  localStorage.setItem('stardeu-demo-v21', next)
  localStorage.setItem('stardeu-mode-v2', 'demo')
  location.reload()
}
export const switchMode = () => {
  if (mode === 'personal') return switchEdition('seed')
  localStorage.setItem('stardeu-mode-v2', 'personal')
  location.reload()
}
type Session = {
  head?: Head
  view?: { day: string; state: State; seq: number }
  busy: boolean
  error: string
  day: string
  notice: string
}
export const useSession = create<Session>(() => ({
  day: today(),
  busy: false,
  notice: '',
  error: '',
}))
const update = useSession.setState
export function boot() {
  db.load()
    .then((head) => update({ head }))
    .catch(() =>
      update({ error: '无法打开本地存档。请允许浏览器使用 IndexedDB，检查可用空间后重试。' }),
    )
  const tick = () => {
    const day = today()
    if (day !== useSession.getState().day) update({ day })
  }
  window.setInterval(tick, 30000)
  document.addEventListener('visibilitychange', tick)
}
let timer: number
export function notify(notice: string) {
  update({ notice })
  clearTimeout(timer)
  timer = window.setTimeout(() => update({ notice: '' }), 3000)
}
export async function commit(
  label: string,
  change: Change,
  media: Media[] = [],
  mark?: Revision['mark'],
) {
  const { head, busy, view } = useSession.getState()
  if (!head || view || busy) return false
  update({ busy: true })
  try {
    const row: Revision = {
      label,
      change,
      day: today(),
      seq: head.seq + 1,
      id: id(),
      time: new Date().toTimeString().slice(0, 5),
      mark,
    }
    const next = await db.append(head, row, media)
    update({ head: next })
    notify(label)
    return true
  } catch (e) {
    notify(
      e instanceof Error && /其他窗口|物品栏|物品格/.test(e.message)
        ? e.message
        : '保存失败，请检查表单、金额或本机剩余空间。',
    )
    return false
  } finally {
    update({ busy: false })
  }
}
export async function rewind(seq: number, day: string) {
  if (!seq) {
    notify('这一天还没有记录')
    return false
  }
  try {
    update({ view: { state: await db.at(seq), day, seq } })
    return true
  } catch {
    notify('读取历史失败')
    return false
  }
}
export function present() {
  update({ view: undefined })
}
