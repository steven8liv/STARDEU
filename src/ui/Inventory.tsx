import { useEffect, useRef, useState } from 'react'
import { Icon } from '../art/Canvas'
import { CAPACITY, categories, type Item } from '../domain/model'
import { held, free, newItem, costs } from '../domain/rules'
import { commit, notify } from '../data/store'
import { Modal, Sprite, useUI } from './common'
import { Summary } from './Character'

type Tooltip = { item: Item; x: number; y: number }
export function Inventory({
  history = false,
  picked,
  clear,
}: {
  history?: boolean
  picked: Item | null
  clear: () => void
}) {
  const { s, open, past, detail, day, money } = useUI()
  const [q, search] = useState(''),
    [category, filter] = useState(''),
    [fav, star] = useState(false)
  const [move, setMove] = useState<Item | null>(null),
    [tip, setTip] = useState<Tooltip | null>(null)
  const [drag, setDrag] = useState<Tooltip | null>(null)
  const [filterOpen, setFilterOpen] = useState(false)
  const grid = useRef<HTMLDivElement>(null)
  const scrollMark = useRef<HTMLDivElement>(null)
  const heldTimer = useRef(0),
    suppress = useRef(false)
  const start = useRef<{ item: Item; x: number; y: number; ready: boolean; moved: boolean } | null>(
    null,
  )
  const items = s.items.filter((i) => held(i) !== history)
  const filtered = !!(q || category || fav || history)
  const visible = items
    .filter(
      (i) =>
        (!category || i.category === category) &&
        (!fav || i.favorite) &&
        [i.name, i.nick, i.brand, i.model, i.tags, i.location, i.category, i.status, i.note]
          .join(' ')
          .toLowerCase()
          .includes(q.trim().toLowerCase()),
    )
    .sort((a, b) => (history ? b.ended.localeCompare(a.ended) : a.pos - b.pos))
  const byPos = new Map(visible.map((i, n) => [filtered ? n : i.pos, i]))
  const size = history ? Math.max(36, Math.ceil(visible.length / 12) * 12) : CAPACITY
  const extra = [...byPos.entries()].filter(([pos]) => pos >= size)
  function add(pos: number) {
    if (items.length >= CAPACITY) return notify('物品栏已满，最多 120 格')
    open({ type: 'edit', item: newItem(pos) })
  }
  useEffect(() => {
    if (picked) {
      search('')
      filter('')
      star(false)
      setFilterOpen(false)
      setMove(picked)
      requestAnimationFrame(() =>
        grid.current?.children
          .item(picked.pos)
          ?.scrollIntoView({ block: 'nearest', inline: 'nearest' }),
      )
      clear()
    }
  }, [picked, clear, size])
  const canMove = !past && !filtered
  function reset() {
    grid.current?.scrollTo(0, 0)
    setMove(null)
    setTip(null)
  }
  async function swap(i: Item, pos: number) {
    setMove(null)
    setTip(null)
    const other = byPos.get(pos)
    const latest = s.items.find((j) => j.id === i.id)
    if (other && i.pos >= CAPACITY) return notify('请选择空格移回物品栏')
    if (latest && held(latest) && latest.pos !== pos)
      await commit('已调整背包位置', {
        items: [{ ...latest, pos }, ...(other ? [{ ...other, pos: latest.pos }] : [])],
      })
  }
  function activate(i: Item | undefined, pos: number) {
    setTip(null)
    if (suppress.current) {
      suppress.current = false
      return
    }
    if (move && canMove) {
      void swap(move, pos)
      return
    }
    if (i) detail(i)
    else if (!past && !history) add(filtered ? free(items) : pos)
  }
  function begin(i: Item, x: number, y: number, touch: boolean) {
    suppress.current = false
    start.current = { item: i, x, y, ready: !touch, moved: false }
    if (touch)
      heldTimer.current = window.setTimeout(() => {
        if (start.current) {
          start.current.ready = true
          suppress.current = true
          setTip({ item: i, x, y })
        }
      }, 360)
  }
  function motion(x: number, y: number) {
    const a = start.current
    if (!a) return
    if (Math.hypot(x - a.x, y - a.y) > 7) {
      clearTimeout(heldTimer.current)
      if (!a.ready) {
        start.current = null
        return
      }
      if (canMove) {
        suppress.current = true
        a.moved = true
        setTip(null)
        setDrag({ item: a.item, x, y })
      }
    }
  }
  function finish(x: number, y: number, cancel = false) {
    clearTimeout(heldTimer.current)
    const a = start.current
    start.current = null
    setDrag(null)
    if (!cancel && a?.moved && canMove) {
      const cell = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-pos]')
      if (cell) void swap(a.item, Number(cell.dataset.pos))
    }
    if (suppress.current)
      window.setTimeout(() => {
        suppress.current = false
      }, 350)
  }
  useEffect(() => {
    const target = grid.current
    const prevent = (e: TouchEvent) => {
      if (start.current?.ready && e.cancelable) e.preventDefault()
    }
    target?.addEventListener('touchmove', prevent, { passive: false })
    return () => {
      target?.removeEventListener('touchmove', prevent)
      clearTimeout(heldTimer.current)
    }
  }, [])
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (
        e.defaultPrevented ||
        e.isComposing ||
        e.repeat ||
        e.ctrlKey ||
        e.altKey ||
        e.metaKey ||
        document.querySelector('dialog[open]') ||
        (e.target as Element).matches('input,select,textarea')
      )
        return
      if (e.key === 'Escape' && (move || filterOpen)) {
        e.stopImmediatePropagation()
        e.preventDefault()
        setFilterOpen(false)
        reset()
        search('')
        filter('')
        star(false)
      }
      if (e.key === '/') {
        e.preventDefault()
        setFilterOpen(true)
      }
      const n = '1234567890-='.indexOf(e.key)
      if (n >= 0) {
        const pos = n
        activate(byPos.get(pos), pos)
      }
    }
    addEventListener('keydown', shortcut, true)
    return () => removeEventListener('keydown', shortcut, true)
  })
  const sections = [...new Set([...categories, ...s.items.map((i) => i.category)])]
  const tagged = (i: Item) => Object.values(s.gear).includes(i.id)
  return (
    <>
      <div className="bag paper">
        <div className="bagStage">
          <div ref={scrollMark} aria-hidden="true" className="scrollMark" />
          <div className="rail">
            <button
              className={'iconButton' + (filterOpen ? ' pressed' : '')}
              aria-label="搜索与筛选"

              aria-expanded={filterOpen}
              onClick={() => {
                setFilterOpen(!filterOpen)
                reset()
                filter('')
                search('')
                star(false)
              }}
            >
              <Icon name="search" size={31} />
            </button>
            {!past && !history && (
              <>
                <button
                  className="iconButton"

                  aria-label="整理"
                  onClick={() => {
                    filter('')
                    search('')
                    star(false)
                    setFilterOpen(false)
                    reset()
                    open({ type: 'sort' })
                  }}
                >
                  <Icon name="sort" size={30} color="#833312" />
                </button>
              </>
            )}
          </div>
          {filterOpen && (
            <div className="filterBar">
              <label className="search">
                <Icon name="search" size={22} />
                <input
                  autoFocus
                  type="search"
                  aria-label="搜索物品"
                  placeholder="搜索物品…"
                  value={q}
                  onChange={(e) => {
                    search(e.target.value)
                    reset()
                  }}
                />
              </label>
              <label className="select">
                <select
                  aria-label="分类筛选"
                  value={category}
                  onChange={(e) => {
                    filter(e.target.value)
                    reset()
                  }}
                >
                  <option value="">全部分类</option>
                  {sections.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
                <Icon name="down" size={18} />
              </label>
              <button
                className={'btn square' + (fav ? ' active' : '')}
                aria-label="仅看收藏"
                title="仅看收藏"
                aria-pressed={fav}
                onClick={() => {
                  star(!fav)
                  reset()
                }}
              >
                <Icon name="star" />
              </button>
              <button
                className="btn square"
                aria-label="清除并关闭筛选"
                onClick={() => {
                  filter('')
                  search('')
                  star(false)
                  setFilterOpen(false)
                  reset()
                }}
              >
                <Icon name="close" />
              </button>
            </div>
          )}
          <div
            className="grid"
            ref={grid}
            onScroll={({ currentTarget: el }) => {
              setTip(null)
              const mark = scrollMark.current
              mark?.style.setProperty(
                '--progress',
                String(el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight)),
              )
              mark?.style.setProperty(
                '--column',
                String(el.scrollLeft / Math.max(1, el.scrollWidth - el.clientWidth)),
              )
            }}
            aria-label={history ? '已归档物品' : '物品栏，最多十行，每行十二格'}
            onContextMenu={(e) => e.preventDefault()}
            onMouseLeave={() => {
              if (!drag) setTip(null)
            }}
            onPointerMove={(e) => {
              if (e.pointerType === 'mouse' && e.buttons) motion(e.clientX, e.clientY)
            }}
            onPointerUp={(e) => {
              if (e.pointerType === 'mouse') finish(e.clientX, e.clientY)
            }}
            onTouchMove={(e) => motion(e.touches[0].clientX, e.touches[0].clientY)}
            onTouchEnd={(e) => {
              const t = e.changedTouches[0]
              if (start.current?.ready) e.stopPropagation()
              finish(t.clientX, t.clientY)
            }}
            onTouchCancel={() => finish(0, 0, true)}
          >
            {Array.from({ length: size }, (_, n) => {
              const pos = n,
                i = byPos.get(pos)
              return (
                <button
                  key={pos}
                  data-pos={pos}
                  className={
                    'cell' +
                    (i ? ' full' : '') +
                    (i && (move?.id === i.id || drag?.item.id === i.id) ? ' moving' : '')
                  }
                  aria-label={i?.name ?? '空格 ' + (pos + 1)}
                  disabled={!i && (past || history)}
                  onClick={() => activate(i, pos)}
                  onPointerEnter={(e) => {
                    if (i && e.pointerType === 'mouse' && !drag)
                      setTip({ item: i, x: e.clientX, y: e.clientY })
                  }}
                  onPointerLeave={() => setTip(null)}
                  onPointerDown={(e) => {
                    suppress.current = false
                    if (i && e.pointerType === 'mouse' && e.button === 0) {
                      e.currentTarget.setPointerCapture(e.pointerId)
                      begin(i, e.clientX, e.clientY, false)
                    }
                  }}
                  onTouchStart={(e) => {
                    setTip(null)
                    if (i) begin(i, e.touches[0].clientX, e.touches[0].clientY, true)
                  }}
                >
                  {n < 12 && (
                    <span className="hotkey" aria-hidden="true">
                      {'1234567890-='[n]}
                    </span>
                  )}
                  {i && (
                    <>
                      <Sprite i={i} size={54} />
                      {i.favorite && (
                        <em>
                          <Icon name="star" size={17} />
                        </em>
                      )}
                      {tagged(i) && <i className="equipped" title="已装备" />}
                      {i.qty > 1 && <strong>{i.qty}</strong>}
                    </>
                  )}
                </button>
              )
            })}
          </div>
        </div>
        {(filtered || move) && (
          <div className="pager">
            {filtered && (
              <span>
                {visible.length
                  ? visible.length + ' 项'
                  : history
                    ? '没有符合条件的历史物品'
                    : '没有匹配的物品'}
              </span>
            )}
            {move && <button onClick={() => setMove(null)}>点选目标格 · 取消</button>}
          </div>
        )}
        {!!extra.length && (
          <details>
            <summary>旧版超出格位 · {extra.length} 件</summary>
            {extra.map(([, i]) => (
              <button key={i.id} className="btn" onClick={() => detail(i)}>
                {i.name}
              </button>
            ))}
          </details>
        )}
        {history && <p>已出售、已赠送、已遗失与已退役的物品会留在这里。</p>}
      </div>
      {!history && <Summary />}
      {tip && !drag && (
        <div
          className="tooltip"
          style={{
            left: Math.max(4, Math.min(innerWidth - 240, tip.x + 18)),
            top:
              tip.y > innerHeight - 178 || innerWidth <= 700
                ? Math.max(4, tip.y - 162)
                : tip.y + 20,
          }}
        >
          <b>{tip.item.name}</b>
          <div>
            {tip.item.category} · {tagged(tip.item) ? '已装备' : tip.item.status}
          </div>
          <div>持有 {costs(tip.item, s, day).days} 天</div>
          <div>{held(tip.item) ? '估值 ' + money(tip.item.value) : tip.item.ended}</div>
        </div>
      )}
      {drag && (
        <div className="drag" style={{ left: drag.x, top: drag.y }}>
          <Sprite i={drag.item} />
        </div>
      )}
    </>
  )
}
export function Order() {
  const { s, open } = useUI()
  const options: Record<string, (a: Item, b: Item) => number> = {
    按分类: (a, b) => a.category.localeCompare(b.category, 'zh-CN'),
    按名称: (a, b) => a.name.localeCompare(b.name, 'zh-CN'),
    最新获得: (a, b) => b.acquired.localeCompare(a.acquired),
    估值从高到低: (a, b) => b.value - a.value,
    收藏优先: (a, b) => Number(b.favorite) - Number(a.favorite),
    收拢空格: (a, b) => a.pos - b.pos,
  }
  return (
    <Modal title="整理背包">
      <p>选择排序后，将重新排列所有持有物品。</p>
      <div className="formgrid">
        {Object.entries(options).map(([key, fn]) => (
          <button
            className="btn"
            key={key}
            onClick={async () => {
              const items = s.items
                .filter((i) => held(i) && i.pos < CAPACITY)
                .sort(fn)
                .flatMap((i, pos) => (i.pos === pos ? [] : [{ ...i, pos }]))
              if (items.length) await commit('背包已整理', { items })
              else notify('已经是该顺序')
              open(null)
            }}
          >
            {key}
          </button>
        ))}
      </div>
    </Modal>
  )
}
