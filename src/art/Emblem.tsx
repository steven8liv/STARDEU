import art from 'virtual:local-art'
import { useLayoutEffect, useRef } from 'react'
import type { LifeRecord } from '../domain/model'
import { tools, type Context } from './pixels'
import { inks, motifs } from '../../newchange/art'
import { stamp } from './sprites'
type Mark =
  | LifeRecord['symbol']
  | 'gift'
  | 'chat'
  | 'house'
  | 'tree'
  | 'spirit'
  | 'dresser'
  | 'heart'
  | 'seed'
  | 'add'
  | 'star'
const colors = {
  k: '#441f28',
  r: '#bf2b17',
  p: '#f45235',
  b: '#975217',
  t: '#d98024',
  y: '#ffc332',
  w: '#fff3b9',
  u: '#78cfeb',
  f: '#f5c57e',
  g: '#278541',
  l: '#83db45',
  v: '#077877',
  h: '#18dfb2',
  s: '#b26a40',
  a: '#37467a',
  d: '#6b2020',
}
const patterns: Partial<Record<Mark, string[]>> = {
  seed: [
    '....kkkkkkkk....',
    '...kwwwwwwwfk...',
    '...kfffffffsk...',
    '....ksbbbbbk....',
    '...kwwfffffsk...',
    '..kwwfffkkffsk..',
    '..kwffkkggkfsk..',
    '.kwffkglgggkfsk.',
    '.kwkkggggkkkkfk.',
    '.kfggkkkkyykfsk.',
    '.kfffbkyyykffsk.',
    '.ksfffkywwkffbk.',
    '..ksfffkykffbk..',
    '..kbffffkffssk..',
    '...kbssssssbk...',
    '....kkkkkkkk....',
  ],
  heart: [
    '.kkk.kkk.',
    'kpppkpppk',
    'kpwpppprk',
    'kpppprrrk',
    '.kprrrrk.',
    '..krrrk..',
    '...krk...',
    '....k....',
  ],
  chat: [
    '..kkkkkkkk..',
    '.kwwwwwwwwk.',
    'kwuuuuuuuuwk',
    'kwuuaaauuuwk',
    'kwuuuuuuuuwk',
    'kwuaaaaauuwk',
    'kwuuuuuuuuwk',
    '.kwwwwwwwwk.',
    '..kkkwukkk..',
    '....kwk.....',
    '....kk......',
  ],
  gift: [
    '...kk..kk...',
    '..kprkkrpk..',
    '..krprprrk..',
    '.kkkkrrkkkk.',
    'kwwwwrrwwwwk',
    'kuuuurruuuuk',
    'kkkkkrrkkkkk',
    '.kwuurpuuwk.',
    '.kwuurpuuwk.',
    '.kuuurpuuuk.',
    '.kbuurpuubk.',
    '..kkkkkkkk..',
  ],
  spirit: [
    '.......k.......',
    '.....kkk.kkk...',
    '....kglkklgk...',
    '.....kkkkkk....',
    '.......k.......',
    '....kkkkkkk....',
    '...kllllllgk...',
    '..kllwlllllgk..',
    '..kllllkllklk..',
    '.kkglllkllklkk.',
    'k.kggllllllgk.k',
    '..kkgggggggkk..',
    '....kkkkkkk....',
    '.....k...k.....',
    '....kk...kk....',
  ],
  star: [
    '......kk......',
    '.....khhk.....',
    '.....khhk.....',
    '....khwwhk....',
    'kkkkkhhhhkkkkk',
    'kvhhhhhhhhhhvk',
    '.kvhhhhhhhhvk.',
    '..kvhhhhhhvk..',
    '...khhhhhhk...',
    '...khhvvhhk...',
    '..khhvkkvhhk..',
    '..khvk..kvhk..',
    '..kk......kk..',
  ],
  add: [
    '....kkk....',
    '...kttbk...',
    '...kttbk...',
    '.kkkttbkkk.',
    'kttttttttbk',
    'kssttttttbk',
    'kbbbttbbbbk',
    '.kkkttbkkk.',
    '...kttbk...',
    '...kbbbk...',
    '....kkk....',
  ],
}
export function emblem(ctx: Context, key: Mark, rank = 1) {
  if (key === 'dresser' || key === 'car') {
    stamp(ctx, motifs[key].rows, inks(key), 0, 0)
    return
  }
  const pattern = patterns[key]
  if (pattern) {
    stamp(
      ctx,
      pattern,
      colors,
      Math.floor((16 - pattern[0].length) / 2),
      Math.floor((16 - pattern.length) / 2),
    )
    return
  }
  const { round: b, r, line: l, dot, oval: o } = tools(ctx)
  const { k, w, y, t, g, u, v, a, f, p } = colors
  if (key === 'tree') {
    r(6, 9, 4, 6, k)
    r(7, 8, 2, 7, t)
    r(5, 15, 6, 1, k)
    for (const [x, z] of [
      [0, 5],
      [8, 5],
      [3, 1],
      [4, 4],
    ]) {
      o(x, z, 8, 7, k)
      o(x + 1, z + 1, 6, 5, g)
      r(x + 2, z + 1, 4, 2, '#afca32')
      dot(x + 3, z + 4, y)
    }
    return
  }
  if (key === 'house') {
    const roof = [a, p, g, '#9049ae'][rank - 1]
    const height = rank > 2 ? 9 : 7
    b(2, 15 - height, 12, height, k)
    r(3, 16 - height, 10, height - 2, f)
    r(10, 2, 3, 5, k)
    r(11, 3, 1, 4, t)
    for (let i = 0; i < 6; i++) {
      r(6 - i, 10 - height + i, 4 + i * 2, 2, k)
      r(7 - i, 10 - height + i, 2 + i * 2, 1, i === 1 ? y : roof)
    }
    r(6, 10, 4, 5, k)
    r(7, 11, 2, 4, t)
    dot(8, 12, w)
    if (rank >= 2) r(4, 10, 2, 2, u)
    if (rank >= 3) r(10, 10, 2, 2, u)
    if (rank === 4) r(7, 4, 2, 2, y)
    return
  }
  if (key === 'train') {
    const c = v
    b(2, 1, 12, 10, k)
    r(3, 2, 10, 7, c)
    r(4, 3, 8, 3, u)
    r(5, 3, 2, 2, w)
    b(0, 9, 16, 5, k)
    r(1, 10, 14, 3, c)
    r(2, 10, 3, 2, y)
    r(11, 10, 3, 2, y)
    r(6, 12, 4, 1, k)
    r(2, 13, 3, 3, k)
    r(11, 13, 3, 3, k)
    return
  }
  if (key === 'bike' || key === 'scooter') {
    for (const x of [0, 10]) {
      o(x, 9, 6, 6, k)
      o(x + 1, 10, 4, 4, u)
    }
    l(13, 12, 10, 4, k)
    r(9, 4, 4, 2, k)
    r(2, 6, 4, 2, k)
    l(3, 12, 5, 7, k)
    l(5, 7, 8, 12, k)
    l(7, 12, 11, 7, k)
    r(3, 11, 5, 1, p)
    r(4, 8, 8, 1, p)
    if (key === 'scooter') {
      b(0, 8, 8, 4, v)
      r(11, 4, 3, 2, y)
    }
    return
  }
  if (key === 'talent') {
    stamp(
      ctx,
      patterns.star!,
      1 === rank ? { ...colors, h: '#a64aff', v: '#69238c' } : colors,
      1,
      1,
    )
    return
  }
  if (key === 'passport' || key === 'license' || key === 'diploma') {
    if (key === 'passport') {
      b(2, 1, 12, 14, k)
      r(3, 2, 10, 12, a)
      r(4, 2, 1, 12, '#5178bc')
      r(6, 3, 6, 1, y)
      o(6, 6, 6, 6, y)
      o(7, 7, 4, 4, a)
      r(8, 6, 1, 6, y)
      r(6, 9, 6, 1, y)
    } else {
      b(0, 3, 16, 11, k)
      r(1, 4, 14, 9, key === 'license' ? u : f)
      r(2, 5, 12, 7, w)
      if (key === 'license') {
        b(3, 6, 4, 3, t)
        r(3, 9, 4, 2, a)
      } else {
        o(3, 7, 5, 5, p)
        r(4, 11, 3, 4, '#b12529')
        r(4, 8, 3, 2, y)
      }
      r(9, 6, 4, 1, a)
      r(9, 8, 3, 1, a)
      r(9, 10, 4, 1, a)
    }
    return
  }
  if (key === 'fish') {
    o(1, 5, 11, 8, k)
    o(2, 6, 9, 6, u)
    r(3, 8, 2, 2, k)
    l(10, 9, 15, 5, v)
    l(10, 9, 15, 13, v)
    r(14, 7, 2, 5, v)
    return
  }
  const coat = key === 'rabbit' ? w : key === 'dog' ? '#ca8145' : key === 'bird' ? y : '#ffab4b'
  if (key !== 'bird')
    for (const x of [2, 10]) {
      b(x, key === 'rabbit' ? 0 : 3, 4, 8, k)
      r(x + 1, key === 'rabbit' ? 1 : 4, 2, 5, coat)
    }
  b(1, 6, 14, 9, k)
  b(2, 7, 12, 7, coat)
  if (key === 'dog') {
    b(0, 5, 4, 7, k)
    b(12, 5, 4, 7, k)
    r(1, 6, 2, 5, t)
    r(13, 6, 2, 5, t)
  }
  for (const x of [5, 10]) r(x, 9, 1, 2, k)
  b(6, 11, 4, 3, key === 'bird' ? p : w)
  r(7, 11, 2, 1, k)
  if (key === 'bird') b(6, 3, 5, 4, p)
}
export function Emblem({ name, rank = 1 }: { name: Mark; rank?: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => {
    if (!ref.current) return
    const ctx = ref.current.getContext('2d')!
    ctx.clearRect(0, 0, 16, 16)
    emblem(ctx, name, rank)
  }, [name, rank])
  if (art[name])
    return <img draggable={false} src={art[name]} alt="" className={'emblem supplied ' + name} />
  return <canvas ref={ref} className={'emblem ' + name} width={16} height={16} aria-hidden="true" />
}
