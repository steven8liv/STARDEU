import { useState } from 'react'
import { Emblem } from '../art/Emblem'
import { Icon } from '../art/Canvas'
import {
  assets,
  available,
  totals,
  wearable,
  toggle,
  held,
  newItem,
  free,
  costs,
} from '../domain/rules'
import { garmentLabel } from '../domain/itemIcons'
import { id, type Slot, type IconName, styles, CAPACITY } from '../domain/model'
import { commit, notify, rewind } from '../data/store'
import { Section, Sprite, Fields, MoneyInput, Modal, useUI, worn } from './common'
import { QuickEdit, TotalAssets } from './QuickEdit'
import { AddButton } from './Records'
import { ProfileFigure } from './Character'

const groups: [string, IconName, Slot[]][] = [
  ['全部', 'box', []],
  ['帽子', 'cap', ['头部']],
  ['上衣', 'top', ['上衣', '外套']],
  ['下装', 'pants', ['下装']],
  ['鞋履', 'boot', ['鞋履']],
  ['配饰', 'ring', ['饰品', '左戒指', '右戒指', '手表', '眼镜', '包袋', '随身电子设备']],
]
export function Wardrobe() {
  const { s, day, open, detail, past } = useUI()
  const [selected, select] = useState(0)
  const [, icon, group] = groups[selected]
  const choices = s.items.filter(
    (i) =>
      held(i) &&
      (i.wear
        ? !selected || group.includes(i.wear.slot)
        : !selected && ['服装', '鞋履', '饰品', '包袋'].includes(i.category)),
  )
  function add() {
    if (s.items.filter(held).length >= CAPACITY) return notify('物品栏已满，最多 120 格')
    const item = newItem(free(s.items), day)
    const slot = group[0] ?? '上衣'
    item.category =
      slot === '随身电子设备' ? '电子产品' : ['包袋', '饰品', '鞋履'].includes(slot) ? slot : '服装'
    item.icon = selected ? (slot === '鞋履' ? 'shoe' : slot === '饰品' ? 'scarf' : icon) : 'top'
    item.wear = { slot, color: item.tint, style: styles[slot][slot === '包袋' ? 1 : 0] }
    open({ type: 'edit', item })
  }
  return (
    <div className="dresser">
      <div className="dresserTabs">
        {groups.map(([label, image], n) => (
          <button
            key={label}
            aria-label={label}
            title={label}
            aria-pressed={n === selected}
            onClick={() => select(n)}
          >
            {n === 0 ? <Emblem name="dresser" /> : <Icon name={image} size={34} />}
          </button>
        ))}
      </div>
      <div className="garments">
        <div className="row">
          <button className="btn" onClick={() => open({ type: 'looks' })}>
            穿搭记录与方案
          </button>
          {!past && <AddButton label="添加衣物" action={add} />}
        </div>
        {!past && s.profile && !!(s.profile.hat || s.profile.boots) && (
          <button
            className="btn"
            onClick={() => {
              if (s.profile)
                void commit('卸下旧版基础帽子和鞋色', {
                  profile: { ...s.profile, hat: 0, boots: 0 },
                })
            }}
          >
            卸下旧版基础帽子和鞋色
          </button>
        )}
        <div className="garmentList" key={selected}>
          {choices.map((i) => {
            const on = i.wear && s.gear[i.wear.slot] === i.id
            return (
              <div className="garment" key={i.id}>
                <button aria-label={i.name} onClick={() => detail(i)}>
                  <Sprite i={i} />
                  <span>
                    {i.name}
                    <small>
                      {garmentLabel(i)} · 穿戴 {costs(i, s, day).wears} 次
                    </small>
                  </span>
                </button>
                {!past && wearable(i) && (
                  <button
                    className={'btn' + (on ? ' active' : '')}
                    onClick={() =>
                      commit((on ? '卸下' : '装备') + ' · ' + i.name, toggle(s, i.wear!.slot, i.id))
                    }
                  >
                    {on ? '卸下' : '装备'}
                  </button>
                )}
              </div>
            )
          })}
          {!choices.length && <p className="emptyLabel">暂无衣物</p>}
        </div>
      </div>
    </div>
  )
}
export function Looks() {
  const { s, day, past, seq, go } = useUI()
  const [limit, show] = useState(5)
  const [name, setName] = useState('')
  const daily = s.days.find((d) => d.day === day)
  const equipped = worn(s)
  return (
    <Modal title="穿搭记录与方案" wide>
      <div className="split outfits">
        <div className="stack mannequin">
          <ProfileFigure />
          {!past && (
            <button
              className="btn green"
              disabled={!equipped.length}
              onClick={() => commit('已记录今日穿搭', { daily: { day, gear: s.gear, seq } })}
            >
              <Icon name="calendar" />
              {daily ? '更新今日穿搭' : '记录今日穿搭'}
            </button>
          )}
        </div>
        <div className="stack historyList">
          <h3>每日穿搭</h3>
          <p>记录当天穿搭会增加一次使用。再次记录会替换当天的搭配。</p>
          {!s.days.length && <p>暂无穿搭记录</p>}
          {s.days.slice(0, limit).map((d) => (
            <div className="row line" key={d.day}>
              <span>{d.day}</span>
              <button
                className="btn"
                onClick={async () => {
                  if (await rewind(d.seq, d.day)) go('物品栏')
                }}
              >
                查看当日穿搭
              </button>
            </div>
          ))}
          {s.days.length > limit && (
            <button className="btn" onClick={() => show(limit + 10)}>
              更早的穿搭
            </button>
          )}
        </div>
        <div className="stack choices">
          <h3>穿搭方案</h3>
          {!past && (
            <form
              className="inline"
              onSubmit={async (e) => {
                e.preventDefault()
                if (!name.trim() || !equipped.length) return
                if (
                  await commit('保存穿搭 · ' + name, {
                    looks: [{ id: id(), name, gear: s.gear }, ...s.looks],
                  })
                )
                  setName('')
              }}
            >
              <input
                required
                maxLength={50}
                placeholder="方案名称"
                aria-label="方案名称"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <button className="btn" disabled={!name.trim() || !equipped.length}>
                保存方案
              </button>
            </form>
          )}
          {s.looks.map((l) => {
            const gear = available(l.gear, s.items),
              empty = !Object.keys(gear).length
            return (
              <div className="row line" key={l.id}>
                <div>
                  {l.name}
                  <div>
                    {worn(s, gear).map((i) => (
                      <Sprite key={i.id} i={i} size={30} />
                    ))}
                    {Object.keys(l.gear).length > Object.keys(gear).length && (
                      <small>部分装备不可用</small>
                    )}
                  </div>
                </div>
                {!past && (
                  <div className="actions">
                    <button
                      disabled={empty}
                      className="btn"
                      onClick={() => commit('切换穿搭 · ' + l.name, { gear })}
                    >
                      换上
                    </button>
                    <button
                      className="btn square"
                      title="移除方案"
                      aria-label={'移除方案 ' + l.name}
                      onClick={() =>
                        commit('移除方案 · ' + l.name, {
                          looks: s.looks.filter((a) => a.id !== l.id),
                        })
                      }
                    >
                      <Icon name="close" size={21} />
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </Modal>
  )
}
export function Assets() {
  const { s, day, past, open, money, detail } = useUI()
  const t = totals(s, day)
  return (
    <div className="account">
      <div className="stack">
        <div className="row">
          <Section icon="chest">个人资产</Section>
          {!past && (
            <button className="btn" onClick={() => open({ type: 'money' })}>
              设置资金
            </button>
          )}
        </div>
        <Fields
          rows={[
            ['总资产', <TotalAssets compact value={assets(s, day)} />],
            ['个人资金', <QuickEdit field="funds">{money(s.funds)}</QuickEdit>],
            ['货币单位', <QuickEdit field="unit" />],
            ['当前物品总数', t.count + ' 件'],
            ['累计购买金额', money(t.all)],
            ['持有物品购入额', money(t.purchase)],
            ['当前物品估值', money(t.value)],
            ['持有物品折旧', money(t.depreciation)],
            ['日均持有成本', money(t.daily, true)],
            ['历史出售收入', money(t.sales)],
            ['累计净投入', money(t.net)],
          ]}
        />
        <p>
          总资产默认等于现金加持有物品估值，清空手动总额并保存即可恢复自动计算。累计金额包含历史图鉴，净投入为购入额加维护费减出售收入。日均为各持有物品的日均成本之和。
        </p>
      </div>
      <div className="stack">
        <Section icon="crystal">分类估值</Section>
        {t.groups.length ? (
          t.groups.map(([cat, n]) => (
            <div key={cat}>
              <div className="row">
                <span>{cat}</span>
                <span>
                  {money(n)} · {t.value ? ((100 * n) / t.value).toFixed(1) + '%' : '—'}
                </span>
              </div>
              <div className="meter">
                <i style={{ width: (t.value ? (100 * n) / t.value : 0) + '%' }} />
              </div>
            </div>
          ))
        ) : (
          <p>还没有持有物品。</p>
        )}
      </div>
      <div className="rankings">
        {(['most', 'best', 'idle'] as const).map((key, k) => (
          <div key={key} className="stack">
            <h3>{['最常使用', '最值得购买 · 次均最低', '长期闲置'][k]}</h3>
            {key === 'idle' && <small>持有满 30 天且标为闲置或从未使用</small>}
            {t[key].length ? (
              t[key].slice(0, key === 'idle' ? undefined : 3).map((r) => (
                <button className="row line rank" key={r.item.id} onClick={() => detail(r.item)}>
                  <span className="inline">
                    <Sprite i={r.item} size={36} />
                    {r.item.name}
                  </span>
                  <span>
                    {key === 'most'
                      ? r.uses + ' 次'
                      : key === 'best'
                        ? money(r.perUse!, true) + '/次'
                        : r.days + ' 天'}
                  </span>
                </button>
              ))
            ) : (
              <p>暂无记录</p>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
export function MoneyForm() {
  const { s, open } = useUI()
  const [funds, set] = useState(s.funds),
    [unit, change] = useState(s.unit)
  return (
    <Modal title="个人资金">
      <form
        className="stack"
        onSubmit={async (e) => {
          e.preventDefault()
          if (!unit.trim()) return notify('请填写货币单位')
          if (await commit('更新资金与货币', { funds, unit })) open(null)
        }}
      >
        <MoneyInput label="当前资金" amount={funds} change={set} />
        <label>
          货币单位
          <input required maxLength={8} value={unit} onChange={(e) => change(e.target.value)} />
        </label>
        <p>修改单位只影响显示，不自动换算汇率。过往版本保留原单位。</p>
        <button className="btn green">保存资金</button>
      </form>
    </Modal>
  )
}
