import { tools, outline, shade, type Context } from './pixels'
import type { IconName } from '../domain/model'

export type Glyph =
  | IconName
  | 'star'
  | 'person'
  | 'chest'
  | 'money'
  | 'calendar'
  | 'pin'
  | 'leaf'
  | 'sun'
  | 'settings'
  | 'save'
  | 'search'
  | 'sort'
  | 'heart'
  | 'hanger'
  | 'clock'
  | 'check'
  | 'archive'
  | 'plus'
  | 'close'
  | 'down'
  | 'left'
  | 'right'
  | 'swap'
export function drawIcon(ctx: Context, key: Glyph, c: string) {
  const { r, dot, oval: o, round: b, line: l } = tools(ctx)
  const ink = '#39283a',
    dark = shade(c, -0.54),
    mid = shade(c, -0.28),
    hi = shade(c, 0.48),
    white = '#fff6d8',
    gold = '#ffbd37',
    brown = '#853f23',
    blue = '#68bde3',
    metal = '#adaec1'
  function tile(x: number, y: number, w: number, h: number, a = c) {
    b(x, y, w, h, shade(a, -0.44))
    b(x, y, w - 1, h - 2, a)
    r(x + 1, y, w - 3, 1, shade(a, 0.54))
    r(x, y + 1, 1, h - 3, shade(a, 0.27))
  }
  function ball(x: number, y: number, w: number, h: number, a = c) {
    o(x, y, w, h, shade(a, -0.45))
    o(x, y, w - 1, h - 2, a)
    r(x + 2, y + 1, Math.max(1, w / 3), 1, shade(a, 0.56))
  }
  function screen(x: number, y: number, w: number, h: number) {
    r(x, y, w, h, dark)
    r(x + 1, y + 1, w - 2, h - 2, c)
    r(x + 1, y + 1, w - 2, 2, hi)
    l(x + 1, y + h - 5, x + 4, y + 1, white)
    l(x + 3, y + h - 4, x + 6, y + 1, hi)
  }
  function leaf(x: number, y: number, a: string) {
    o(x, y, 6, 4, a)
    r(x + 1, y + 1, 3, 1, '#c3dc54')
    r(x + 5, y - 1, 1, 2, a)
  }
  function coin(x: number, y: number) {
    o(x, y, 11, 11, brown)
    o(x + 1, y, 9, 10, '#ef881e')
    o(x + 1, y, 8, 8, '#ffdb41')
    o(x + 3, y + 2, 5, 5, '#e68b13')
    r(x + 4, y + 3, 3, 4, '#ffed70')
    r(x + 2, y + 1, 3, 1, white)
    r(x + 1, y + 2, 1, 2, white)
  }
  switch (key) {
    case 'tablet':
      tile(4, 2, 16, 20, metal)
      screen(5, 3, 14, 17)
      r(10, 3, 4, 1, ink)
      r(11, 20, 2, 1, white)
      break
    case 'game':
      tile(2, 6, 20, 13, '#3b3349')
      tile(2, 6, 5, 13, blue)
      tile(17, 6, 5, 13, c)
      r(8, 8, 8, 8, '#7cbacd')
      l(8, 12, 12, 8, white)
      r(3, 10, 3, 1, ink)
      r(4, 9, 1, 3, ink)
      r(18, 13, 2, 2, ink)
      dot(20, 10, ink)
      break
    case 'keyboard':
      tile(2, 7, 20, 11)
      for (let y = 9; y <= 13; y += 2) for (let x = 3; x < 20; x += 3) r(x, y, 2, 1, white)
      r(8, 15, 8, 1, white)
      break
    case 'mouse':
      ball(6, 4, 12, 17)
      r(7, 10, 10, 1, dark)
      r(11, 4, 1, 6, dark)
      r(11, 6, 2, 3, ink)
      break
    case 'hanger':
      for (let i = 0; i < 5; i++) r(6 - i, 5 + i, 12 + 2 * i, 10, mid)
      for (const x of [2, 18]) {
        r(x, 10, 4, 9, c)
        r(x, 18, 4, 1, hi)
      }
      r(5, 10, 14, 3, dark)
      tile(6, 5, 12, 16)
      r(8, 5, 8, 2, hi)
      b(9, 4, 6, 3, dark)
      r(10, 5, 4, 1, ink)
      for (const y of [11, 14, 17]) r(7, y, 11, 1, hi)
      break
    case 'archive':
      tile(4, 4, 15, 17, dark)
      tile(6, 4, 14, 16, white)
      r(7, 18, 12, 1, '#e3a95f')
      tile(4, 3, 16, 14)
      r(6, 4, 1, 12, dark)
      r(10, 6, 7, 4, white)
      r(11, 7, 5, 1, brown)
      r(14, 15, 2, 6, '#db4332')
      break
    case 'mug':
      b(15, 9, 7, 8, dark)
      b(16, 10, 5, 6, c)
      ctx.clearRect(17, 11, 3, 4)
      tile(4, 8, 13, 12)
      r(5, 9, 11, 2, brown)
      r(6, 12, 2, 5, hi)
      r(10, 14, 4, 2, white)
      r(11, 13, 2, 4, white)
      l(9, 3, 8, 6, white)
      r(13, 4, 1, 2, white)
      break
    case 'bottle':
      tile(9, 2, 6, 6, metal)
      tile(7, 6, 10, 16)
      r(7, 11, 10, 6, white)
      r(8, 13, 8, 2, hi)
      r(9, 8, 1, 12, '#ffffff99')
      break
    case 'plant':
    case 'flower':
      r(11, 6, 2, 13, '#528339')
      leaf(5, 9, '#428839')
      leaf(13, 7, '#6ca533')
      leaf(13, 12, '#45993b')
      if (key === 'plant') {
        leaf(8, 3, '#64a837')
        tile(7, 15, 10, 7)
        tile(6, 14, 12, 4, hi)
      } else {
        o(7, 2, 9, 8, c)
        o(5, 4, 12, 4, c)
        o(10, 5, 4, 4, gold)
      }
      break
    case 'guitar':
      l(8, 14, 18, 3, brown, 3)
      l(10, 14, 19, 4, gold)
      tile(16, 2, 5, 5)
      ball(7, 9, 8, 8)
      ball(3, 12, 10, 10)
      o(8, 12, 4, 4, ink)
      l(5, 16, 8, 19, brown)
      break
    case 'bear':
      for (const x of [4, 14]) {
        ball(x, 3, 6, 6)
        ball(x - 1, 12, 7, 6)
        ball(x, 16, 6, 6)
      }
      ball(7, 11, 10, 10)
      o(9, 14, 6, 5, hi)
      ball(5, 4, 14, 10)
      o(9, 9, 6, 4, hi)
      r(8, 8, 1, 2, ink)
      r(15, 8, 1, 2, ink)
      r(11, 10, 2, 1, ink)
      r(9, 13, 6, 2, '#d74140')
      break
    case 'letter':
      tile(2, 6, 20, 13, white)
      l(2, 7, 12, 14, brown)
      l(21, 7, 12, 14, brown)
      o(10, 11, 5, 5, c)
      break
    case 'heart':
      ball(4, 6, 10, 12)
      ball(10, 6, 10, 12)
      o(7, 12, 10, 8, c)
      r(7, 8, 2, 3, white)
      r(10, 19, 4, 2, c)
      r(11, 21, 2, 1, dark)
      break
    case 'key':
      l(5, 17, 14, 8, c, 3)
      r(4, 17, 6, 4, c)
      r(8, 14, 4, 3, c)
      ball(12, 3, 9, 9, c)
      ctx.clearRect(15, 6, 3, 3)
      break
    case 'crystal':
      for (let i = 0; i < 14; i++) {
        const w = i < 5 ? 6 + i : 10 - (i - 4)
        r(12 - w, 6 + i, w * 2, 1, i < 5 ? hi : mid)
        r(12 - w / 2, 6 + i, w, 1, c)
      }
      l(3, 10, 20, 10, dark)
      l(7, 10, 11, 18, hi)
      l(7, 10, 10, 6, white, 2)
      break
    case 'box':
    case 'chest':
      tile(3, 6, 18, 15)
      for (const x of [5, 16]) r(x, 6, 2, 14, gold)
      b(3, 5, 18, 8, brown)
      b(3, 5, 18, 6, c)
      r(5, 6, 14, 1, hi)
      r(3, 11, 18, 1, ink)
      for (const x of [4, 17]) r(x, 6, 2, 5, gold)
      b(9, 10, 6, 6, brown)
      r(10, 10, 4, 5, gold)
      r(11, 12, 2, 2, ink)
      break
    case 'umbrella':
      r(11, 3, 2, 17, brown)
      b(8, 18, 5, 4, brown)
      r(8, 17, 1, 3, brown)
      o(3, 5, 18, 15, c)
      ctx.clearRect(2, 13, 20, 4)
      r(11, 13, 2, 4, brown)
      b(8, 5, 8, 8, hi)
      break
    case 'money':
    case 'coin':
      if (key === 'money') for (let i = 0; i < 4; i++) tile(3, 16 - i * 3, 11, 5, gold)
      else {
        ball(4, 4, 11, 11)
        o(6, 6, 7, 7, hi)
      }
      coin(10, 10)
      break
    case 'pencil':
      l(5, 16, 16, 5, brown, 4)
      l(6, 15, 16, 5, c, 3)
      l(7, 14, 16, 5, white)
      l(15, 5, 17, 3, '#df6353', 4)
      l(14, 6, 17, 9, white, 2)
      r(4, 16, 4, 4, white)
      r(3, 19, 2, 2, ink)
      break
    case 'cake':
      tile(4, 12, 16, 8, '#ef9184')
      r(4, 15, 16, 2, white)
      tile(6, 9, 12, 5, white)
      r(11, 6, 2, 4, c)
      o(10, 3, 4, 4, gold)
      break
    case 'ticket':
      tile(2, 7, 20, 11, c)
      r(4, 9, 10, 2, white)
      r(4, 13, 7, 1, dark)
      for (let y = 8; y < 17; y += 2) dot(16, y, ink)
      break
    case 'ball':
      ball(4, 4, 16, 16)
      r(4, 11, 16, 1, dark)
      r(11, 4, 1, 16, dark)
      l(5, 8, 8, 11, dark)
      l(8, 11, 5, 15, dark)
      l(18, 8, 15, 11, dark)
      l(15, 11, 18, 15, dark)
      break
    case 'person':
      b(5, 15, 14, 6, '#40856b')
      r(10, 14, 4, 4, '#ffb576')
      b(6, 6, 12, 10, '#ffc488')
      b(5, 4, 14, 6, c)
      r(8, 3, 8, 4, c)
      r(6, 8, 2, 5, c)
      r(16, 8, 2, 4, c)
      r(8, 5, 7, 1, hi)
      for (const x of [9, 14]) r(x, 11, 1, 2, ink)
      break
    case 'calendar':
      tile(4, 5, 16, 16, white)
      r(4, 5, 16, 5, c)
      for (const x of [7, 15]) r(x, 3, 2, 5, ink)
      for (const x of [7, 11, 15]) for (const y of [12, 16]) r(x, y, 2, 2, x === 11 ? c : brown)
      break
    case 'pin':
      ball(5, 3, 14, 14)
      o(9, 7, 6, 6, white)
      l(8, 14, 11, 19, c, 2)
      l(14, 14, 11, 19, c, 2)
      r(10, 14, 4, 4, c)
      break
    case 'leaf':
      l(11, 19, 13, 9, '#308448', 2)
      leaf(5, 9, '#67ad3e')
      leaf(13, 6, '#80bc3d')
      leaf(13, 5, '#77ad32')
      break
    case 'star':
      for (const [y, x, w] of [
        [2, 11, 2],
        [4, 10, 4],
        [6, 9, 6],
        [8, 2, 20],
        [10, 4, 16],
        [12, 6, 12],
        [14, 6, 12],
        [16, 5, 14],
        [18, 5, 5],
        [18, 14, 5],
        [20, 4, 3],
        [20, 17, 3],
      ])
        r(x, y, w, 2, y > 13 ? '#ff9d18' : '#ffdb38')
      r(8, 10, 7, 5, '#ffdc37')
      r(6, 9, 6, 1, white)
      r(11, 6, 1, 4, white)
      break
    case 'sun':
    case 'settings':
    case 'clock': {
      const gear = key === 'settings',
        clock = key === 'clock'
      if (!clock)
        for (let i = 0; i < 8; i++)
          r(10 + Math.cos((i * Math.PI) / 4) * 8, 10 + Math.sin((i * Math.PI) / 4) * 8, 4, 4, c)
      ball(4, 4, 16, 16, c)
      if (gear) {
        o(8, 8, 8, 8, dark)
        o(9, 10, 6, 6, white)
      }
      if (clock) {
        o(6, 6, 12, 12, white)
        r(11, 7, 2, 6, ink)
        l(12, 12, 15, 14, ink)
      }
      break
    }
    case 'save':
      tile(4, 3, 16, 18, c)
      r(7, 3, 9, 6, metal)
      r(12, 3, 3, 5, ink)
      r(7, 12, 10, 8, white)
      r(9, 14, 6, 1, '#bf8859')
      r(9, 17, 6, 1, '#bf8859')
      break
    case 'search':
      l(13, 13, 19, 19, ink, 3)
      l(15, 15, 19, 19, c)
      o(3, 3, 14, 14, ink)
      o(5, 5, 10, 10, '#ffe6ab')
      l(6, 10, 10, 6, white, 2)
      break
    case 'sort':
    case 'swap':
      for (const x of [6, 15]) {
        r(x, 5, 3, 14, c)
        const y = x === 6 ? 4 : 17
        l(x - 3, 21 - y < 10 ? 14 : 7, x, y, c, 3)
        l(x + 3, 21 - y < 10 ? 14 : 7, x, y, c, 3)
      }
      return
    case 'check':
      l(3, 12, 9, 17, c, 3)
      l(9, 17, 19, 5, c, 3)
      break
    case 'plus':
      r(10, 3, 4, 18, c)
      r(3, 10, 18, 4, c)
      return
    case 'close':
      l(5, 5, 16, 16, c, 3)
      l(5, 16, 16, 5, c, 3)
      return
    case 'down':
      for (let i = 0; i < 6; i++) r(5 + i, 9 + i, 14 - 2 * i, 1, c)
      return
    case 'left':
    case 'right':
      for (let i = 0; i < 6; i++) r(key === 'left' ? 14 - i : 8 + i, 5 + i, 2, 14 - 2 * i, c)
      return
  }
  outline(ctx)
}
