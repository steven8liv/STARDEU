import { DateField } from './DateField'
import { useState, useEffect } from 'react'
import { type Revision, type Media } from '../domain/model'
import { availableDemos, type demoStores } from '../data/db'
import {
  edition,
  switchEdition,
  db,
  mode,
  commit,
  switchMode,
  notify,
  rewind,
  useSession,
} from '../data/store'
import { parseBackup, serialize, restore, type Backup } from '../data/backup'
import { today } from '../domain/rules'
import { Icon } from '../art/Canvas'
import { Modal, Section, Upload, Photos, useUI } from './common'

export function Timeline() {
  const { day, seq, open, go, past } = useUI()
  const [target, set] = useState(day),
    [events, load] = useState<Revision[]>([]),
    [limit, show] = useState(30),
    [marks, filter] = useState(false)
  useEffect(() => {
    let active = true
    db.history(seq, marks, limit + 1).then((rows) => {
      if (active) load(rows)
    })
    return () => {
      active = false
    }
  }, [seq, limit, marks])
  async function visit(seq: number, d: string) {
    if (await rewind(seq, d)) go('物品栏')
  }
  return (
    <div className="stack">
      <div className="row">
        <Section icon="calendar">人生存档</Section>
        {!past && (
          <button className="btn green" onClick={() => open({ type: 'archive' })}>
            保存重要时刻
          </button>
        )}
      </div>
      <form
        className="actions"
        onSubmit={async (e) => {
          e.preventDefault()
          await visit(Math.min(seq, await db.onDate(target)), target)
        }}
      >
        <DateField
          className="target"
          aria-label="回看日期"
          required
          value={target}
          max={day}
          onChange={(iso) => set(iso)}
        />
        <button className="btn">回看这一天</button>
        <button
          type="button"
          className={'btn' + (marks ? ' active' : '')}
          aria-pressed={marks}
          onClick={() => filter(!marks)}
        >
          <Icon name="star" size={21} />
          {marks ? '显示全部' : '只看重要时刻'}
        </button>
      </form>
      <p>按日期回看当天最后一个版本，按记录回看那一刻。补录物品不会改写旧版本。</p>
      {!events.length && <p>还没有{marks ? '重要时刻' : '人生记录'}。</p>}
      {events.slice(0, limit).map((e) => (
        <div key={e.id} className="record line">
          <div>
            <small>
              {e.mark?.day ?? e.day} {e.mark ? '' : e.time}
            </small>
            <div>
              {e.mark && <Icon name="star" />} {e.mark?.name ?? e.label}
            </div>
            {e.mark && (
              <>
                <p>{e.mark.note}</p>
                <Photos ids={e.mark.photos} />
              </>
            )}
          </div>
          <button className="btn" onClick={() => visit(e.mark?.seq ?? e.seq, e.mark?.day ?? e.day)}>
            读取
          </button>
        </div>
      ))}
      {events.length > limit && (
        <button className="btn" onClick={() => show(limit + 30)}>
          更早的记录
        </button>
      )}
    </div>
  )
}
export function MarkForm() {
  const { day, open } = useUI()
  const [when, set] = useState(day),
    [name, title] = useState(''),
    [note, write] = useState(''),
    [pics, put] = useState<Media[]>([])
  return (
    <Modal title="保存重要时刻">
      <form
        className="stack"
        onSubmit={async (e) => {
          e.preventDefault()
          const seq = await db.onDate(when)
          if (!seq) return notify('这一天还没有记录，请先创建角色或录入物品。')
          if (
            name.trim() &&
            (await commit('重要时刻 · ' + name, {}, pics, {
              day: when,
              name,
              note,
              seq,
              photos: pics.map((m) => m.id),
            }))
          )
            open(null)
        }}
      >
        <label>
          存档名称
          <input value={name} required maxLength={70} onChange={(e) => title(e.target.value)} />
        </label>
        <label>
          存档日期
          <DateField required value={when} max={day} onChange={(iso) => set(iso)} />
        </label>
        <label>
          文字说明
          <textarea value={note} maxLength={5000} onChange={(e) => write(e.target.value)} />
        </label>
        <Upload onFile={(ms) => put((old) => [...old, ...ms])} />
        <Photos
          ids={pics.map((m) => m.id)}
          draft={pics}
          remove={(uid) => put(pics.filter((m) => m.id !== uid))}
        />
        <button className="btn green" disabled={!name.trim()}>
          保存存档
        </button>
      </form>
    </Modal>
  )
}
export function Switcher() {
  const [stores, found] = useState<(keyof typeof demoStores)[]>([])
  useEffect(() => {
    if (mode === 'demo')
      availableDemos()
        .then(found)
        .catch(() => found([]))
  }, [])
  const { open } = useUI()
  return (
    <Modal title="切换存档">
      <div className="stack">
        <Section icon="save">{mode === 'demo' ? '演示存档' : '个人存档'}</Section>
        <p>
          {mode === 'demo'
            ? '这是独立的虚构旅行者存档。新建个人角色会获赠 15 颗防风草种子。'
            : '你的个人记录保存在此浏览器。切换后可以随时回来。'}
        </p>
        <button className="btn green" onClick={switchMode}>
          {mode === 'demo' ? '进入个人存档' : '进入演示存档'}
        </button>
        {stores
          .filter((key) => key !== edition)
          .map((key) => (
            <button key={key} className="btn" onClick={() => switchEdition(key)}>
              {key === 'seed'
                ? '新版演示档'
                : key === 'journal'
                  ? '2.0 演示档'
                  : key === 'farm'
                    ? '1.1 演示档'
                    : '1.0 演示档'}
            </button>
          ))}
        <button className="btn" onClick={() => open({ type: 'settings' })}>
          备份与恢复
        </button>
      </div>
    </Modal>
  )
}
export function Settings() {
  const { past } = useUI()
  const [backup, preview] = useState<Backup>(),
    [busy, setBusy] = useState(false),
    [msg, message] = useState('')
  const [token] = useState(() => useSession.getState().head!.token)
  const [usage, setUsage] = useState(''),
    [offline, ready] = useState(false)
  useEffect(() => {
    navigator.serviceWorker?.ready.then(() => ready(true)).catch(() => {})
  }, [])
  useEffect(() => {
    navigator.storage
      ?.estimate?.()
      .then(({ usage }) => {
        if (usage) setUsage('约 ' + (usage / 1024 / 1024).toFixed(1) + ' MB')
      })
      .catch(() => {})
  }, [])
  async function save() {
    if (!crypto.subtle) return message('完整备份需要安全连接，请使用 localhost 或 HTTPS。')
    setBusy(true)
    message('')
    try {
      const text = await serialize(db)
      const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
      const a = document.createElement('a')
      a.href = url
      a.download =
        'STARDEU-' + (mode === 'demo' ? 'demo-' + edition : mode) + '-' + today() + '.stardeu.json'
      document.body.append(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 60000)
      message('备份文件已生成，请确认已保存至安全位置。')
    } catch {
      message('导出失败，请检查设备可用内存。')
    } finally {
      setBusy(false)
    }
  }
  async function inspect(file: File) {
    if (!crypto.subtle) return message('校验备份需要安全连接，请使用 localhost 或 HTTPS。')
    preview(undefined)
    setBusy(true)
    message('正在检查备份…')
    try {
      const body = await parseBackup(await file.text(), mode)
      for (const m of body.media) {
        const img = new Image()
        img.src = m.data
        await img.decode()
      }
      preview(body)
      message('')
    } catch (e) {
      message(
        e instanceof Error && e.name === 'Error'
          ? e.message
          : '备份无效或图片损坏。当前存档未变动。',
      )
    } finally {
      setBusy(false)
    }
  }
  async function confirmRestore() {
    if (!backup) return
    setBusy(true)
    try {
      await restore(db, token, backup)
      location.reload()
    } catch {
      message('恢复失败，原存档未变动。请检查空间或刷新页面。')
      setBusy(false)
    }
  }
  return (
    <Modal title="设置与数据">
      <div className="stack">
        <Section icon="save">{mode === 'demo' ? '演示' : '个人'}存档</Section>
        <p>
          数据只存在本机浏览器，清除网站数据可能使记录丢失。请定期导出含历史、图片的完整备份。备份没有加密，请妥善保管。
        </p>
        <div className="actions">
          <button className="btn green" disabled={busy} onClick={save}>
            导出备份
          </button>
          {!past && (
            <label className="btn file">
              导入备份
              <input
                aria-label="导入备份"
                type="file"
                accept=".json,application/json"
                disabled={busy}
                onChange={(e) => {
                  const f = e.target.files?.[0]
                  if (f) void inspect(f)
                  e.target.value = ''
                }}
              />
            </label>
          )}
        </div>
        {msg && <p role="status">{msg}</p>}
        {backup && (
          <div className="stack">
            <p>
              此备份含 {backup.events.length} 个版本和 {backup.media.length}{' '}
              张图片。确认恢复将替换当前存档，另一个存档不受影响。
            </p>
            <div className="actions">
              <button className="btn red" disabled={busy} onClick={confirmRestore}>
                确认恢复
              </button>
              <button className="btn" disabled={busy} onClick={() => preview(undefined)}>
                取消
              </button>
            </div>
          </div>
        )}
        <h3>操作手册</h3>
        <p>
          电脑双击文字或金额直接编辑，手机轻触即可。按回车或点别处保存，Esc 取消。点击空格录入，按 /
          搜索。手机长按物品预览或拖动。在物品格内上下滑动查看十行，左右滑动查看其余列，在格子外左右滑动切换标签。
        </p>
        <p>
          用 Safari
          的分享菜单添加到主屏幕。首次联网加载并完成缓存后即可离线使用。不同浏览器与主屏幕应用可能使用独立存储，请用备份迁移。
        </p>
        <small>
          STARDEU v2.3.0 {usage && ' · 本站占用 ' + usage} ·{' '}
          {offline ? '已可离线使用' : '离线缓存未就绪'}
        </small>
      </div>
    </Modal>
  )
}
