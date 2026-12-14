import { describe, it, expect } from 'vitest'
import { initial } from '../src/domain/model'
import { age, apply, span, newItem, costs, totals, toggle, free } from '../src/domain/rules'
const day = '2026-12-14'
const item = {
  ...newItem(0, '2026-12-05'),
  name: '电脑',
  price: 10000,
  value: 8000,
  repair: 1000,
  qty: 2,
}
const state = apply(initial(), { items: [item] })
describe('日历和成本', () => {
  it('按含首日的本地日历天计算，生日当天更新', () => {
    expect(span('2024-02-28', '2024-03-01')).toBe(3)
    expect(age('2000-12-15', day)).toBe(25)
    expect(age('2000-12-14', day)).toBe(26)
  })
  it('整批计价，未使用时不产生除零结果', () => {
    expect(costs(item, state, day)).toMatchObject({
      daily: 1100,
      perUse: null,
      consumed: 3000,
      net: 11000,
    })
    expect(totals(state, day)).toMatchObject({ count: 2, purchase: 10000, all: 10000, value: 8000 })
  })
  it('卖出后冻结持有天数并只减一次回款', () => {
    const sale = {
      ...item,
      status: '已出售' as const,
      ended: '2026-12-09',
      proceeds: 5000,
      uses: 3,
    }
    const sold = apply(state, { items: [sale] })
    expect(costs(sale, sold, day)).toMatchObject({
      days: 5,
      daily: 1200,
      consumed: 6000,
      net: 6000,
      perUse: 2000,
    })
    expect(totals(sold, day)).toMatchObject({
      count: 0,
      purchase: 0,
      all: 10000,
      value: 0,
      sales: 5000,
    })
    expect(free(sold.items)).toBe(0)
    expect(state.items[0].ended).toBe('')
  })
  it('同一天覆盖穿搭，退役自动卸下', () => {
    const shirt = { ...item, wear: { slot: '上衣' as const, style: '短袖', color: '#ffee55' } }
    const a = apply(state, { items: [shirt] })
    const b = apply(a, toggle(a, '上衣', shirt.id))
    const record = { daily: { day, gear: b.gear, seq: 1 } }
    const c = apply(apply(b, record), record)
    expect(costs(shirt, c, day).wears).toBe(1)
    expect(apply(c, { items: [{ ...shirt, ended: day, status: '已退役' }] }).gear).toEqual({})
  })
})

import { assets, seasonDate, mastery, socialChecks } from '../src/domain/rules'
import { demo } from '../src/data/demo'
it('总资产只加持有估值，手动值允许为零且清空后恢复', () => {
  const s = apply(state, { funds: 9000 })
  expect(assets(s, day)).toBe(17000)
  const manual = apply(s, { assetOverride: 0 })
  expect(assets(manual, day)).toBe(0)
  const out = apply(manual, { items: [{ ...item, status: '已赠送', ended: day }] })
  expect(assets(apply(out, { assetOverride: null }), day)).toBe(9000)
})
it('按年份和实际月份映射四季，累计精通跨技能结算，社交按周和按日重置', () => {
  expect(seasonDate(day)).toBe('第26年冬季14日')
  expect(seasonDate('2026-03-01', '2006-12-18')).toBe('第20年春季1日')
  expect(seasonDate('2026-06-10')).toContain('夏季')
  expect(seasonDate('2026-11-30')).toContain('秋季')
  const s = apply(initial(), demo(day)[0].change)
  expect(s.items[0]).toMatchObject({ name: '防风草种子', qty: 15 })
  expect(
    mastery(apply(s, { skills: [...s.skills, { ...s.skills[0], id: 'other', level: 8 }] })),
  ).toEqual({ points: 13, level: 1, progress: 3 })
  const p = { ...s.people[0], gifts: [day, ''] as [string, string], talked: day }
  expect(socialChecks(p, day)).toEqual([true, false, true])
  expect(socialChecks(p, '2026-12-19')).toEqual([true, false, false])
  expect(socialChecks(p, '2026-12-20')).toEqual([false, false, false])
})

import { birthLimit, dateError, parseDay, shortDay } from '../src/domain/dates'
describe('日期输入', () => {
  it('一至两位年限于 1927–2026，四位年份可用于保修', () => {
    for (const [text, iso] of [
      ['06/05/16', '2006-05-16'],
      ['6/5/16', '2006-05-16'],
      ['99/11/2', '1999-11-02'],
      ['27/1/1', '1927-01-01'],
      ['26/12/31', '2026-12-31'],
      ['0/2/29', '2000-02-29'],
      ['2030-03-01', '2030-03-01'],
    ]) {
      expect(parseDay(text)).toBe(iso)
      expect(parseDay(shortDay(iso))).toBe(iso)
    }
  })
  it('拒绝越界、未来生日和不存在的日历日期', () => {
    for (const s of [
      '1926/12/31',
      '2027/1/1',
      '99/2/29',
      '24/13/9',
      '24/11/31',
      '03/0/1',
      '3/1',
      'xyz',
    ])
      expect(dateError(s, undefined, birthLimit('2026-12-15'))).not.toBe('')
    expect(dateError('2027/1/1')).toBe('')
    expect(dateError('2026/12/16', undefined, '2026-12-15')).not.toBe('')
  })
})
