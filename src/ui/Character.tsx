import { birthLimit } from '../domain/dates'
import { DateField } from './DateField'
import { skins } from '../domain/appearance'
import { hairLabel, hasSprites } from '../art/layers'
import { useState, memo, useMemo } from 'react'
import { Doll } from '../art/Canvas'
import { SlotArt } from '../art/Atlas'
import { baseProfile, hairStyles, type Slot, type Profile } from '../domain/model'
import { age, span, seasonDate, assets, wearable } from '../domain/rules'
import { QuickEdit, TotalAssets } from './QuickEdit'
import { commit } from '../data/store'
import { Fields, Modal, Section, Sprite, Swatches, useUI, worn } from './common'
export function ProfileFigure() {
  const { s } = useUI()
  return (
    <div className="profileFigure">
      <Doll profile={s.profile} worn={worn(s)} />
    </div>
  )
}
export function SlotPicker({ slot }: { slot: Slot }) {
  const { s, open, detail } = useUI()
  const choices = s.items.filter((i) => i.wear?.slot === slot && wearable(i))
  return (
    <Modal title={slot + ' · 选择装备'}>
      <div className="stack">
        {choices.map((i) => (
          <div className="row line" key={i.id}>
            <button className="inline" onClick={() => detail(i)}>
              <Sprite i={i} />
              {i.name}
            </button>
            <button
              className="btn"
              onClick={async () => {
                const gear = { ...s.gear },
                  off = gear[slot] === i.id
                if (off) delete gear[slot]
                else gear[slot] = i.id
                if (await commit((off ? '卸下' : '装备') + ' · ' + i.name, { gear })) open(null)
              }}
            >
              {s.gear[slot] === i.id ? '卸下' : '装备'}
            </button>
          </div>
        ))}
        {!choices.length && <p>背包里还没有这个部位的装备。录入物品时可以选择穿戴款式。</p>}
      </div>
    </Modal>
  )
}
export const Summary = memo(function Summary() {
  const { s, day, open, past, money, detail, customize } = useUI()
  const p = s.profile
  const t = useMemo(() => assets(s, day), [s, day])
  function column(group: Slot[], right = false) {
    return (
      <div className={right ? 'sideSlots rightSlots' : 'sideSlots'}>
        {group.map((slot) => {
          const item = s.items.find((i) => i.id === s.gear[slot])
          const title = slot + (item ? ' · ' + item.name : '')
          return (
            <button
              key={slot}
              className={'cell' + (item ? '' : ' placeholder')}
              aria-label={title}
              title={title}
              disabled={past && !item}
              onClick={() => (past && item ? detail(item) : open({ type: 'slot', slot }))}
            >
              {item ? <Sprite i={item} /> : <SlotArt slot={slot} />}
            </button>
          )
        })}
      </div>
    )
  }
  return (
    <div className="summary paper identity">
      {column(['左戒指', '右戒指', '鞋履'])}
      {column(['头部', '上衣', '下装'], true)}
      <div className="standing">
        <button
          className="portraitButton"
          disabled={past}
          title="编辑角色"
          aria-label="编辑角色"
          onClick={customize}
        >
          <Doll profile={p} worn={worn(s)} />
        </button>
        <div className="playerName">
          {p ? (
            <QuickEdit field={p.nick ? 'nick' : 'name'} />
          ) : (
            !past && <button onClick={() => open({ type: 'character' })}>创建角色</button>
          )}
        </div>
      </div>
      <div className="sheet">
        <div className="home">
          <QuickEdit field="home">{p?.home || p?.org || '填写所在地'}</QuickEdit>
        </div>
        <div className="balance">
          <QuickEdit field="funds">
            <span>目前持有现金：</span>
            <span>{money(s.funds)}</span>
          </QuickEdit>
        </div>
        <div className="valuation">
          <TotalAssets value={t} />
        </div>
        <div className="lifeDate">
          <QuickEdit field="birth">{seasonDate(day, p?.birth)}</QuickEdit>
        </div>
      </div>
    </div>
  )
})
export function Character() {
  const { s, day, past, open } = useUI()
  const p = s.profile
  return (
    <div className="split">
      <ProfileFigure />
      <div className="stack">
        <div className="row">
          <Section icon="person">{p?.nick || p?.name || '新旅行者'}</Section>
          {!past && (
            <button className="btn green" onClick={() => open({ type: 'character' })}>
              {p ? '编辑角色' : '创建角色'}
            </button>
          )}
        </div>
        {p && (
          <Fields
            rows={[
              ['姓名', <QuickEdit field="name" />],
              ['所在地', <QuickEdit field="home" />],
              ['最爱之物', <QuickEdit field="favoriteThing" />],
              ['昵称', <QuickEdit field="nick" />],
              ['生日', <QuickEdit field="birth" />],
              ['年龄', p.birth ? age(p.birth, day) + ' 岁' : ''],
              ['人生天数', p.birth ? span(p.birth, day).toLocaleString('zh-CN') + ' 天' : ''],
              ['性别', <QuickEdit field="gender" />],
              [
                '身高 / 体重',
                (p.height ? p.height + ' cm' : '—') + ' / ' + (p.weight ? p.weight + ' kg' : '—'),
              ],
              ['职业', <QuickEdit field="job" />],
              ['所在城市', <QuickEdit field="city" />],
              ['学校或单位', <QuickEdit field="org" />],
              ['个人简介', <QuickEdit field="bio" />],
              ['人生目标', <QuickEdit field="goal" />],
            ]}
          />
        )}
      </div>
    </div>
  )
}
export function CharacterForm() {
  const { s, day, open } = useUI()
  const [p, set] = useState<Profile>(s.profile ?? { ...baseProfile, name: '' })
  const field = (k: keyof Profile, label: string, type = 'text') => (
    <label>
      {label}
      <input
        type={type}
        required={k === 'name'}
        maxLength={100}
        min={type === 'number' ? '0' : undefined}

        step={type === 'number' ? '.1' : undefined}
        value={p[k] ?? ''}
        onChange={(e) => set({ ...p, [k]: e.target.value })}
      />
    </label>
  )
  return (
    <Modal title={s.profile ? '编辑角色' : '创建角色'} wide>
      <form
        onSubmit={async (e) => {
          e.preventDefault()
          if (
            p.name.trim() &&
            (await commit(s.profile ? '更新角色资料' : '创建角色', { profile: p }))
          )
            open(null)
        }}
      >
        <div className="editor">
          <Doll profile={p} worn={worn(s)} />
          <div className="stack">
            <div className="formgrid">
              {field('name', '姓名 *')}
              {field('nick', '昵称')}
              <label>
                出生日期
                <DateField
                  value={p.birth}
                  max={birthLimit(day)}
                  onChange={(birth) => set({ ...p, birth })}
                />
              </label>
              {field('gender', '性别')}
              <label>
                发型
                <select
                  value={p.hair}
                  onChange={(e) => set({ ...p, hair: e.target.value as Profile['hair'] })}
                >
                  {hairStyles.map((h) => (
                    <option key={h} value={h}>
                      {hairLabel(h)}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                体型
                <select
                  value={p.body}
                  onChange={(e) => set({ ...p, body: e.target.value as Profile['body'] })}
                >
                  {['标准', '宽肩', '纤细'].map((h) => (
                    <option key={h}>{h}</option>
                  ))}
                </select>
              </label>
            </div>
            肤色
            <Swatches
              value={p.skin}
              colors={
                hasSprites()
                  ? skins
                  : ['#ffd8b6', '#ffbd85', '#efaa6e', '#cf8758', '#a86748', '#724737']
              }
              onChange={(skin) => set({ ...p, skin })}
            />
            发色
            <Swatches
              value={p.hairColor}
              colors={['#2b2433', '#593631', '#79412e', '#aa542f', '#d9a552', '#afaba5', '#72425e']}
              onChange={(hairColor) => set({ ...p, hairColor })}
            />
            瞳色
            <Swatches
              value={p.eyes}
              colors={['#53312a', '#21344f', '#5978a8', '#52825b', '#bb7331', '#763e82']}
              onChange={(eyes) => set({ ...p, eyes })}
            />
            <div className="formgrid">
              {field('height', '身高 (cm)', 'number')}
              {field('weight', '体重 (kg)', 'number')}
              {field('job', '职业')}
              {field('city', '所在城市')}
            </div>
            {field('org', '学校或工作单位')}
            {field('bio', '个人简介')}
            {field('goal', '当前人生目标')}
          </div>
        </div>
        <footer>
          <button className="btn green" disabled={!p.name.trim()}>
            保存角色
          </button>
        </footer>
      </form>
    </Modal>
  )
}
