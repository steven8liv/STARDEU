import { type Profile, hairStyles } from '../domain/model'
import { stamp } from './sprites'
import { shade, tools, type Context } from './pixels'

// Back layers stay behind clothing. Each silhouette shares the same hairline
// and four fringe shapes, so hats can be placed at a fixed brow anchor.
export function hairLayer(ctx: Context, p: Profile, back: boolean, turn = false) {
  const n = hairStyles.indexOf(p.hair) - 6
  if (n < 0) return
  const shape = Math.floor(n / 4),
    fringe = n % 4
  const { round: b, r, dot } = tools(ctx)
  const color = p.hairColor,
    ink = shade(color, -0.78),
    shadow = shade(color, -0.42),
    glow = shade(color, 0.22)
  const palette = { k: ink, d: shadow, h: color, w: glow }
  function lock(x: number, y: number, w: number, h: number) {
    b(x, y, w, h, ink)
    b(x + 1, y + 1, w - 2, h - 2, shadow)
    r(x + 1, y + 2, Math.max(1, w - 3), Math.max(1, h - 5), color)
    dot(x + 1, y + 2, glow)
  }
  if (back) {
    if ([1, 2, 3, 8, 10, 13].includes(shape)) {
      const len = [0, 10, 14, 20, 0, 0, 0, 0, 18, 0, 16, 0, 0, 12][shape]
      lock(3, 4, 14, len)
      if (shape === 8 || shape === 10)
        for (const x of [2, 14]) for (let y = 8; y < len; y += 4) lock(x, y, 4, 6)
    }
    if (shape === 4 || shape === 16) {
      lock(shape === 4 ? 3 : 1, shape === 4 ? 11 : 5, 5, 12)
      r(3, 12, 3, 2, '#bc3645')
    }
    if (shape === 5 || shape === 14)
      for (const x of shape === 14 ? [14] : [2, 14]) {
        for (let k = 0; k < 4; k++) lock(x + (k % 2), 9 + k * 3, 4, 5)
        r(x, 21, 4, 1, '#e49f2a')
      }
    if (shape === 6 || shape === 9)
      lock(shape === 6 ? 4 : 7, shape === 6 ? 1 : 0, shape === 6 ? 8 : 7, 7)
    if (shape === 7 || shape === 8)
      for (const [x, y] of [
        [2, 6],
        [3, 3],
        [6, 2],
        [10, 2],
        [13, 4],
        [14, 7],
      ])
        lock(x, y, 5, 6)
    if (shape === 11 || shape === 15)
      for (const x of [0, 15]) lock(x, shape === 11 ? 5 : 10, 5, shape === 11 ? 13 : 6)
    if (shape === 12)
      for (const x of [4, 7, 10, 13]) {
        r(x, 3 + (x % 3), 3, 4, ink)
        r(x + 1, 4 + (x % 3), 1, 3, color)
      }
    if (shape === 0) lock(5, 2, 9, 6)
    return
  }
  stamp(
    ctx,
    ['...kkkkkk...', '..kdhhhwdk..', '.kdhhhhwhdk.', 'kdwhhhdhhhdk', 'khhhdhhhhhdk'],
    palette,
    4,
    3,
  )
  if (turn) return
  const bangs = [
    ['khhdhhhhhhdk', 'khdkddhhhhdk', 'kd....kkdhhk', 'k........kdk'],
    ['khhhhdhhhdhk', 'khdhhdhhhdhk', 'kddkddkddkdk', 'kd........dk'],
    ['khhhdkkdhhhk', 'khdkk..kkdhk', 'kdk......kdk', 'kd........dk'],
    ['khhhhdhhhhdk', 'khhhdkkdhhdk', 'khdk....kddk', 'kd........dk'],
  ]
  stamp(ctx, bangs[fringe], palette, 4, 8)
  if ([1, 2, 3, 8, 10, 13].includes(shape))
    for (const x of [4, 14]) {
      const len = shape === 3 ? 12 : shape === 13 ? 6 : shape === 1 ? 4 : 8
      r(x, 9, 2, len, shadow)
      r(x, 9, 1, len - 1, color)
      dot(x, 11, glow)
    }
}
export function shirtPattern(ctx: Context, index: number, color: string) {
  const motif = Math.floor(index / 8)
  const { r, dot, line: l } = tools(ctx)
  const light = shade(color, 0.6),
    dark = shade(color, -0.6),
    white = '#ffecbb',
    yellow = '#ffbb24'
  if (motif === 0) return
  switch (motif) {
    case 1:
      for (const y of [18, 20]) r(6, y, 8, 1, white)
      break
    case 2:
      r(9, 17, 2, 5, dark)
      for (const y of [18, 20]) dot(9, y, yellow)
      break
    case 3:
      for (const x of [7, 12]) r(x, 16, 1, 6, dark)
      r(7, 19, 6, 3, dark)
      dot(9, 19, yellow)
      break
    case 4:
      l(6, 16, 10, 20, white)
      l(10, 20, 13, 17, white)
      break
    case 5:
      r(8, 18, 4, 3, light)
      r(9, 17, 2, 5, white)
      r(9, 18, 2, 2, yellow)
      break
    case 6:
      for (const x of [7, 9, 11, 13]) r(x, 17, 1, 5, light)
      break
    case 7:
      r(6, 16, 8, 2, dark)
      r(8, 18, 1, 2, white)
      r(11, 18, 1, 2, white)
      r(8, 21, 4, 1, light)
      break
    case 8:
      r(7, 18, 2, 2, white)
      r(11, 18, 2, 2, white)
      r(8, 20, 4, 1, dark)
      break
    case 9:
      r(6, 20, 8, 2, dark)
      r(8, 20, 4, 1, yellow)
      dot(9, 21, yellow)
      break
    case 10:
      for (const x of [7, 11]) r(x, 17, 1, 5, dark)
      for (const y of [18, 20]) r(6, y, 8, 1, light)
      break
    case 11:
      l(7, 16, 13, 21, white)
      l(6, 16, 12, 21, dark)
      break
    case 12:
      r(8, 18, 4, 2, dark)
      r(9, 20, 2, 1, dark)
      r(9, 18, 2, 1, white)
      break
    case 13:
      r(6, 17, 8, 1, white)
      r(7, 20, 6, 1, yellow)
      r(9, 18, 2, 2, dark)
      break
  }
}
export function accessoryLayer(ctx: Context, n: number) {
  if (n < 4) return
  const c = [
    '#ffd13e',
    '#dc3951',
    '#388eb6',
    '#67ae48',
    '#b15eb3',
    '#eee6bc',
    '#64432f',
    '#282338',
    '#f38742',
  ][(n - 4) % 9]
  const { r, dot, round: b } = tools(ctx)
  const ink = shade(c, -0.65)
  if (n < 13) {
    b(12, 5, 6, 5, ink)
    r(13, 6, 4, 3, c)
    r(14, 7, 2, 1, '#fff7ac')
    dot(16, 10, ink)
  } else if (n < 22) {
    r(5, 10, 10, 1, ink)
    for (const x of [6, 10]) {
      b(x, 10, 4, 4, ink)
      r(x + 1, 11, 2, 2, c)
      dot(x + 1, 11, '#fff4ca')
    }
  } else {
    r(6, 14, 8, 3, ink)
    r(7, 14, 6, 2, c)
    r(12, 16, 2, 4, c)
    r(12, 18, 2, 1, '#fff1b8')
  }
}
