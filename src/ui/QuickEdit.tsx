import { parseDay, shortDay, dateError, birthLimit } from '../domain/dates'
import { useRef, useState, type ReactNode } from 'react'
import { baseProfile, type Item } from '../domain/model'
import { commit, notify } from '../data/store'
import { useUI } from './common'

type InlineProps = {
  label: string
  initial: string
  kind?: 'amount' | 'date' | 'count' | 'text'
  required?: boolean
  length?: number
  latest?: string
  single?: boolean
  children?: ReactNode
  save: (value: string) => Promise<boolean>
}
export function Inline({
  latest,
  single,
  label,
  initial,
  kind = 'text',
  required = false,
  length = 100,
  children,
  save,
}: InlineProps) {
  const { past, day } = useUI()
  const [draft, edit] = useState<string | null>(null)
  // Blur may immediately follow Enter. One interaction should write just one revision.
  const closing = useRef(false)
  const formatted = kind === 'date' ? shortDay(initial) : initial
  const display = children ?? (formatted || '填写' + label)
  if (past) return <span className="fixedValue">{display}</span>
  const begin = () => {
    closing.current = false
    edit(formatted)
  }
  function cancel() {
    closing.current = true
    edit(null)
  }
  async function finish(el: HTMLInputElement) {
    if (closing.current) return
    const raw = el.value.trim()
    if (kind === 'date') {
      const message = dateError(raw, undefined, latest ?? birthLimit(day))
      if (message) {
        notify(message)
        if (document.activeElement !== el) cancel()
        return
      }
    }
    const value =
      kind === 'date' ? parseDay(raw)! : kind === 'amount' ? raw.replace(/[,，\s]/g, '') : raw
    if (value === initial) {
      cancel()
      return
    }
    const invalid =
      (kind === 'amount' &&
        !(label === '总资产' && !value) &&
        !/^\d{1,11}(\.\d{1,2})?$/.test(value)) ||
      (kind === 'count' && !/^[1-9]\d{0,5}$/.test(value)) ||
      (required && !value) ||
      !el.validity.valid
    if (invalid) {
      notify(kind === 'amount' ? '请输入非负金额，最多两位小数' : '请检查' + label)
      if (document.activeElement !== el) cancel()
      return
    }
    closing.current = true
    if (await save(value)) edit(null)
    else closing.current = false
  }
  if (draft === null)
    return (
      <button
        type="button"
        className="quick"
        aria-label={label}
        title={(single ? '编辑' : '双击编辑') + label}
        onDoubleClick={begin}
        onClick={(e) => {
          if (single || e.detail === 0 || matchMedia('(pointer: coarse)').matches) begin()
        }}
      >
        {display}
      </button>
    )
  return (
    <input
      className="quickInput"
      autoFocus
      type="text"
      placeholder={kind === 'date' ? '年/月/日' : undefined}
      aria-label={'编辑' + label}
      inputMode={kind === 'amount' ? 'decimal' : kind === 'count' ? 'numeric' : undefined}

      maxLength={length}
      value={draft}
      onChange={(e) => edit(e.target.value)}
      onFocus={(e) => {
        e.currentTarget.select()
      }}
      onBlur={(e) => void finish(e.currentTarget)}
      onKeyDown={(e) => {
        e.stopPropagation()
        if (e.nativeEvent.isComposing) return
        if (e.key === 'Escape') {
          e.preventDefault()
          cancel()
        }
        if (e.key === 'Enter') {
          e.preventDefault()
          void finish(e.currentTarget)
        }
      }}
    />
  )
}

const labels = {
  name: '姓名',
  nick: '昵称',
  org: '学校或单位',
  city: '所在城市',
  job: '职业',
  birth: '出生日期',
  funds: '目前持有现金',
  home: '所在地',
  favoriteThing: '最爱之物',

  unit: '货币单位',
  gender: '性别',
  goal: '当前人生目标',
  bio: '个人简介',
}
export function QuickEdit({
  field,
  children,
}: {
  field: keyof typeof labels
  children?: ReactNode
}) {
  const { s } = useUI()
  const profile = s.profile ?? baseProfile
  const initial =
    field === 'funds' ? String(s.funds / 100) : field === 'unit' ? s.unit : (profile[field] ?? '')
  return (
    <Inline
      label={labels[field]}
      initial={initial}
      kind={field === 'funds' ? 'amount' : field === 'birth' ? 'date' : 'text'}
      required={field === 'name' || field === 'unit'}
      length={field === 'unit' ? 8 : 100}
      save={(value) =>
        commit(
          '更新' + labels[field],
          field === 'funds'
            ? { funds: Math.round(Number(value) * 100) }
            : field === 'unit'
              ? { unit: value }
              : { profile: { ...profile, [field]: value } },
        )
      }
    >
      {children}
    </Inline>
  )
}

const itemLabels = {
  price: '购入金额',
  value: '当前估值',
  qty: '数量',
  repair: '维护支出',
  name: '物品名称',
  location: '存放位置',
}
export function ItemEdit({ item, field }: { item: Item; field: keyof typeof itemLabels }) {
  const { money } = useUI()
  const label = itemLabels[field]
  const raw = item[field]
  const kind = typeof raw === 'string' ? 'text' : field === 'qty' ? 'count' : 'amount'
  const initial = kind === 'amount' ? String(Number(raw) / 100) : String(raw)
  return (
    <Inline
      initial={initial}
      label={label}
      kind={kind}
      required={field !== 'location'}
      save={(value) =>
        commit('更新' + label + ' · ' + item.name, {
          items: [
            {
              ...item,
              [field]:
                kind === 'text'
                  ? value
                  : kind === 'count'
                    ? Number(value)
                    : Math.round(Number(value) * 100),
            },
          ],
        })
      }
    >
      {kind === 'amount' ? money(Number(raw)) : field === 'qty' ? '× ' + raw : raw || '—'}
    </Inline>
  )
}

export function TotalAssets({ value, compact = false }: { value: number; compact?: boolean }) {
  const { s, money } = useUI()
  return (
    <Inline
      label="总资产"
      kind="amount"
      initial={String(value / 100)}
      save={(text) =>
        commit(text ? '手动设置总资产' : '恢复自动计算总资产', {
          assetOverride: text ? Math.round(Number(text) * 100) : null,
        })
      }
    >
      {!compact && '总资产：'}
      {money(value)}
      {s.assetOverride !== null && <small>（手动）</small>}
    </Inline>
  )
}
