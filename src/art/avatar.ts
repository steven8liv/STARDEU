import { hairLayer, shirtPattern, accessoryLayer } from './variations'
import { drawFarmer } from './farmer'
import type { Item, Profile, Slot } from '../domain/model'
import { tools, shade, type Context } from './pixels'
import { shirts } from '../domain/appearance'
import { stamp } from './sprites'

// Front view, 16 × 32 with a two-pixel margin for ears, hair and bags.
// All layers share the same shoulder, hip and sole coordinates.
export function avatar(ctx: Context, p: Profile, worn: Item[], blink = false, source?: ImageData) {
  const { r, dot, round: b, line: l } = tools(ctx)
  const garment = (slot: Slot) => worn.find((item) => item.wear?.slot === slot)?.wear
  const hat = garment('头部'),
    glasses = garment('眼镜'),
    top = garment('上衣'),
    coat = garment('外套'),
    bottom = garment('下装'),
    shoes = garment('鞋履'),
    watch = garment('手表'),
    neck = garment('饰品'),
    bag = garment('包袋'),
    device = garment('随身电子设备')
  const thick = p.body === '宽肩' ? 1 : p.body === '纤细' ? -1 : 0
  const legStyle = bottom?.style ?? ['长裤', '短裤', '长裙', '短裙'][(p.bottoms ?? 0) % 4]
  const left = 6 - thick,
    right = 13 + thick
  const shirt = top?.color ?? (p.shirt === undefined ? '#a9adb0' : shirts[p.shirt]),
    pants = bottom?.color ?? p.pantsColor ?? '#33282b',
    shoe = shoes?.color ?? '#604236'
  const ink = '#2a181c',
    skin = p.skin,
    tan = shade(skin, -0.26),
    hair = p.hairColor,
    deep = shade(hair, -0.5)
  const colors = {
    k: ink,
    f: skin,
    s: tan,
    b: hair,
    h: shade(hair, 0.28),
    d: deep,
    W: '#fff4cb',
    e: p.eyes,
  }
  hairLayer(ctx, p, true)
  const long = p.hair === '披肩长发'
  if (long) {
    b(4, 7, 12, 15, deep)
    r(5, 9, 10, 11, hair)
  }
  if (p.hair === '高马尾') {
    b(1, 6, 7, 8, deep)
    r(1, 11, 3, 6, deep)
    r(2, 8, 2, 7, hair)
    dot(2, 10, colors.h)
    r(4, 7, 2, 3, '#a92039')
  }
  if (p.hair === '双丸子')
    for (const x of [1, 14]) {
      b(x, 4, 5, 5, deep)
      b(x + 1, 4, 3, 4, hair)
      r(x + 1, 5, 2, 1, colors.h)
    }
  if (bag?.style === '双肩包') {
    b(left - 3, 17, right - left + 7, 8, ink)
    b(left - 2, 17, right - left + 5, 7, bag.color)
    r(left - 2, 19, right - left + 5, 1, shade(bag.color, 0.4))
  }
  // Narrow, slightly splayed legs and the outer toes of the boots.
  for (const x of [6, 10]) {
    r(x, 23, 4, 7, ink)
    r(x + 1, 25, 2, 4, legStyle !== '长裤' ? skin : shade(pants, -0.25))
    r(x + 1, 25, 1, 3, legStyle !== '长裤' ? tan : pants)
    const a = x === 6 ? 5 : 10,
      boot = shoes?.style === '短靴'
    const ankle = boot ? 26 : 28
    r(x, ankle, 4, 30 - ankle, ink)
    r(x + 1, ankle, 2, 30 - ankle, shade(shoe, -0.32))
    if (boot) {
      r(x + 1, 27, 2, 2, shoe)
      dot(x + 1, 27, shade(shoe, 0.17))
    }
    r(a, 29, 5, 2, ink)
    r(a + 1, 31, 3, 1, ink)
    r(a + 1, 29, 3, 2, shoe)
    r(a + 1, 30, 3, 1, shoes && !boot ? '#ffedc7' : shade(shoe, -0.26))
    dot(a + 1, 29, shade(shoe, 0.32))
  }
  r(left, 22, right - left + 1, 3, ink)
  r(left + 1, 23, right - left - 1, 2, pants)
  if (legStyle === '长裙') {
    r(5, 23, 10, 6, ink)
    r(6, 23, 8, 5, pants)
    r(6, 27, 8, 1, shade(pants, 0.36))
    for (const x of [7, 11]) r(x, 24, 1, 3, shade(pants, -0.2))
  }
  if (legStyle === '短裙') {
    r(left - 1, 24, right - left + 3, 3, ink)
    r(left, 24, right - left + 1, 2, pants)
    for (let x = left + 1; x < right; x += 3) r(x, 24, 1, 2, shade(pants, 0.23))
  } else if (legStyle === '短裤') {
    r(7, 25, 6, 1, shade(pants, 0.4))
    r(9, 25, 2, 1, ink)
  }
  const sleeve = coat?.color ?? shirt
  for (const x of [left - 2, right]) {
    r(x, 18, 3, 6, ink)
    dot(x + 1, 24, ink)
  }
  b(left - 1, 15, right - left + 3, 7, ink)
  for (const x of [left - 1, right + 1]) {
    const end = coat || top?.style === '连帽衫' ? 21 : 19
    r(x, 17, 1, end - 16, sleeve)
    dot(x, 18, shade(sleeve, 0.25))
    r(x, end + 1, 1, 23 - end, tan)
    dot(x, 23, skin)
    dot(x, 22, skin)
  }
  r(left, 16, right - left + 1, 5, shirt)
  r(left + 1, 21, right - left - 1, 1, shade(shirt, -0.35))
  r(8, 15, 4, 2, tan)
  r(9, 16, 2, 2, skin)
  if (top?.style === '条纹衫')
    for (const y of [18, 20]) r(left + 1, y, right - left - 1, 1, '#f8efd1')
  if (top?.style === '连帽衫') {
    r(left, 16, right - left + 1, 2, shade(shirt, -0.32))
    for (const x of [8, 11]) r(x, 17, 1, 3, '#f8f4df')
  }
  // Neutral base outfit. Real tops, bottoms and coats replace these straps.
  if (!top && !bottom && !coat && p.shirt === 0) {
    for (const x of [left + 1, right - 1]) {
      r(x, 16, 1, 6, pants)
      dot(x, 19, '#ffd76c')
    }
    r(left + 1, 20, right - left - 1, 3, pants)
    r(left + 2, 20, right - left - 3, 1, shade(pants, 0.16))
    r(left + 1, 23, right - left - 1, 1, shade(pants, -0.45))
  }
  if (!top && !bottom && !coat && p.shirt === undefined) {
    for (const x of [left + 1, right - 1]) {
      r(x, 16, 1, 6, '#26202b')
      dot(x, 20, '#8d714c')
    }
    r(left, 21, right - left + 1, 1, '#30272b')
    r(9, 18, 2, 2, '#c0c3c0')
    r(9, 19, 2, 1, '#878b85')
    for (const x of [left, right]) {
      r(x, 18, 1, 3, '#5f6265')
      dot(x, 17, '#dce0e6')
    }
    r(left, 22, right - left + 1, 1, '#211b1e')
    r(left + 2, 21, right - left - 3, 1, '#47403a')
  }
  if (!top && p.shirt !== undefined) shirtPattern(ctx, p.shirt % 112, shirt)
  if (p.gender === '女' && !coat) {
    for (const x of [left, right]) r(x, 20, 1, 2, shade(shirt, -0.64))
  }
  if (coat) {
    for (const x of [left, right - 1]) {
      r(x, 16, 2, coat.style === '风衣' ? 10 : 7, ink)
      r(x, 16, 2, coat.style === '风衣' ? 9 : 6, coat.color)
      r(x, 16, 1, 3, shade(coat.color, 0.34))
      dot(x, 21, shade(coat.color, -0.45))
    }
  }
  if (bag?.style === '双肩包') {
    for (const x of [left, right]) {
      r(x, 16, 1, 6, bag.color)
      dot(x, 20, '#ffd862')
    }
  } else if (bag) {
    l(left, 16, right, 22, bag.color)
    b(right - 1, 21, 5, 5, ink)
    r(right, 22, 3, 3, bag.color)
    dot(right + 1, 23, '#ffdb77')
  }
  for (const [slot, x] of [
    ['左戒指', left - 2],
    ['右戒指', right + 1],
  ] as const) {
    const ring = garment(slot)
    if (ring) {
      r(x, 23, 2, 1, ring.color)
      dot(x, 22, '#fff3a2')
    }
  }
  if (watch) {
    r(right, 21, 3, 1, watch.color)
    dot(right + 1, 21, shade(watch.color, 0.65))
  }
  if (neck?.style === '围巾') {
    r(left, 15, right - left + 1, 2, neck.color)
    r(right - 2, 16, 2, 4, neck.color)
    r(left + 1, 16, right - left - 2, 1, shade(neck.color, -0.34))
    r(right - 2, 19, 2, 1, shade(neck.color, 0.4))
  } else if (neck) {
    l(7, 16, 10, 19, neck.color)
    l(12, 16, 10, 19, neck.color)
    dot(10, 20, shade(neck.color, 0.35))
  }
  const localFace = source && p.hair === '蓬松短发' && p.shirt !== undefined
  if (source && p.shirt === 0 && !p.bottoms && !thick && !worn.length)
    drawFarmer(ctx, p, source, true, blink)
  if (localFace) drawFarmer(ctx, p, source, false, blink)
  else {
    stamp(
      ctx,
      [
        '...dddddd...',
        '..dbbhbbbd..',
        '.dbbhhbbbbd.',
        'dbbbbbbbbbbd',
        'dbbddssssbbd',
        'dbdffffffdbd',
        'dbsffffffsbd',
        'dsffffffffsd',
        '.dsffffffsd.',
        '..dsffffsd..',
        '...dssssd...',
      ],
      colors,
      4,
      5,
    )
    for (const x of [7, 11]) {
      if (blink) r(x, 12, 2, 1, deep)
      else {
        r(x, 11, 2, 2, '#fff5dc')
        r(x === 7 ? 8 : 11, 11, 1, 2, p.eyes)
        dot(x === 7 ? 8 : 11, 11, ink)
      }
    }
    dot(7, 13, shade(skin, -0.16))
    dot(12, 13, shade(skin, -0.16))
    r(9, 14, 2, 1, '#ce8165')
    if (long)
      for (const x of [5, 13]) {
        r(x, 10, 2, 8, deep)
        r(x, 11, 1, 6, hair)
      }
    if (p.hair === '蓬松短发') {
      stamp(
        ctx,
        [
          '..dd..ddd...',
          '.dbbddbhbd..',
          'dbbhhhbbbbd.',
          'dbbhbbbbbbbd',
          'dbbbddbbdbbd',
          '.dbd..dd.db.',
        ],
        colors,
        4,
        4,
      )
    } else if (p.hair === '寸头') {
      r(6, 8, 8, 1, hair)
      r(7, 9, 6, 1, tan)
    } else if (p.hair === '利落短发') {
      r(6, 6, 7, 1, colors.h)
      r(6, 9, 7, 1, hair)
      r(7, 10, 2, 1, deep)
    } else {
      r(6, 8, 8, 1, colors.h)
      r(5, 9, 10, 1, hair)
      r(8, 10, 4, 1, deep)
    }
  }
  if (!localFace && source && p.shirt !== undefined) drawFarmer(ctx, p, source, false, blink, true)
  hairLayer(ctx, p, false)
  if (hat) {
    const c = hat.color
    if (hat.style === '草帽') {
      stamp(
        ctx,
        [
          '......kkkk......',
          '.....ksyyyk.....',
          '....ksyYYYyk....',
          '....kyYYYyyk....',
          '...ksyyyyyyyk...',
          '...kboooooobk...',
          '..kYyyyyyyYyyk..',
          '.kyyaaaaaaaayyk.',
          'kyykkkkkkkkkkyyk',
          'kakbddddddddbkak',
          '.kkd........dkk.',
        ],
        {
          k: '#492214',
          s: shade(c, -0.22),
          y: c,
          Y: shade(c, 0.45),
          a: shade(c, -0.15),
          b: '#a25116',
          o: '#b56b19',
          d: deep,
        },
        2,
        0,
      )
    } else {
      b(4, 4, 12, 6, ink)
      b(5, 3, 10, 6, c)
      r(6, 4, 6, 1, shade(c, 0.35))
      if (hat.style === '棒球帽') {
        r(7, 8, 11, 2, ink)
        r(7, 8, 10, 1, shade(c, -0.28))
        r(10, 5, 2, 2, '#fff8db')
      } else {
        b(8, 1, 4, 3, c)
        r(4, 8, 12, 2, shade(c, -0.3))
        for (let x = 5; x < 16; x += 2) dot(x, 8, c)
      }
    }
  }
  if (p.gender === '女') {
    dot(6, 11, deep)
    dot(13, 11, deep)
    dot(7, 13, '#dc8167')
    dot(12, 13, '#dc8167')
  }
  if (!glasses && p.accessory === 1) {
    r(5, 11, 10, 1, ink)
    for (const x of [6, 10]) {
      r(x, 12, 1, 1, ink)
      r(x + 3, 12, 1, 1, ink)
      r(x + 1, 13, 2, 1, ink)
    }
  }
  if (p.accessory === 2) {
    r(5, 13, 1, 2, '#f3a935')
    r(14, 13, 1, 2, '#f3a935')
  }
  if (p.accessory === 3 && !hat) {
    b(12, 6, 4, 3, '#b13642')
    r(13, 7, 2, 1, '#ffd987')
  }
  if (!glasses && !hat) accessoryLayer(ctx, p.accessory ?? 0)
  if (glasses) {
    r(5, 11, 10, 1, glasses.color)
    for (const x of [6, 10]) {
      b(x, 11, 4, 3, glasses.color)
      if (glasses.style === '圆框眼镜') {
        r(x + 1, 12, 2, 1, skin)
        dot(x === 6 ? 8 : 11, 12, p.eyes)
      } else dot(x + 1, 11, shade(glasses.color, 0.6))
    }
  }
  if (device?.style === '耳机') {
    for (const x of [3, 14]) {
      b(x, 10, 3, 5, ink)
      r(x + 1, 11, 1, 3, device.color)
    }
  } else if (device) {
    b(left - 3, 21, 4, 6, ink)
    r(left - 2, 22, 2, 3, device.color)
    dot(left - 2, 22, '#f4e9ce')
  }
}

// The character editor can also display the unequipped outfit from either side or the back.
export function alternateView(ctx: Context, p: Profile, direction: number) {
  const back = direction === 2
  if (direction === 3) {
    ctx.translate(20, 0)
    ctx.scale(-1, 1)
  }
  const { round: b, r, dot } = tools(ctx)
  const ink = '#27151d',
    hair = p.hairColor,
    shirt = shirts[p.shirt ?? 0],
    pants = p.pantsColor ?? '#354991'
  hairLayer(ctx, p, true, true)
  const side = back ? 0 : 1,
    legs = back ? [6, 10] : [7, 9]
  for (const x of legs) {
    r(x, 22, 4, 9, ink)
    r(x + 1, 23, 2, 6, p.bottoms ? p.skin : pants)
    b(x, 28, back ? 4 : 6, 4, ink)
    r(x + 1, 29, back ? 2 : 4, 2, '#884423')
  }
  b(5 + side, 15, 10 - 2 * side, 11, ink)
  r(6 + side, 16, 8 - 2 * side, 9, shirt)
  r(6 + side, 22, 8 - 2 * side, p.bottoms === 1 ? 5 : 3, pants)
  for (const x of back ? [5, 13] : [8]) {
    b(x - 1, 17, 4, 8, ink)
    r(x, 17, 2, 4, shade(shirt, 0.19))
    r(x, 21, 2, 3, p.skin)
  }
  b(4, 5, 12, 12, ink, 2)
  b(5, 5, 10, 11, hair, 2)
  r(6, 5, 6, 2, hair)
  r(7, 6, 4, 1, shade(hair, 0.3))
  hairLayer(ctx, p, false, true)
  if (!back) {
    r(11, 10, 4, 5, p.skin)
    r(13, 11, 1, 2, p.eyes)
    dot(15, 13, p.skin)
    dot(10, 12, p.skin)
  }
  if (p.hair === '披肩长发') {
    b(4, 13, back ? 12 : 6, 8, shade(hair, -0.36))
    r(5, 12, back ? 9 : 4, 7, hair)
  }
  if (p.hair === '双丸子' || p.hair === '高马尾') b(2, 6, 5, 10, shade(hair, -0.2))
}
