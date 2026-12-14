import { useState, useEffect, useRef } from 'react'
import { Backdrop, Icon } from '../art/Canvas'
import { panelStyle, rimStyle, TabArt } from '../art/Atlas'
import { Records, RecordEditor } from './Records'
import { hairLabel } from '../art/layers'
import { CityBook, CityEditor } from './Cities'
import { Creator } from './Creator'
import { Journal, EntryEditor } from './Journal'
import { mode, commit, useSession, present, edition, skipEntry } from '../data/store'
import { UIContext, tabs, type Tab, type Popup, moneyFor, Notice, useUI } from './common'
import { Character, CharacterForm, SlotPicker } from './Character'
import { Inventory, Order } from './Inventory'
import { Wardrobe, Assets, MoneyForm, Looks } from './Collection'
import { Timeline, MarkForm, Settings, Switcher } from './History'
import { language, formatDate } from './locale'
import { Detail, ItemForm } from './Items'
type Section = '角色资料' | '人生演变' | '数据统计' | '历史图鉴'
function Preferences({ visit }: { visit: (section: Section) => void }) {
  const { s, seq, open, past, customize } = useUI()
  const rows: [string, string, () => void][] = [
    ['角色资料', s.profile?.name ?? '', () => visit('角色资料')],
    ...(!past
      ? [
          ['更改形象', s.profile ? hairLabel(s.profile.hair) : '', customize] as [
            string,
            string,
            () => void,
          ],
        ]
      : []),
    ['人生演变', seq + ' 个版本', () => visit('人生演变')],
    ['存储与备份', '导入 / 导出', () => open({ type: 'settings' })],
    ['数据统计', s.items.length + ' 条物品记录', () => visit('数据统计')],
    ['历史图鉴', s.items.filter((i) => i.ended).length + ' 条归档', () => visit('历史图鉴')],
    ['切换存档', language[mode], () => open({ type: 'switch' })],
  ]
  return (
    <div className="preferences">
      {(['showAnimals', 'showVehicles'] as const).map((key) => {
        const label = key === 'showAnimals' ? '显示动物' : '显示载具'
        return (
          <button
            key={key}
            role="switch"
            aria-label={label}
            aria-checked={s[key]}
            disabled={past}
            onClick={() => commit(label + (s[key] ? ' · 关闭' : ' · 开启'), { [key]: !s[key] })}
          >
            <span>{label}</span>
            <i className={'checkBox' + (s[key] ? ' checked' : '')} />
          </button>
        )
      })}
      {rows.map(([label, hint, visit]) => (
        <button key={label} aria-label={label} onClick={visit}>
          <span>{label}</span>
          <small>{hint}</small>
          <Icon name="right" />
        </button>
      ))}
    </div>
  )
}
export function App() {
  const { head, view, day: now, error } = useSession()
  const [tab, setTab] = useState<Tab>('物品栏'),
    [popup, open] = useState<Popup | null>(null),
    [visible, show] = useState(true)
  const [moving, pick] = useState<import('../domain/model').Item | null>(null)
  const [section, visit] = useState<Section | null>(null)
  const [entered, enter] = useState(mode === 'demo'),
    [customizing, customize] = useState(false)
  const entry = customizing || (!entered && (!head?.state.profile || !skipEntry()))
  const start = useRef<[number, number] | null>(null)
  function go(t: Tab) {
    open(null)
    visit(null)
    setTab(t)
    show(true)
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        popup ||
        document.querySelector('dialog[open]') ||
        e.repeat ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        e.isComposing
      )
        return
      if ((e.target as HTMLElement)?.matches('input,textarea,select')) {
        if (e.key === 'Escape') (e.target as HTMLElement).blur()
        return
      }
      if (entry) {
        if (e.key === 'Escape' && customizing) customize(false)
        return
      }
      if (e.key.toLowerCase() === 'e') show((v) => !v)
      if (e.key === 'Escape') {
        if (!visible) show(true)
        else if (section) visit(null)
        else if (tab !== '物品栏') go('物品栏')
        else if (view) present()
        else show(false)
      }
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [popup, visible, tab, view, section, entry, customizing])
  if (!head) return <main className="loading">{error || '正在读取存档…'}</main>
  const s = view?.state ?? head.state,
    day = view?.day ?? now
  const shown = tabs.filter(
    (t) => (t !== '动物' || s.showAnimals) && (t !== '载具' || s.showVehicles),
  )
  const worn = s.items.filter((i) => Object.values(s.gear).includes(i.id))
  const title = mode === 'demo' && edition !== 'seed' ? '旧版演示档' : language[mode]
  return (
    <UIContext.Provider
      value={{
        s,
        day,
        past: !!view,
        seq: view?.seq ?? head.seq,
        open,
        go,
        customize: () => {
          open(null)
          customize(true)
        },
        moveItem: (i) => {
          go('物品栏')
          pick(i)
        },
        money: moneyFor(s.unit),
        detail: (i) => open({ type: 'detail', id: i.id }),
      }}
    >
      {entry ? (
        <Creator
          key={head.token}
          enter={() => {
            enter(true)
            customize(false)
            go('物品栏')
          }}
          editing={customizing}
        />
      ) : (
        <>
          <Backdrop />
          <main className="world">
            <div className="wrap">
              {visible ? (
                <div className="menu">
                  {view && (
                    <div className="rewind row">
                      正在回看 {day} · 只读
                      <button
                        className="btn"
                        onClick={() => {
                          present()
                          go('物品栏')
                        }}
                      >
                        返回现在
                      </button>
                    </div>
                  )}
                  <div className="menuBar">
                    <nav
                      aria-label="人物菜单"
                      style={rimStyle}
                      className={rimStyle ? 'suppliedRim' : undefined}
                    >
                      {shown.map((t) => (
                        <button
                          key={t}
                          aria-label={t}
                          data-tab-name={t}
                          className={'tab' + (tab === t ? ' selected' : '')}
                          aria-current={tab === t ? 'page' : undefined}
                          onClick={() => go(t)}
                        >
                          <span className="tabHint" aria-hidden="true">
                            {t}
                          </span>
                          <TabArt index={tabs.indexOf(t)} profile={s.profile} gear={worn} />
                        </button>
                      ))}
                    </nav>
                    <div className="saveInfo">
                      <span>{formatDate(day)}</span>
                      <button aria-label={title} onClick={() => open({ type: 'switch' })}>
                        {title}
                        <Icon name="down" size={18} color="#ffdd99" />
                      </button>
                      <button
                        className="collapseMenu"
                        aria-label="收起面板"
                        data-help="收起面板 (E)"
                        onClick={() => show(false)}
                      >
                        <Icon name="close" color="#fff2be" size={24} />
                      </button>
                    </div>
                  </div>
                  <div
                    className="timber board"
                    style={panelStyle}
                    onTouchStart={(e) => {
                      start.current = (e.target as HTMLElement).closest(
                        'input,select,textarea,.scroll,.grid,.dresserTabs',
                      )
                        ? null
                        : [e.touches[0].clientX, e.touches[0].clientY]
                    }}
                    onTouchEnd={(e) => {
                      if (!start.current) return
                      const dx = e.changedTouches[0].clientX - start.current[0],
                        dy = e.changedTouches[0].clientY - start.current[1]
                      if (Math.abs(dx) > 72 && Math.abs(dx) > Math.abs(dy) * 2)
                        go(
                          shown[
                            (shown.indexOf(tab) + (dx < 0 ? 1 : shown.length - 1)) % shown.length
                          ],
                        )
                    }}
                  >
                    {section && (
                      <button className="sectionBack" onClick={() => visit(null)}>
                        <Icon name="left" />
                        设置
                      </button>
                    )}
                    {tab === '物品栏' || section === '历史图鉴' ? (
                      <Inventory
                        picked={moving}
                        clear={() => pick(null)}
                        key={tab + (view?.seq ?? 'live')}
                        history={section === '历史图鉴'}
                      />
                    ) : (
                      <div
                        className="paper page"
                        key={tab + (section ?? '')}
                        aria-label={section ?? tab}
                      >
                        {tab === '设置' && !section && <Preferences visit={visit} />}
                        {section === '角色资料' && <Character />}
                        {section === '人生演变' && <Timeline />}
                        {section === '数据统计' && (
                          <>
                            <p className="counters">
                              技能 {s.skills.length} · 好友 {s.people.length} · 已完成成就{' '}
                              {s.achievements.filter((a) => a.completed).length} /{' '}
                              {s.achievements.length}
                            </p>
                            <Assets />
                          </>
                        )}
                        {(tab === '动物' || tab === '特殊物品与能力' || tab === '载具') && (
                          <Records group={tab} />
                        )}
                        {tab === '地图' && <CityBook />}
                        {tab === '衣柜' && <Wardrobe />}
                        {(tab === '技能' || tab === '社交' || tab === '成就') && (
                          <Journal tab={tab} />
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="collapsed">
                  <button className="btn" onClick={() => show(true)}>
                    <Icon name="bag" size={32} />
                    打开人物面板 <kbd>E</kbd>
                  </button>
                </div>
              )}
            </div>
          </main>
        </>
      )}
      {!popup && <Notice />}
      {popup?.type === 'city' && <CityEditor entry={popup.entry} />}
      {popup?.type === 'record' && <RecordEditor entry={popup.entry} />}
      {popup?.type === 'journal' && <EntryEditor entry={popup.entry} />}
      {popup?.type === 'looks' && <Looks />}
      {popup?.type === 'character' && <CharacterForm />}
      {popup?.type === 'slot' && <SlotPicker slot={popup.slot} />}
      {popup?.type === 'sort' && <Order />}
      {popup?.type === 'money' && <MoneyForm />}
      {popup?.type === 'archive' && <MarkForm />}
      {popup?.type === 'settings' && <Settings />}
      {popup?.type === 'switch' && <Switcher />}
      {popup?.type === 'edit' && <ItemForm source={popup.item} />}
      {popup?.type === 'detail' && s.items.some((i) => i.id === popup.id) && (
        <Detail i={s.items.find((i) => i.id === popup.id)!} />
      )}
    </UIContext.Provider>
  )
}
