import { DateField } from './DateField'
import { categoryIcon, garmentLabel } from '../domain/itemIcons'
import { isMotif, motifs } from '../../newchange/art'
import { ItemEdit } from './QuickEdit'
import { useState } from 'react'
import { hasSprites, shoePalette } from '../art/layers'
import { Doll, Icon, CatalogIcon } from '../art/Canvas'
import {
  categories,
  icons,
  slots,
  statuses,
  styles,
  type IconName,
  type Media,
  type Item,
  type Slot,
} from '../domain/model'
import { costs, free, held, toggle, wearable } from '../domain/rules'
import { commit, notify } from '../data/store'
import { Fields, Modal, MoneyInput, Photos, Sprite, Swatches, Upload, useUI, worn } from './common'

const hints: Partial<Record<IconName, [Slot, number]>> = {
  top: ['上衣', 0],
  shirt: ['上衣', 0],
  dress: ['下装', 1],
  handbag: ['包袋', 1],
  sweater: ['上衣', 1],
  pants: ['下装', 0],
  skirt: ['下装', 1],
  coat: ['外套', 0],
  bag: ['包袋', 0],
  cap: ['头部', 0],
  straw: ['头部', 2],
  shoe: ['鞋履', 0],
  boot: ['鞋履', 1],
  phone: ['随身电子设备', 1],
  headphones: ['随身电子设备', 0],
  watch: ['手表', 0],
  glasses: ['眼镜', 0],
  scarf: ['饰品', 0],
  ring: ['左戒指', 0],
}
function defaultTint(icon: IconName) {
  return icon === 'straw' ? '#ffb648' : isMotif(icon) ? motifs[icon].color : undefined
}
function garment(slot: Slot, color: string, k = 0) {
  return { slot, color, style: styles[slot][k] }
}
function suggestion(icon: IconName, color: string) {
  const hint = hints[icon]
  return hint && garment(hint[0], color, hint[1])
}
export function ItemForm({ source }: { source: Item }) {
  const { s, open, day, detail } = useUI()
  const editing = s.items.some((i) => i.id === source.id)
  const [i, set] = useState(source),
    [media, queue] = useState<Media[]>([])
  const [customCategory, customize] = useState(false)
  const [equip, equipNow] = useState(false)
  const [group, showGroup] = useState<'basic' | 'hat' | 'boots'>(
    hasSprites() ? (source.variant?.kind ?? 'basic') : 'basic',
  )
  const [uploads, count] = useState(0)
  const track = (busy: boolean) => count((n) => n + (busy ? 1 : -1))
  const [picked, pick] = useState(editing)
  const [tintPicked, pickTint] = useState(editing)
  const [colorLinked, link] = useState(!i.wear || i.tint === i.wear.color)
  const [wearPicked, choose] = useState(editing)
  const update = (patch: Partial<Item>) => set((old) => ({ ...old, ...patch }))
  function iconPatch(icon: IconName) {
    const tint = tintPicked ? i.tint : (defaultTint(icon) ?? source.tint)
    const rec =
      icon === 'ring' && s.gear.左戒指 && !s.gear.右戒指
        ? garment('右戒指', tint)
        : suggestion(icon, tint)
    return { icon, tint, ...(!wearPicked ? { wear: rec } : {}) }
  }
  function recommend(category: string, name: string) {
    if (picked) return {}
    const icon = categoryIcon(category, name)
    // A new item opened from a specific wardrobe slot keeps that slot by default.
    if (source.wear && category === source.category && icon === categoryIcon(category, '')) {
      return {
        icon: source.icon,
        tint: tintPicked ? i.tint : source.tint,
        wear: wearPicked
          ? i.wear
          : { ...source.wear, color: tintPicked ? i.tint : source.wear.color },
      }
    }
    return icon === i.icon ? {} : iconPatch(icon)
  }
  const cats = [...new Set([...categories, ...s.items.map((i) => i.category)])]
  const input = (k: keyof Item, label: string, type = 'text', required = false) =>
    type === 'date' ? (
      <label>
        {label}
        <DateField
          required={required}
          value={String(i[k] ?? '')}
          max={k === 'expiry' ? undefined : day}
          min={k === 'ended' ? i.acquired : undefined}
          onChange={(iso) => update({ [k]: iso })}
        />
      </label>
    ) : (
      <label>
        {label}
        <input
          type={type}
          required={required}
          min={k === 'qty' ? 1 : 0}
          max={k === 'qty' ? 999999 : k === 'uses' ? 99999999 : undefined}
          maxLength={100}
          value={Number.isNaN(i[k]) ? '' : String(i[k] ?? '')}
          onChange={(e) =>
            update({
              ...(k === 'name' ? recommend(i.category, e.target.value) : {}),
              [k]: type === 'number' ? e.target.valueAsNumber : e.target.value,
            })
          }
        />
      </label>
    )
  const patchWear = (slot: Slot | '') => {
    choose(true)
    update({ wear: slot ? garment(slot, i.tint) : undefined })
  }
  const w = i.wear
  const can = wearable(i)
  const preview = w
    ? [...worn(s).filter((other) => other.id !== i.id && other.wear?.slot !== w.slot), i]
    : []
  const end = statuses.indexOf(i.status) > 2
  return (
    <Modal title={editing ? '编辑物品' : '添加物品'} wide>
      <form
        onSubmit={async (e) => {
          e.preventDefault()
          if (uploads) return notify('图片处理中，请稍候')
          if (!i.name.trim() || !i.category.trim()) return notify('请填写名称与分类')
          if (i.acquired > day || (end && i.ended < i.acquired))
            return notify('请检查获得与离手日期')
          const item = {
            ...i,
            pos: !held(source) && !end ? free(s.items) : i.pos,
            ended: end ? i.ended : '',
            proceeds: i.status === '已出售' ? i.proceeds : 0,
          }
          const gear = equip && w && can ? { ...s.gear, [w.slot]: item.id } : undefined
          const label = !editing ? '添加' : i.status !== source.status ? i.status : '更新'
          if (
            await commit(
              label + ' · ' + i.name,
              { items: [item], ...(gear ? { gear } : {}) },
              media.filter((m) => m.id === i.custom || i.photos.includes(m.id)),
            )
          )
            detail(item)
        }}
      >
        <div className="editor">
          <div className="itemPreview stack">
            <div className="cell">
              <Sprite i={i} size={90} draft={media} />
            </div>
            {w && <Doll profile={s.profile} worn={preview} />}
          </div>
          <div className="stack">
            <div className="formgrid">
              {input('name', '物品名称 *', 'text', true)}
              {customCategory ? (
                <label>
                  自定义分类
                  <div className="inline">
                    <input
                      aria-label="自定义分类"
                      required
                      maxLength={100}
                      value={i.category}
                      onChange={(e) =>
                        update({ category: e.target.value, ...recommend(e.target.value, i.name) })
                      }
                    />
                    <button
                      type="button"
                      onClick={() => {
                        customize(false)
                        update({ category: source.category, ...recommend(source.category, i.name) })
                      }}
                    >
                      返回
                    </button>
                  </div>
                </label>
              ) : (
                <label>
                  分类
                  <select
                    value={i.category}
                    onChange={(e) => {
                      const category = e.target.value
                      if (!category) {
                        customize(true)
                        update({ category: '' })
                        return
                      }
                      update({ category, ...recommend(category, i.name) })
                    }}
                  >
                    {cats.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                    <option value="">＋ 自定义分类</option>
                  </select>
                </label>
              )}
            </div>
            <div className="row">
              像素图标 ·{' '}
              {i.custom
                ? '自定义'
                : i.variant
                  ? (i.variant.kind === 'hat' ? '帽子 ' : '鞋色 ') + i.variant.no
                  : icons[i.icon]}
              <Upload
                onBusy={track}
                icon
                onFile={([m]) => {
                  pick(true)
                  queue((a) => [...a, m])
                  update({ custom: m.id, variant: undefined })
                }}
              />
            </div>
            {hasSprites() && (
              <div className="iconGroups">
                {(
                  [
                    ['basic', '常用'],
                    ['hat', '帽子图集'],
                    ['boots', '鞋履图集'],
                  ] as const
                ).map(([key, title]) => (
                  <button
                    type="button"
                    key={key}
                    className="btn"
                    aria-pressed={group === key}
                    onClick={() => showGroup(key)}
                  >
                    {title}
                  </button>
                ))}
              </div>
            )}
            <div className="gallery" key={group}>
              {group === 'basic'
                ? (Object.keys(icons) as IconName[])
                    .filter((key) => isMotif(key))
                    .map((icon) => (
                      <button
                        className="cell"
                        key={icon}
                        type="button"
                        aria-label={icons[icon]}
                        title={icons[icon]}
                        aria-pressed={i.icon === icon && !i.custom && !i.variant}
                        onClick={() => {
                          pick(true)
                          update({
                            ...iconPatch(icon),
                            custom: undefined,
                            variant: undefined,
                          })
                        }}
                      >
                        <Icon
                          name={icon}
                          size={42}
                          color={icon === i.icon && !i.variant ? i.tint : undefined}
                        />
                      </button>
                    ))
                : Array.from({ length: group === 'hat' ? 122 : 18 }, (_, idx) => {
                    const no = idx + 1,
                      variant = { kind: group, no },
                      hat = group === 'hat'
                    const name = (hat ? '帽子 ' : '鞋色 ') + no
                    return (
                      <button
                        className="cell"
                        type="button"
                        aria-label={name}
                        title={name}
                        key={no}
                        aria-pressed={i.variant?.kind === group && i.variant.no === no}
                        onClick={() => {
                          const tint = hat ? motifs.cap.color : shoePalette(no)![2]
                          const slot = hat ? '头部' : '鞋履'
                          pick(true)
                          choose(false)
                          update({
                            variant,
                            custom: undefined,
                            icon: hat ? 'cap' : 'boot',
                            tint,
                            wear: garment(slot, tint, hat ? 0 : 1),
                          })
                        }}
                      >
                        <CatalogIcon variant={variant} />
                      </button>
                    )
                  })}
            </div>
            {!i.variant && !i.custom && i.icon !== 'vegetable' && (
              <Swatches
                value={i.tint}
                onChange={(tint) => {
                  pickTint(true)
                  update({ tint, ...(w && colorLinked ? { wear: { ...w, color: tint } } : {}) })
                }}
              />
            )}
            <div className="formgrid">
              <label>
                装备槽位
                <select
                  value={w?.slot ?? ''}
                  onChange={(e) => patchWear(e.target.value as Slot | '')}
                >
                  <option value="">不可穿戴</option>
                  {slots.map((k) => (
                    <option key={k}>{k}</option>
                  ))}
                </select>
              </label>
              {w && !(i.variant?.kind === 'hat' && w.slot === '头部') && (
                <label>
                  穿戴款式
                  <select
                    value={w.style}
                    onChange={(e) => {
                      choose(true)
                      update({ wear: { ...w, style: e.target.value } })
                    }}
                  >
                    {styles[w.slot].map((k) => (
                      <option key={k}>{k}</option>
                    ))}
                  </select>
                </label>
              )}
            </div>
            {w && (
              <>
                {!(
                  (i.variant?.kind === 'hat' && w.slot === '头部') ||
                  (i.variant?.kind === 'boots' && w.slot === '鞋履')
                ) && (
                  <>
                    穿戴颜色
                    <Swatches
                      value={w.color}
                      onChange={(color) => {
                        link(false)
                        choose(true)
                        update({ wear: { ...w, color } })
                      }}
                    />
                  </>
                )}
                {can && s.gear[w.slot] !== i.id && (
                  <label className="tick">
                    <input
                      type="checkbox"
                      checked={equip}
                      onChange={(e) => equipNow(e.target.checked)}
                    />
                    保存时立即装备
                  </label>
                )}
              </>
            )}
            <h3>价格与状态 · {s.unit}</h3>
            <div className="formgrid">
              {input('qty', '数量', 'number', true)}
              <label>
                使用状态
                <select
                  value={i.status}
                  onChange={(e) =>
                    update({
                      status: e.target.value as Item['status'],
                      ended: e.target.selectedIndex > 2 ? i.ended || day : '',
                    })
                  }
                >
                  {statuses.map((k) => (
                    <option key={k}>{k}</option>
                  ))}
                </select>
              </label>
              <MoneyInput label="购买价格" amount={i.price} change={(price) => update({ price })} />
              <MoneyInput label="当前估值" amount={i.value} change={(value) => update({ value })} />
              {input('acquired', '获得日期', 'date', true)}
              {input('method', '获得方式')}
              {end && input('ended', '离手或退役日期', 'date', true)}
              {i.status === '已出售' && (
                <MoneyInput
                  label="出售收入"
                  amount={i.proceeds}
                  change={(proceeds) => update({ proceeds })}
                />
              )}
              <MoneyInput
                label="维护支出"
                amount={i.repair}
                change={(repair) => update({ repair })}
              />
              {input('uses', '手动使用次数', 'number', true)}
            </div>
            <small>金额均为整批合计。手动次数不含每日穿搭，系统会另计。</small>
            <h3>物品资料</h3>
            <div className="formgrid">
              {input('nick', '自定义昵称')}
              {input('brand', '品牌')}
              {input('model', '型号')}
              {input('expiry', '保修到期日', 'date')}
              {input('location', '存放位置')}
              {input('tags', '标签')}
            </div>
            <label>
              故事与备注
              <textarea
                maxLength={5000}
                value={i.note}
                onChange={(e) => update({ note: e.target.value })}
              />
            </label>
            <Upload
              onBusy={track}
              onFile={(ms) => {
                queue((a) => [...a, ...ms])
                set((old) => ({ ...old, photos: [...old.photos, ...ms.map((m) => m.id)] }))
              }}
            />
            <Photos
              ids={i.photos}
              draft={media}
              remove={(uid) => update({ photos: i.photos.filter((n) => n !== uid) })}
            />
          </div>
        </div>
        <footer>
          <button type="button" className="btn" onClick={() => open(null)}>
            取消
          </button>
          <button className="btn green" disabled={!!uploads}>
            保存物品
          </button>
        </footer>
      </form>
    </Modal>
  )
}
export function Detail({ i }: { i: Item }) {
  const { s, day, open, past, money, moveItem } = useUI()
  const [remove, ask] = useState(false)
  const [end, retire] = useState<'已出售' | '已退役' | ''>('')
  const [sale, price] = useState(0)
  const c = costs(i, s, day),
    on = Object.values(s.gear).includes(i.id)
  const save = (label: string, patch: Partial<Item>) =>
    commit(label + ' · ' + i.name, { items: [{ ...i, ...patch }] })
  return (
    <Modal title="物品详情">
      <div className="stack">
        <div className="row">
          <div className="inline">
            <Sprite i={i} size={68} />
            <div>
              <h2>
                <ItemEdit item={i} field="name" />
              </h2>
              {i.category} · {i.status} <ItemEdit item={i} field="qty" />
            </div>
          </div>
          {!past && (
            <button
              className="btn square"
              aria-label={i.favorite ? '取消收藏' : '收藏'}
              onClick={() => save(i.favorite ? '取消收藏' : '已收藏', { favorite: !i.favorite })}
            >
              <Icon name={i.favorite ? 'star' : 'heart'} color="#dda581" />
            </button>
          )}
        </div>
        {!past && (
          <div className="actions">
            {wearable(i) && i.wear && (
              <button
                className="btn green"
                onClick={() => commit(on ? '已卸下' : '已装备', toggle(s, i.wear!.slot, i.id))}
              >
                {on ? '卸下' : '装备'}
              </button>
            )}
            <button className="btn" onClick={() => open({ type: 'edit', item: i })}>
              编辑
            </button>
            {held(i) && (
              <>
                <button className="btn" onClick={() => save('记下使用', { uses: i.uses + 1 })}>
                  使用 +1
                </button>
                <button
                  className="btn"
                  onClick={() => {
                    moveItem(i)
                  }}
                >
                  换位
                </button>
              </>
            )}
          </div>
        )}
        <Fields
          rows={[
            ['持有天数', c.days + ' 天'],
            ['购入金额', <ItemEdit item={i} field="price" />],
            ['维护支出', <ItemEdit item={i} field="repair" />],
            ...(held(i)
              ? [['当前估值', <ItemEdit item={i} field="value" />] as const]
              : [
                  ['离手日期', i.ended] as [string, string],
                  ['出售收入', money(i.proceeds)] as [string, string],
                ]),
            ['净投入', money(c.net)],
            ['实际消耗（扣估值）', money(c.consumed)],
            ['日均持有成本', money(c.daily, true)],
            ['使用次数', c.uses],
            ['单次使用成本', c.perUse === null ? '未使用' : money(c.perUse, true)],
            ...(i.wear
              ? ([
                  ['穿搭记录', c.wears + ' 天'],
                  ['单次穿着成本', c.wears ? money(c.net / c.wears, true) : '未记录'],
                  ['装备', i.wear.slot + ' · ' + garmentLabel(i)],
                ] as [string, string][])
              : []),
            ['获得日期', i.acquired],
            ['获得方式', i.method],
            ['昵称', i.nick],
            ['品牌及型号', [i.brand, i.model].join(' ').trim()],
            ['保修到期日', i.expiry],
            ['存放位置', <ItemEdit item={i} field="location" />],
            ['标签', i.tags],
            ['故事与备注', i.note],
          ]}
        />
        <Photos ids={i.photos} />
        {!past && (
          <>
            {remove ? (
              <div className="stack">
                <p>
                  删除将从当前统计移除这笔记录，既有历史版本仍然保留。正常离手建议修改使用状态。
                </p>
                <div className="actions">
                  <button className="btn" onClick={() => ask(false)}>
                    取消
                  </button>
                  <button
                    className="btn red"
                    onClick={async () => {
                      if (await commit('删除 · ' + i.name, { remove: i.id })) open(null)
                    }}
                  >
                    确认删除
                  </button>
                </div>
              </div>
            ) : end ? (
              <form
                className="stack"
                onSubmit={async (e) => {
                  e.preventDefault()
                  if (
                    await save(end, {
                      status: end,
                      ended: day,
                      proceeds: end === '已出售' ? sale : 0,
                    })
                  )
                    open(null)
                }}
              >
                {end === '已出售' && <MoneyInput label="出售收入" amount={sale} change={price} />}
                <p>将移入历史图鉴。个人资金由你手动更新。</p>
                <div className="actions">
                  <button className="btn" type="button" onClick={() => retire('')}>
                    取消
                  </button>
                  <button className="btn green">
                    {end === '已出售' ? '确认出售' : '确认退役'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="actions">
                {held(i) && (
                  <>
                    <button className="btn" onClick={() => retire('已出售')}>
                      出售
                    </button>
                    <button className="btn" onClick={() => retire('已退役')}>
                      退役
                    </button>
                  </>
                )}
                <button className="btn red" onClick={() => ask(true)}>
                  删除
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </Modal>
  )
}
