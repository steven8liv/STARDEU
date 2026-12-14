import { isMotif } from '../../newchange/art'
import { DateField } from './DateField'
import { hairLabel, hasSprites } from '../art/layers'
import { useState } from 'react'
import { Doll, Icon } from '../art/Canvas'
import art from 'virtual:local-art'
import { Emblem } from '../art/Emblem'
import { mastery, socialChecks } from '../domain/rules'
import { AddButton } from './Records'
import { Star } from '../art/Atlas'
import {
  ACHIEVEMENT_LIMIT,
  STAR_COUNT,
  baseProfile,
  icons,
  id,
  hairStyles,
  type Skill,
  type Person,
  type Achievement,
  type IconName,
  type Change,
} from '../domain/model'
import { randomLook, skins } from '../domain/appearance'
import { commit } from '../data/store'
import { Modal, Swatches, useUI, worn } from './common'

type Entry = Skill | Person | Achievement
type Page = '技能' | '社交' | '成就'
const labelOf = (e: Entry) => ('level' in e ? '技能' : 'affinity' in e ? '人物' : '成就')
function Rating({
  level,
  hearts = false,
  change,
}: {
  level: number
  hearts?: boolean
  change?: (n: number) => void
}) {
  const label = hearts ? '好感度' : '掌握等级'
  return (
    <span className={hearts ? 'hearts' : 'skillMeter'} aria-label={label + ' ' + level}>
      {Array.from({ length: 10 }, (_, i) => {
        const n = i + 1
        const value = hearts ? <Emblem name="heart" /> : <i />
        const css = (n <= level ? 'filled' : 'empty') + (n % 5 === 0 ? ' milestone' : '')
        return change ? (
          <button
            type="button"
            key={n}
            className={css}
            aria-pressed={level >= n}
            aria-label={label + ' ' + n}
            title={String(n)}
            onClick={() => change(n === level ? 0 : n)}
          >
            {value}
          </button>
        ) : (
          <span className={css} key={n}>
            {value}
          </span>
        )
      })}
    </span>
  )
}
function SocialRow({ person, edit }: { person: Person; edit: () => void }) {
  const { s, past, day } = useUI()
  const checks = socialChecks(person, day)
  function check(index: number) {
    const date = checks[index] ? '' : day
    const gifts: [string, string] = [...(person.gifts ?? ['', ''])]
    if (index < 2) gifts[index] = date
    const patch = index < 2 ? { gifts } : { talked: date }
    return commit((date ? '记录' : '取消') + (index < 2 ? '送礼' : '对话') + ' · ' + person.name, {
      people: s.people.map((p) => (p.id === person.id ? { ...p, ...patch } : p)),
    })
  }
  const box = (n: number) => (
    <button
      key={n}
      type="button"
      role="checkbox"
      aria-label={person.name + (n === 2 ? ' 今日对话' : ' 本周送礼 ' + (n + 1))}
      aria-checked={checks[n]}
      disabled={past}
      onClick={() => check(n)}
    >
      <i
        className={'checkBox' + (checks[n] ? ' checked' : '')}
        style={
          art.checkbox
            ? { background: 'center / 100% 100% url(' + art.checkbox + ')', boxShadow: 'none' }
            : undefined
        }
      />
    </button>
  )
  return (
    <div className="personRow">
      <button className="nameCell" aria-label={person.name} onClick={edit}>
        <span className="bust">
          <Doll profile={person.portrait} />
        </span>
        <span>
          {person.name}
          <small>{person.relationship}</small>
        </span>
      </button>
      <div className="friendPoints" aria-label={person.name + ' 的好感度'}>
        <Rating
          level={person.affinity}
          hearts
          change={
            past
              ? undefined
              : (affinity) =>
                  commit('好感度 · ' + person.name, {
                    people: s.people.map((p) => (p.id === person.id ? { ...p, affinity } : p)),
                  })
          }
        />
      </div>
      <div className="socialCheck" title="本周送礼">
        <Emblem name="gift" />
        <div>
          {box(0)}
          {box(1)}
        </div>
      </div>
      <div className="socialCheck" title="今日对话">
        <Emblem name="chat" />
        <div>{box(2)}</div>
      </div>
    </div>
  )
}
export function Journal({ tab }: { tab: Page }) {
  const { s, past, day, open } = useUI()
  const edit = (entry: Entry) => open({ type: 'journal', entry })
  const add = (position?: number) => {
    const empty = { id: id(), name: '', note: '' }
    if (tab === '技能') edit({ ...empty, level: 1, icon: 'pencil', color: '#e69837' })
    else if (tab === '社交')
      edit({
        ...empty,
        affinity: 0,
        relationship: '',
        portrait: { ...baseProfile, ...randomLook(hasSprites()) },
      })
    else if (s.achievements.length < ACHIEVEMENT_LIMIT) {
      let pos = position ?? 0
      while (s.achievements.some((entry) => entry.pos === pos)) pos++
      edit({ ...empty, pos, star: 0, completed: day })
    }
  }
  const addButton = !past && (
    <AddButton label={'添加' + (tab === '社交' ? '人物' : tab)} action={() => add()} />
  )
  const m = mastery(s)
  if (tab === '技能')
    return (
      <div className="skillPage">
        <div className="skillProfile">
          <Doll profile={s.profile} worn={worn(s)} />
          <div>{s.profile?.nick || s.profile?.name}</div>
          <small>{s.profile?.job}</small>
        </div>
        <div className="skills">
          {s.skills.map((skill) => (
            <div key={skill.id} className="skillRow">
              <button className="skillName" aria-label={skill.name} onClick={() => edit(skill)}>
                <span>{skill.name}</span>
                <Icon name={skill.icon} color={skill.color} size={36} />
              </button>
              <Rating
                level={skill.level}
                change={
                  past
                    ? undefined
                    : (level) =>
                        commit('掌握等级 · ' + skill.name, {
                          skills: s.skills.map((v) => (v.id === skill.id ? { ...v, level } : v)),
                        })
                }
              />
              <b>{skill.level}</b>
            </div>
          ))}
        </div>
        <div className="masteryFoot">
          <div className="spiritTile">
            <Emblem name="spirit" />
          </div>
          <div className="masteryBar" title={'累计 ' + m.points + ' 点，每 10 点升一级'}>
            精通
            <Emblem name="star" />
            <div
              role="progressbar"
              aria-label="精通进度"
              aria-valuenow={m.progress}
              aria-valuemax={10}
            >
              <i style={{ width: m.progress * 10 + '%' }} />
            </div>
            <b>{m.level}</b>
          </div>
          <button
            className="houseRank"
            disabled={past}
            title="点击切换房屋等级"
            aria-label={'房屋等级 ' + s.homeLevel}
            onClick={() => commit('切换房屋等级', { homeLevel: (s.homeLevel % 4) + 1 })}
          >
            <Emblem name="house" rank={s.homeLevel} />
            {s.homeLevel}
          </button>
          {addButton}
          <Emblem name="tree" />
        </div>
      </div>
    )
  if (tab === '社交')
    return (
      <div className="socialPage">
        <div className="socialRows">
          {s.people.map((person) => (
            <SocialRow key={person.id} person={person} edit={() => edit(person)} />
          ))}
        </div>
        {addButton}
      </div>
    )
  const entries = s.achievements
  return (
    <div className="awardsPage">
      <div className="badges">
        {Array.from({ length: ACHIEVEMENT_LIMIT }, (_, k) => {
          const a = entries.find((a) => a.pos === k)
          return (
            <button
              key={a?.id ?? k}
              disabled={!a && past}
              aria-label={a?.name ?? '空成就格 ' + (k + 1)}
              title={a?.name}
              onClick={() => (a ? edit(a) : add(k))}
              className={a?.completed ? 'granted' : ''}
            >
              {a ? (
                <>
                  <Star index={a.star} />
                  <span>{a.name}</span>
                </>
              ) : (
                <i />
              )}
            </button>
          )
        })}
      </div>
      <p className="jellyQuote">
        <span>夏日的光芒渐渐消失...而</span>月光水母继续向着神秘的未知世界前行
      </p>
    </div>
  )
}
function replace<T extends Entry>(entries: T[], draft: T, remove: boolean) {
  if (remove) return entries.filter((e) => e.id !== draft.id)
  return entries.some((e) => e.id === draft.id)
    ? entries.map((e) => (e.id === draft.id ? draft : e))
    : [...entries, draft]
}
export function EntryEditor({ entry }: { entry: Entry }) {
  const { s, day, past, open } = useUI()
  const [draft, set] = useState(entry)
  const [confirm, ask] = useState(false)
  const kind = labelOf(entry)
  const exists = [...s.skills, ...s.people, ...s.achievements].some((e) => e.id === draft.id)
  async function save(remove = false) {
    const d = { ...draft, name: draft.name.trim() }
    const change: Change =
      'level' in d
        ? { skills: replace(s.skills, d, remove) }
        : 'affinity' in d
          ? {
              people: replace(
                s.people,
                { ...d, portrait: { ...d.portrait, name: d.name } },
                remove,
              ),
            }
          : { achievements: replace(s.achievements, d, remove) }
    if (await commit((remove ? '移除' : exists ? '更新' : '添加') + kind + ' · ' + d.name, change))
      open(null)
  }
  const level = 'level' in draft ? draft.level : 'affinity' in draft ? draft.affinity : 0
  const name = 'level' in draft ? '掌握等级' : '好感度'
  return (
    <Modal title={(past ? '查看' : exists ? '编辑' : '添加') + kind}>
      <form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault()
          if (!past && draft.name.trim()) void save()
        }}
      >
        <fieldset disabled={past} className="stack journalFields">
          <label>
            {kind === '人物' ? '姓名' : kind + '名称'}
            <input
              required
              maxLength={100}
              value={draft.name}
              onChange={(e) => set({ ...draft, name: e.target.value })}
            />
          </label>
          {'affinity' in draft && (
            <>
              <label>
                关系
                <input
                  maxLength={100}
                  value={draft.relationship}
                  onChange={(e) => set({ ...draft, relationship: e.target.value })}
                />
              </label>
              <div className="personEditor">
                <Doll profile={draft.portrait} />
                <div className="stack">
                  <label>
                    发型
                    <select
                      value={draft.portrait.hair}
                      onChange={(e) =>
                        set({
                          ...draft,
                          portrait: {
                            ...draft.portrait,
                            hair: e.target.value as (typeof hairStyles)[number],
                          },
                        })
                      }
                    >
                      {hairStyles.map((h) => (
                        <option key={h} value={h}>
                          {hairLabel(h)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div>
                    肤色
                    <Swatches
                      value={draft.portrait.skin}
                      colors={skins}
                      onChange={(skin) => set({ ...draft, portrait: { ...draft.portrait, skin } })}
                    />
                  </div>
                  <button
                    className="btn"
                    type="button"
                    onClick={() =>
                      set({
                        ...draft,
                        portrait: { ...draft.portrait, ...randomLook(hasSprites()) },
                      })
                    }
                  >
                    随机形象
                  </button>
                </div>
              </div>
            </>
          )}
          {!('star' in draft) && (
            <div className="entryRating">
              <span>
                {name} {level}
              </span>
              <Rating
                level={level}
                hearts={'affinity' in draft}
                change={(n) =>
                  set('level' in draft ? { ...draft, level: n } : { ...draft, affinity: n })
                }
              />
            </div>
          )}
          {'level' in draft && (
            <>
              <div className="symbolOptions">
                {(Object.keys(icons) as IconName[])
                  .filter((key) => isMotif(key) || key === 'pencil')
                  .map((icon) => (
                    <button
                      type="button"
                      key={icon}
                      aria-label={icons[icon]}
                      title={icons[icon]}
                      aria-pressed={draft.icon === icon}
                      onClick={() => set({ ...draft, icon })}
                    >
                      <Icon
                        name={icon}
                        size={34}
                        color={draft.icon === icon ? draft.color : undefined}
                      />
                    </button>
                  ))}
              </div>
              {draft.icon !== 'vegetable' && (
                <Swatches value={draft.color} onChange={(color) => set({ ...draft, color })} />
              )}
            </>
          )}
          {'star' in draft && (
            <>
              <div className="symbolOptions stars">
                {Array.from({ length: STAR_COUNT }, (_, star) => (
                  <button
                    type="button"
                    key={star}
                    aria-label={'星星 ' + (star + 1)}
                    aria-pressed={draft.star === star}
                    onClick={() => set({ ...draft, star })}
                  >
                    <Star index={star} />
                  </button>
                ))}
              </div>
              <label className="tick">
                <input
                  type="checkbox"
                  checked={!!draft.completed}
                  onChange={(e) => set({ ...draft, completed: e.target.checked ? day : '' })}
                />
                已完成
              </label>
              {draft.completed && (
                <label>
                  完成日期
                  <DateField
                    required
                    max={day}
                    value={draft.completed}
                    onChange={(iso) => {
                      if (iso) set({ ...draft, completed: iso })
                    }}
                  />
                </label>
              )}
            </>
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
            <button className="btn green" disabled={!draft.name.trim()}>
              保存{kind}
            </button>
            {exists && (
              <button
                type="button"
                className="btn red"
                onClick={() => (confirm ? save(true) : ask(true))}
              >
                {confirm ? '确认删除' : '删除' + kind}
              </button>
            )}
          </div>
        )}
      </form>
    </Modal>
  )
}
