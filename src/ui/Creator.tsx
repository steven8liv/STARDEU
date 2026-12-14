import { DateField } from './DateField'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { birthLimit } from '../domain/dates'
import { starterSeeds } from '../domain/rules'
import { Doll } from '../art/Canvas'
import { creatorStyle, PieceArt } from '../art/Atlas'
import { Backdrop } from '../art/Canvas'
import { baseProfile, hairStyles, type Profile } from '../domain/model'
import {
  shirts,
  skins,
  newLook,
  randomLook,
  fromHex,
  hsvToHex,
  type HSV,
} from '../domain/appearance'
import { commit, mode, rememberEntry, skipEntry, switchMode } from '../data/store'
import { hasSprites } from '../art/layers'
import { Modal, useUI } from './common'

function Cycle({
  label,
  children,
  change,
}: {
  label: string
  children: React.ReactNode
  change: (step: number) => void
}) {
  return (
    <div className="cycle">
      <button type="button" aria-label={label + ' 上一个'} onClick={() => change(-1)}>
        <PieceArt name="left" />
      </button>
      {children}
      <button type="button" aria-label={label + ' 下一个'} onClick={() => change(1)}>
        <PieceArt name="right" />
      </button>
    </div>
  )
}

function Tone({
  label,
  initial,
  onChange,
}: {
  label: string
  initial: string
  onChange: (value: string) => void
}) {
  const [hsv, set] = useState<HSV>(() => fromHex(initial))
  const [h, s, v] = hsv
  const css = {
    '--pure': hsvToHex([h, 100, 100]),
    '--bright': hsvToHex([h, s, 100]),
  } as CSSProperties
  return (
    <div className="tone" style={css}>
      <span>{label}</span>
      <div>
        {hsv.map((value, index) => (
          <label key={index}>
            <input
              type="range"
              min={0}
              max={100}
              value={value}
              aria-label={label + ['色相', '饱和度', '明度'][index]}
              onChange={(e) => {
                const next: HSV = [h, s, v]
                next[index] = Number(e.target.value)
                set(next)
                onChange(hsvToHex(next))
              }}
            />
            <output>{value}</output>
          </label>
        ))}
      </div>
    </div>
  )
}

export function Creator({ enter, editing }: { enter: () => void; editing: boolean }) {
  const { s, open, day, seq } = useUI()
  const [p, set] = useState<Profile>(() => s.profile ?? { ...baseProfile, ...newLook, name: '' })
  const [facing, turn] = useState(0),
    [skip, remember] = useState(skipEntry),
    [seed, roll] = useState(0)
  const [picker, pick] = useState(-1)
  const manualHair = useRef(!!s.profile)
  const gallery = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (picker >= 0)
      gallery.current?.querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest' })
  }, [picker])

  const patch = (fields: Partial<Profile>) => {
    if (fields.hair) manualHair.current = true
    const preset =
      fields.gender && !manualHair.current && hasSprites()
        ? { hair: hairStyles[fields.gender === '女' ? 16 : 0] }
        : {}
    set((old) => ({ ...old, ...preset, ...fields }))
  }
  const options: [string, number, number, (n: number) => Partial<Profile>][] = [
    ['肤色', Math.max(0, skins.indexOf(p.skin)), skins.length, (n) => ({ skin: skins[n] })],
    ['发型', hairStyles.indexOf(p.hair), hairStyles.length, (n) => ({ hair: hairStyles[n] })],
    ['上衣', p.shirt ?? 0, hasSprites() ? shirts.length : 112, (n) => ({ shirt: n })],
    ['下装', p.bottoms ?? 0, hasSprites() ? 18 : 4, (n) => ({ bottoms: n })],
    ['配饰', p.accessory ?? 0, 31, (n) => ({ accessory: n })],
  ]
  const input = (key: 'name' | 'home' | 'favoriteThing', label: string) => (
    <label className="entryField">
      <span>{label}</span>
      <input
        required={key === 'name'}
        maxLength={100}
        aria-label={label}
        autoComplete="off"
        value={p[key] ?? ''}
        onChange={(e) => patch({ [key]: e.target.value })}
      />
    </label>
  )
  return (
    <main className="entry">
      <Backdrop />
      <form
        className="creator"
        style={creatorStyle}
        aria-label="创建角色"
        onSubmit={async (e) => {
          e.preventDefault()
          if (!p.name.trim()) return
          if (
            (!s.profile || JSON.stringify(s.profile) !== JSON.stringify(p)) &&
            !(await commit(s.profile ? '更新角色形象' : '创建角色', {
              profile: p,
              ...(!seq && !s.profile && mode === 'personal' ? { items: [starterSeeds(day)] } : {}),
            }))
          )
            return
          if (mode === 'personal') rememberEntry(skip)
          enter()
        }}
      >
        <div className="entryFrame" />
        <div className="makerPortrait">
          <Doll profile={p} facing={facing} />
          <Cycle label="朝向" change={(step) => turn((facing + 4 + step) % 4)}>
            {null}
          </Cycle>
        </div>
        <button
          className="diceButton"
          type="button"
          aria-label="随机形象"
          title="随机形象"
          onClick={() => {
            patch(randomLook(hasSprites()))
            roll(seed + 1)
            turn(0)
          }}
        >
          <PieceArt name="dice" />
        </button>
        <div className="entryFields">
          {input('name', '名字')}
          {input('home', '所在地')}
          {input('favoriteThing', '最爱之物')}
          <label className="entryField">
            <span>生日</span>
            <DateField
              aria-label="生日"
              max={birthLimit(day)}
              value={p.birth}
              onChange={(birth) => patch({ birth })}
            />
          </label>
        </div>
        <div className="genderButtons">
          {(['男', '女'] as const).map((g) => (
            <button
              key={g}
              type="button"
              aria-label={g}
              aria-pressed={p.gender === g}
              onClick={() => patch({ gender: g })}
            >
              <PieceArt name={g === '男' ? 'male' : 'female'} />
            </button>
          ))}
        </div>
        <div className="entryCycles">
          {options.map(([label, n, count, change], index) => (
            <Cycle
              label={label}
              key={label}
              change={(step) => patch(change((n + step + count) % count))}
            >
              <button
                type="button"
                className="pickLook"
                aria-label={'选择' + label}
                onClick={() => pick(index)}
              >
                {label}
                <small>{n + 1}</small>
              </button>
            </Cycle>
          ))}
        </div>
        <div key={seed} className="tones">
          <Tone label="瞳色" initial={p.eyes} onChange={(eyes) => patch({ eyes })} />
          <Tone label="发色" initial={p.hairColor} onChange={(hairColor) => patch({ hairColor })} />
          <Tone
            label="裤子颜色"
            initial={p.pantsColor ?? '#33282b'}
            onChange={(pantsColor) => patch({ pantsColor })}
          />
        </div>
        {mode === 'personal' && (
          <label className="skip">
            <input type="checkbox" checked={skip} onChange={(e) => remember(e.target.checked)} />
            下次直接进入
          </label>
        )}
        {!editing && (
          <div className="entryLinks">
            <button type="button" onClick={switchMode}>
              体验示例
            </button>
            <button type="button" onClick={() => open({ type: 'settings' })}>
              恢复存档
            </button>
          </div>
        )}
        <button className="enterGame" type="submit" aria-label="确认进入" disabled={!p.name.trim()}>
          <PieceArt name="ok" />
        </button>
      </form>
      {picker >= 0 && (
        <Modal wide title={'选择' + options[picker][0]} dismiss={() => pick(-1)}>
          <div className="lookShelf" ref={gallery}>
            {Array.from({ length: options[picker][2] }, (_, n) => {
              const [label, current, , change] = options[picker]
              const next = change(n)
              return (
                <button
                  type="button"
                  key={n}
                  aria-label={label + ' ' + (n + 1)}
                  aria-pressed={current === n}
                  onClick={() => {
                    patch(next)
                    turn(0)
                    pick(-1)
                  }}
                >
                  <Doll profile={{ ...p, ...next, ...(picker === 1 ? { hat: 0 } : {}) }} still />
                  <small>{n + 1}</small>
                </button>
              )
            })}
          </div>
        </Modal>
      )}
    </main>
  )
}
