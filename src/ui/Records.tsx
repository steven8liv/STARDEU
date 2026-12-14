import { DateField } from './DateField'
import { useState } from 'react'
import { Emblem } from '../art/Emblem'
import { id, symbols, type Collection, type LifeRecord } from '../domain/model'
import { commit } from '../data/store'
import { Modal, useUI } from './common'
const choices: Record<Collection, (keyof typeof symbols)[]> = {
  动物: ['cat', 'dog', 'rabbit', 'bird', 'fish'],
  特殊物品与能力: ['diploma', 'passport', 'license', 'talent'],
  载具: ['car', 'bike', 'scooter', 'train'],
}
const fields = {
  动物: ['名字', '种类或品种', '相遇日期', ''],
  载具: ['载具名称', '品牌及型号', '获得日期', '检验到期日'],
  特殊物品与能力: ['名称', '类型或签发机构', '获得日期', '有效期至'],
}
export function AddButton({ label, action }: { label: string; action: () => void }) {
  return (
    <button type="button" aria-label={label} title={label} className="woodAdd" onClick={action}>
      <Emblem name="add" />
    </button>
  )
}
export function Records({ group }: { group: Collection }) {
  const { s, day, open, past } = useUI()
  const list = s.records.filter((r) => r.group === group)
  const edit = (entry: LifeRecord) => open({ type: 'record', entry })
  const special = group === '特殊物品与能力'
  return (
    <div className="records">
      <div className={special ? 'powerShelf' : 'recordList'}>
        {list.map((r) => (
          <button
            key={r.id}
            aria-label={r.name}
            title={r.name}
            className={r.expiry && r.expiry < day ? 'expired' : ''}
            onClick={() => edit(r)}
          >
            <Emblem name={r.symbol} />
            <span>
              {r.name}
              {!special && <small>{r.kind || symbols[r.symbol]}</small>}
            </span>
            {!special && <small>{r.date}</small>}
          </button>
        ))}
      </div>
      {!past && (
        <AddButton
          label={'添加' + group}
          action={() =>
            edit({
              id: id(),
              name: '',
              note: '',
              date: '',
              expiry: '',
              kind: '',
              symbol: choices[group][0],
              group,
            })
          }
        />
      )}
    </div>
  )
}
export function RecordEditor({ entry }: { entry: LifeRecord }) {
  const { s, past, day, open } = useUI()
  const [draft, set] = useState(entry),
    [confirm, ask] = useState(false)
  const { group } = entry
  const exists = s.records.some((r) => r.id === entry.id)
  const [name, kind, date, expiry] = fields[group]
  async function save(remove = false) {
    const records = remove
      ? s.records.filter((r) => r.id !== draft.id)
      : exists
        ? s.records.map((r) => (r.id === draft.id ? draft : r))
        : [...s.records, draft]
    if (
      await commit((remove ? '移除' : exists ? '更新' : '添加') + group + ' · ' + draft.name, {
        records,
      })
    )
      open(null)
  }
  return (
    <Modal title={(past ? '查看' : exists ? '编辑' : '添加') + group}>
      <form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault()
          if (!past && draft.name.trim()) void save()
        }}
      >
        <fieldset disabled={past} className="stack journalFields">
          <div className="symbolOptions stars">
            {choices[group].map((symbol) => (
              <button
                type="button"
                key={symbol}
                aria-label={symbols[symbol]}
                title={symbols[symbol]}
                aria-pressed={draft.symbol === symbol}
                onClick={() => set({ ...draft, symbol })}
              >
                <Emblem name={symbol} />
              </button>
            ))}
          </div>
          <label>
            {name}
            <input
              required
              maxLength={100}
              value={draft.name}
              onChange={(e) => set({ ...draft, name: e.target.value })}
            />
          </label>
          <label>
            {kind}
            <input
              maxLength={100}
              value={draft.kind}
              onChange={(e) => set({ ...draft, kind: e.target.value })}
            />
          </label>
          <label>
            {date}
            <DateField
              max={day}
              value={draft.date}
              onChange={(iso) => set({ ...draft, date: iso })}
            />
          </label>
          {expiry && (
            <label>
              {expiry}
              <DateField
                min={draft.date || undefined}
                value={draft.expiry}
                onChange={(iso) => set({ ...draft, expiry: iso })}
              />
            </label>
          )}
          <label>
            备注
            <textarea
              maxLength={5000}
              value={draft.note}
              onChange={(e) => set({ ...draft, note: e.target.value })}
            />
          </label>
        </fieldset>
        {!past && (
          <div className="actions">
            <button disabled={!draft.name.trim()} className="btn green">
              保存
            </button>
            {exists && (
              <button
                type="button"
                className="btn red"
                onClick={() => (confirm ? save(true) : ask(true))}
              >
                {confirm ? '确认删除' : '删除'}
              </button>
            )}
          </div>
        )}
      </form>
    </Modal>
  )
}
