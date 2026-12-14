import { skins } from '../domain/appearance'
import { skinLabel } from '../art/layers'
import { panelStyle } from '../art/Atlas'
import { useState, useEffect, useRef, createContext, useContext, type ReactNode } from 'react'
import {
  type State,
  type Item,
  type Slot,
  type Media,
  type Gear,
  palette,
  id,
} from '../domain/model'
import { db, notify, useSession } from '../data/store'
import { CatalogIcon, Icon } from '../art/Canvas'
import { hasSprites } from '../art/layers'
import type { Glyph } from '../art/icons'
import { language } from './locale'
export const tabs = language.tabs
export type Tab = (typeof tabs)[number]
export type Popup =
  | { type: 'city'; entry: import('../domain/model').City }
  | { type: 'record'; entry: import('../domain/model').LifeRecord }
  | {
      type: 'journal'
      entry:
        | import('../domain/model').Person
        | import('../domain/model').Skill
        | import('../domain/model').Achievement
    }
  | { type: 'detail'; id: string }
  | { type: 'edit'; item: Item }
  | { type: 'slot'; slot: Slot }
  | { type: 'settings' | 'archive' | 'money' | 'character' | 'switch' | 'sort' | 'looks' }
type UI = {
  s: State
  day: string
  past: boolean
  seq: number
  moveItem: (i: Item) => void
  open: (o: Popup | null) => void
  go: (t: Tab) => void
  customize: () => void
  detail: (i: Item) => void
  money: (n: number, fixed?: boolean) => string
}
export const UIContext = createContext<UI>(null!)
export const useUI = () => useContext(UIContext)
export function moneyFor(unit: string) {
  return (n: number, fixed = false) =>
    unit +
    ' ' +
    (n / 100).toLocaleString(language.locale, {
      minimumFractionDigits: fixed ? 2 : 0,
      maximumFractionDigits: 2,
    })
}
export const worn = (s: State, gear: Gear = s.gear) =>
  s.items.filter((i) => Object.values(gear).includes(i.id))
export function ImageRef({ id, draft }: { id: string; draft?: Media[] }) {
  const [src, set] = useState('')
  const data = draft?.find((m) => m.id === id)?.data
  useEffect(() => {
    let active = true
    if (!data)
      db.image(id).then((m) => {
        if (active) set(m?.data ?? '')
      })
    return () => {
      active = false
    }
  }, [id, data])
  return data || src ? <img src={data || src} alt="本地图片" /> : null
}
export function Sprite({ i, size = 48, draft }: { i: Item; size?: number; draft?: Media[] }) {
  return i.custom ? (
    <span className="custom" style={{ width: size, height: size }}>
      <ImageRef key={i.custom} id={i.custom} draft={draft} />
    </span>
  ) : i.variant && hasSprites() ? (
    <CatalogIcon variant={i.variant} size={size} />
  ) : (
    <Icon name={i.icon} color={i.tint} size={size} />
  )
}
export function Swatches({
  value,
  onChange,
  colors = palette,
}: {
  value: string
  onChange: (v: string) => void
  colors?: string[]
}) {
  return (
    <div className="swatches">
      {colors.map((c) => (
        <button
          key={c}
          type="button"
          aria-label={c}
          aria-pressed={c === value}
          style={{ backgroundColor: colors === skins ? skinLabel(c) : c }}
          onClick={() => onChange(c)}
        />
      ))}
      <input
        type="color"
        aria-label="自定义颜色"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  )
}
export function Notice() {
  const notice = useSession((x) => x.notice)
  return notice ? (
    <div role="status" className="toast">
      {notice}
    </div>
  ) : null
}
export function Modal({
  title,
  children,
  wide = false,
  dismiss,
}: {
  title: string
  children: ReactNode
  wide?: boolean
  dismiss?: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const { open } = useUI()
  const close = dismiss ?? (() => open(null))
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      style={panelStyle}
      aria-label={title}
      className={'timber modal' + (wide ? ' wide' : '')}
      ref={ref}
      onCancel={(e) => {
        // A file input's cancel bubbles to dialog in Safari and Chromium.
        if (e.target !== e.currentTarget) return
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === ref.current) {
          const b = ref.current.getBoundingClientRect()
          if (
            e.clientX < b.left ||
            e.clientX > b.right ||
            e.clientY < b.top ||
            e.clientY > b.bottom
          )
            close()
        }
      }}
    >
      <section className="paper">
        <header className="row">
          <h2>{title}</h2>
          <button
            type="button"
            className="btn red square"
            aria-label="关闭"
            onClick={() => close()}
          >
            <Icon name="close" color="#fff0b4" />
          </button>
        </header>
        <div
          className="scroll"
          onSubmitCapture={(e) => {
            if (e.currentTarget.querySelector('.file input:disabled')) {
              e.preventDefault()
              e.stopPropagation()
              notify('请等待图片处理完成')
            }
          }}
        >
          {children}
        </div>
      </section>
      <Notice />
    </dialog>
  )
}
export function Fields({ rows }: { rows: (readonly [string, ReactNode])[] }) {
  return (
    <dl className="facts">
      {rows.map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v || v === 0 ? v : '—'}</dd>
        </div>
      ))}
    </dl>
  )
}
export function Section({ icon, children }: { icon: Glyph; children: ReactNode }) {
  return (
    <h2>
      <Icon name={icon} size={32} />
      {children}
    </h2>
  )
}
export function MoneyInput({
  label,
  amount,
  change,
  help,
}: {
  label: string
  amount: number
  change: (v: number) => void
  help?: string
}) {
  return (
    <label>
      {label}
      <input
        type="number"
        inputMode="decimal"
        min="0"
        max="99999999999.99"
        step=".01"
        placeholder={help ?? '0'}
        defaultValue={amount ? amount / 100 : ''}
        onChange={(e) => change(Math.round((Number(e.target.value) || 0) * 100))}
      />
    </label>
  )
}
export async function mediaFile(file: File, icon = false, map = false): Promise<Media> {
  if (
    !/^image\/(jpeg|png|webp|gif|avif|heic|heif|bmp)$/i.test(file.type) ||
    file.size > 30 * 1024 * 1024
  )
    throw new Error('请选用 30 MB 以内的本地图片')
  const src = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = src
    await img.decode()
    const canvas = document.createElement('canvas'),
      max = icon ? 96 : 1600
    const scale = Math.min(1, max / Math.max(img.width, img.height))
    canvas.width = Math.max(1, Math.round(img.width * scale))
    canvas.height = Math.max(1, Math.round(img.height * scale))
    const ctx = canvas.getContext('2d')!
    ctx.imageSmoothingEnabled = !icon
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    return { id: id(), data: canvas.toDataURL(icon || map ? 'image/png' : 'image/jpeg', 0.86) }
  } finally {
    URL.revokeObjectURL(src)
  }
}
export function Upload({
  icon = false,
  onFile,
  label,
  onBusy,
  map = false,
}: {
  map?: boolean
  onBusy?: (busy: boolean) => void
  icon?: boolean
  onFile: (m: Media[]) => void
  label?: string
}) {
  const [busy, set] = useState(false)
  return (
    <label className="btn file">
      {busy ? '处理中…' : (label ?? (icon ? '上传图标' : '添加照片'))}
      <input
        aria-label={label ?? (icon ? '上传图标' : '添加照片')}
        type="file"
        accept="image/*"
        disabled={busy}
        multiple={!icon && !map}
        onChange={async (e) => {
          const input = e.target
          set(true)
          onBusy?.(true)
          try {
            const files = [...(input.files ?? [])]
            const result: Media[] = []
            for (const f of files) result.push(await mediaFile(f, icon, map))
            if (result.length) onFile(result)
          } catch {
            notify('图片过大或无法解码，请尝试 PNG / JPEG')
          } finally {
            input.value = ''
            set(false)
            onBusy?.(false)
          }
        }}
      />
    </label>
  )
}
export function Photos({
  ids,
  draft,
  remove,
}: {
  ids: string[]
  draft?: Media[]
  remove?: (id: string) => void
}) {
  const [zoom, set] = useState('')
  return (
    <div className="photos">
      {ids.map((uid) => (
        <div className={uid === zoom ? 'zoom' : ''} key={uid}>
          <button type="button" onClick={() => set(zoom === uid ? '' : uid)}>
            <ImageRef id={uid} draft={draft} />
          </button>
          {remove && (
            <button type="button" onClick={() => remove(uid)}>
              移除
            </button>
          )}
        </div>
      ))}
    </div>
  )
}
