import { Inline } from './QuickEdit'
import { shortDay } from '../domain/dates'
import { DateField } from './DateField'
import { useState } from 'react'
import art from 'virtual:local-art'
import { Tile, Icon } from '../art/Canvas'
import { id, type City, type Media } from '../domain/model'
import { commit } from '../data/store'
import { ImageRef, Modal, Photos, Upload, useUI } from './common'
import { AddButton } from './Records'

// The preset is a map, not a claim that the player visited the city.
const qingdao: City = {
  id: 'qingdao',
  name: '青岛',
  region: '中国 · 山东',
  visits: [],
  note: '',
  photos: [],
}
function hasMap(c: City) {
  return !!(c.map || (c.id === qingdao.id && art.qingdao))
}
function MapImage({ city, draft }: { city: City; draft?: Media[] }) {
  if (city.map) return <ImageRef key={city.map} id={city.map} draft={draft} />
  if (city.id === qingdao.id && art.qingdao) return <img alt="青岛像素地图" src={art.qingdao} />
  return <Tile name="atlas" />
}
function LastVisit({ city }: { city: City }) {
  const { s, day, past } = useUI()
  const last = city.visits.reduce<City['visits'][number] | undefined>(
    (latest, v) => (!latest || v.start > latest.start ? v : latest),
    undefined,
  )
  if (past && !last) return <span />
  return (
    <div className="lastVisit">
      <Inline
        single
        required
        kind="date"
        latest={last?.end || day}
        label={city.name + '上次到访'}
        initial={last?.start ?? ''}
        save={(start) => {
          const visits = last
            ? city.visits.map((v) => (v === last ? { ...v, start } : v))
            : [{ start, end: '', purpose: '' }]
          const updated = { ...city, visits }
          const cities = s.cities.some((c) => c.id === city.id)
            ? s.cities.map((c) => (c.id === city.id ? updated : c))
            : [...s.cities, updated]
          return commit('上次到访 · ' + city.name, { cities })
        }}
      >
        {last ? shortDay(last.start) : '上次到访'}
      </Inline>
    </div>
  )
}
export function CityBook() {
  const { s, open, past } = useUI()
  const cities = [
    s.cities.find((c) => c.id === qingdao.id) ?? qingdao,
    ...s.cities.filter((c) => c.id !== qingdao.id),
  ]
  const show = (entry: City) => open({ type: 'city', entry })
  return (
    <div className="records cityBook">
      <div className="cityList">
        {cities.map((c) => (
          <div className="cityRow" key={c.id}>
            <button className="cityOpen" aria-label={c.name} onClick={() => show(c)}>
              <div className="cityArt">
                <MapImage city={c} />
              </div>
              <div className="cityTitle">
                {c.name}
                {!!c.visits.length && <small>到访 {c.visits.length} 次</small>}
              </div>
            </button>
            <LastVisit city={c} />
            <button aria-label={'查看' + c.name + '详情'} onClick={() => show(c)}>
              <Icon name="right" size={22} />
            </button>
          </div>
        ))}
      </div>
      {!past && (
        <AddButton
          label="添加城市"
          action={() => show({ id: id(), name: '', region: '', visits: [], note: '', photos: [] })}
        />
      )}
    </div>
  )
}
export function CityEditor({ entry }: { entry: City }) {
  const { s, past, day, open } = useUI()
  const [city, set] = useState(entry),
    [draft, queue] = useState<Media[]>([]),
    [uploads, count] = useState(0),
    [large, zoom] = useState(false),
    [confirm, ask] = useState(false)
  const exists = s.cities.some((c) => c.id === entry.id),
    preset = entry.id === qingdao.id
  const patch = (fields: Partial<City>) => set((old) => ({ ...old, ...fields }))
  const track = (busy: boolean) => count((n) => n + (busy ? 1 : -1))
  async function save(remove = false) {
    if (past || uploads) return
    const cities = remove
      ? s.cities.filter((c) => c.id !== entry.id)
      : exists
        ? s.cities.map((c) => (c.id === city.id ? city : c))
        : [...s.cities, city]
    const media = remove ? [] : draft.filter((m) => city.map === m.id || city.photos.includes(m.id))
    if (
      await commit(
        (remove ? '清除城市记录' : '保存城市') + ' · ' + (remove ? entry.name : city.name),
        { cities },
        media,
      )
    )
      open(null)
  }
  return (
    <Modal wide title={entry.name || '添加城市'}>
      <form
        className="stack cityDetail"
        onSubmit={(e) => {
          e.preventDefault()
          if (city.name.trim()) void save()
        }}
      >
        <div className={'cityIntro' + (large ? ' expanded' : '')}>
          <div className="stack">
            <button
              type="button"
              className="cityArt"
              disabled={!hasMap(city)}
              aria-label={large ? '收起地图' : '展开地图'}
              onClick={() => zoom(!large)}
            >
              <MapImage city={city} draft={draft} />
            </button>
            {!past && (
              <div className="actions">
                <Upload
                  onBusy={track}
                  map
                  label="上传地图"
                  onFile={(ms) => {
                    if (ms.length) {
                      queue((old) => [...old, ms[0]])
                      patch({ map: ms[0].id })
                      zoom(false)
                    }
                  }}
                />
                {city.map && (
                  <button
                    type="button"
                    className="btn"
                    onClick={() => {
                      patch({ map: undefined })
                      zoom(false)
                    }}
                  >
                    {preset ? '恢复原图' : '移除地图'}
                  </button>
                )}
              </div>
            )}
          </div>
          <div className="stack">
            <label>
              城市名称
              <input
                required
                readOnly={preset || past}
                value={city.name}
                maxLength={100}
                onChange={(e) => patch({ name: e.target.value })}
              />
            </label>
            <label>
              国家或地区
              <input
                readOnly={past}
                value={city.region}
                maxLength={100}
                onChange={(e) => patch({ region: e.target.value })}
              />
            </label>
            <label>
              城市印象
              <textarea
                aria-label="城市印象"
                readOnly={past}
                value={city.note}
                maxLength={5000}
                onChange={(e) => patch({ note: e.target.value })}
              />
            </label>
          </div>
        </div>
        <div className="row">
          <h3>到访记录</h3>
          {!past && (
            <button
              className="btn"
              type="button"
              onClick={() =>
                patch({ visits: [...city.visits, { start: day, end: '', purpose: '' }] })
              }
            >
              添加到访
            </button>
          )}
        </div>
        {city.visits.map((visit, k) => {
          const update = (fields: Partial<typeof visit>) =>
            patch({
              visits: city.visits.map((v, index) => (k === index ? { ...v, ...fields } : v)),
            })
          return (
            <div key={k} className="visitFields">
              <label>
                到达日期
                <DateField
                  required
                  max={day}
                  readOnly={past}
                  value={visit.start}
                  onChange={(start) => update({ start })}
                />
              </label>
              <label>
                离开日期
                <DateField
                  min={visit.start || undefined}
                  max={day}
                  readOnly={past}
                  value={visit.end}
                  onChange={(iso) => update({ end: iso })}
                />
              </label>
              <label>
                到访目的
                <input
                  maxLength={100}
                  readOnly={past}
                  value={visit.purpose}
                  onChange={(e) => update({ purpose: e.target.value })}
                />
              </label>
              {!past && (
                <button
                  className="btn"
                  type="button"
                  onClick={() => patch({ visits: city.visits.filter((_, i) => i !== k) })}
                >
                  移除
                </button>
              )}
            </div>
          )
        })}
        <div className="row">
          <h3>旅行照片</h3>
          {!past && (
            <Upload
              onBusy={track}
              onFile={(ms) => {
                queue((old) => [...old, ...ms])
                set((old) => ({ ...old, photos: [...old.photos, ...ms.map((m) => m.id)] }))
              }}
            />
          )}
        </div>
        <Photos
          ids={city.photos}
          draft={draft}
          remove={
            past ? undefined : (key) => patch({ photos: city.photos.filter((id) => id !== key) })
          }
        />
        {!past && (
          <footer className="actions">
            <button className="btn green" disabled={!city.name.trim() || !!uploads}>
              保存城市
            </button>
            {exists && (
              <button
                className="btn red"
                disabled={!!uploads}
                type="button"
                onClick={() => (confirm ? save(true) : ask(true))}
              >
                {confirm ? '确认清除' : preset ? '清除记录' : '删除城市'}
              </button>
            )}
          </footer>
        )}
      </form>
    </Modal>
  )
}
