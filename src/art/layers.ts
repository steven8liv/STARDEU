// Local, four-direction compositing. The head has four spare rows for tall hats.
import { pack } from 'virtual:local-art'
import { hairStyles, type Item, type Profile, type Slot } from '../domain/model'
import { skins } from '../domain/appearance'
import { shade, tools, type Context } from './pixels'

let atlas: ImageData | undefined
export const hasSprites = () => !!atlas
export async function loadSprites() {
  if (!pack) return
  try {
    const image = new Image()
    image.src = pack.src
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = image.width
    canvas.height = image.height
    const ctx = canvas.getContext('2d')!
    ctx.drawImage(image, 0, 0)
    atlas = ctx.getImageData(0, 0, image.width, image.height)
  } catch {
    console.warn('未能解码本机角色图集，使用内置外观。')
  }
}
const hex = (v: string) => Number.parseInt(v.slice(1), 16)
const tint = (v: number, c: number) =>
  (Math.round(((v >> 16) * (c >> 16)) / 255) << 16) |
  (Math.round((((v >> 8) & 255) * ((c >> 8) & 255)) / 255) << 8) |
  Math.round(((v & 255) * (c & 255)) / 255)
const gray = (v: number) =>
  Math.min(255, Math.round(((v >> 16) * 0.3 + ((v >> 8) & 255) * 0.55 + (v & 255) * 0.15) * 1.36)) *
  0x010101
const skinKeys = [0x6b003a, 0xe06b65, 0xf9ae89]
const bootKeys = [0x3d1123, 0x5b1f24, 0x77291a, 0xad471b]
const sleeveKeys = [0x4a0c06, 0x701718, 0x8e1f0c]
export function catalogHat(ctx: Context, no: number) {
  if (!pack || !atlas) return
  const [x, y] = pack.slots['Hats' + no]
  // Center the visible art rather than the invisible head underneath a hat.
  let left = 20,
    top = 20,
    right = 0,
    bottom = 0
  for (let row = 0; row < 20; row++)
    for (let col = 0; col < 20; col++) {
      if (!atlas.data[((y + row) * atlas.width + x + col) * 4 + 3]) continue
      left = Math.min(left, col)
      top = Math.min(top, row)
      right = Math.max(right, col)
      bottom = Math.max(bottom, row)
    }
  const width = right - left + 1,
    height = bottom - top + 1
  if (width <= 0 || height <= 0) return
  const scale = Math.min(3, Math.floor(20 / Math.max(width, height)))
  const dx = Math.floor((20 - width * scale) / 2),
    dy = Math.floor((20 - height * scale) / 2)
  const icon = ctx.createImageData(20, 20)
  for (let row = 0; row < height * scale; row++)
    for (let col = 0; col < width * scale; col++) {
      const from =
        ((y + top + Math.floor(row / scale)) * atlas.width + x + left + Math.floor(col / scale)) * 4
      icon.data.set(atlas.data.subarray(from, from + 4), ((dy + row) * 20 + dx + col) * 4)
    }
  ctx.putImageData(icon, 0, 0)
}
export function shoePalette(no: number) {
  return pack?.boot[no - 1]
}
export function paintLayers(ctx: Context, p: Profile, worn: Item[], face: number, blink: boolean) {
  if (!atlas || !pack) return
  const sheet = atlas,
    slots = pack.slots
  const frame = ctx.createImageData(20, 36),
    out = frame.data
  const wear = (slot: Slot) => worn.find((item) => item.wear?.slot === slot)?.wear
  const hat = wear('头部'),
    top = wear('上衣'),
    pants = wear('下装'),
    shoes = wear('鞋履'),
    coat = wear('外套'),
    glasses = wear('眼镜'),
    neck = wear('饰品')
  const female = p.gender === '女',
    dy = Number(female),
    side = face === 1 || face === 3
  const variant = (slot: Slot) => worn.find((i) => i.wear?.slot === slot)?.variant
  const cap = variant('头部'),
    boot = variant('鞋履')
  const hatNo =
    cap?.kind === 'hat'
      ? cap.no
      : hat
        ? ({ 棒球帽: 105, 草帽: 5, 针织帽: 54 }[hat.style] ?? 6)
        : (p.hat ?? 0)
  const cut = hairStyles.indexOf(p.hair),
    hair = pack.hair[cut]
  const [hairSlot, bald] = hair.modes[pack.hats[hatNo - 1] ?? 'show']
  const hairDye = hex(p.hairColor),
    skinIndex = skins.indexOf(p.skin)
  const skin = (pack.skin[skinIndex] ?? [shade(p.skin, -0.66), shade(p.skin, -0.28), p.skin]).map(
    hex,
  )
  const boots =
    boot?.kind === 'boots'
      ? shoePalette(boot.no)?.map(hex)
      : shoes
        ? [-0.78, -0.47, -0.1, 0.38].map((v) => hex(shade(shoes.color, v)))
        : pack.boot[(p.boots ?? 0) - 1]?.map(hex)
  const base = (female ? 'female' : 'male') + (bald ? '-bald' : '')
  const shirtNo = top ? ({ 短袖: 4, 条纹衫: 14, 连帽衫: 162 }[top.style] ?? 4) : (p.shirt ?? 0) + 1
  const pantsNo = pants ? ({ 长裤: 1, 短裤: 2, 短裙: 4 }[pants.style] ?? 1) : (p.bottoms ?? 0) + 1
  const shirt = 'Shirt' + shirtNo
  const [dye, sleeves] = pack.shirts[shirtNo - 1]
  const shirtDye = hex(top?.color ?? dye ?? '#ffffff')
  const pantsDye = hex(pants?.color ?? p.pantsColor ?? '#283f98')
  function read(key: string, x: number, y: number) {
    const [sx, sy] = slots[key],
      i = ((sy + y) * sheet.width + sx + x) * 4,
      d = sheet.data
    return d[i + 3] ? (d[i] << 16) | (d[i + 1] << 8) | d[i + 2] : -1
  }
  function layer(
    key: string,
    w: number,
    h: number,
    dx: number,
    dy: number,
    sy = 0,
    paint?: (v: number, x: number, y: number) => number,
  ) {
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const color = read(key, x + face * w, y + sy)
        if (color < 0) continue
        const v = paint ? paint(color, x, y) : color
        if (v < 0) continue
        const i = ((dy + y + 4) * 20 + dx + x) * 4
        out[i] = v >> 16
        out[i + 1] = (v >> 8) & 255
        out[i + 2] = v & 255
        out[i + 3] = 255
      }
  }
  const cloth = (v: number) => (top ? tint(gray(v), shirtDye) : v)
  const arms = [0, 2, 3].map((y, k) => {
    if (!sleeves) return skin[k]
    const mask = read(shirt, 0, y + 8)
    if (mask >= 0) return tint(mask, shirtDye)
    const v = read(shirt, 0, y)
    return v < 0 ? skin[k] : cloth(v)
  })
  layer(base, 16, 32, 2, 0, 0, (v, _x, y) => {
    if (y >= 27 && boots && bootKeys.includes(v)) return boots[bootKeys.indexOf(v)]
    if (skinKeys.includes(v)) return skin[skinKeys.indexOf(v)]
    if (sleeveKeys.includes(v)) return arms[sleeveKeys.indexOf(v)]
    if (face !== 2 && y >= 10 + dy - Number(side) && y <= 12 + dy - Number(side)) {
      if (blink && [0x682b0f, 0xfffdfc, 0xbea8a8, 0xd3c0b8].includes(v))
        return y === 12 + dy - Number(side) ? skin[0] : skin[2]
      if (v === 0x682b0f) return hex(p.eyes)
    }
    return v
  })
  layer('Pants' + pantsNo, 16, 32, 2, 0, female ? 32 : 0, (v) => tint(v, pantsDye))
  const shirtY = 15 + dy - Number(face === 2)
  layer(shirt, 8, 8, 6, shirtY, 0, cloth)
  layer(shirt, 8, 8, 6, shirtY, 8, (v) => tint(v, shirtDye))
  if (coat)
    layer(coat.style === '风衣' ? 'Shirt222' : 'Shirt19', 8, 8, 6, shirtY, 0, (v, x) =>
      x === 3 || x === 4 ? -1 : tint(gray(v), hex(coat.color)),
    )
  const accessory = p.accessory ?? 0
  const beard = accessory <= 6 || (accessory >= 20 && accessory <= 23)
  function acc(no: number, color?: number) {
    if (no && face !== 2)
      layer(
        'Acc' + (no + 1),
        16,
        16,
        2,
        2 + dy - Number(side),
        0,
        color === undefined ? undefined : (v) => tint(gray(v), color),
      )
  }
  if (beard || accessory < 9) acc(accessory, beard ? hairDye : undefined)
  if (hairSlot)
    layer(hairSlot, 16, 32, 2, Number(cut < 16) + dy - Number(face === 2), 0, (v) =>
      tint(v, hairDye),
    )
  if (!beard && accessory >= 9 && !(glasses && [9, 11, 13, 14, 16, 18, 26].includes(accessory)))
    acc(accessory)
  if (glasses) acc(glasses.style === '墨镜' ? 16 : 9, hex(glasses.color))
  if (neck?.style === '围巾') acc(15, hex(neck.color))
  if (hatNo)
    layer(
      'Hats' + hatNo,
      20,
      20,
      0,
      -4 + dy + Math.round(hair.offset / 4),
      0,
      hat && cap?.kind !== 'hat' ? (v) => tint(gray(v), hex(hat.color)) : undefined,
    )
  // Shift the outer torso pixels for expanded or narrow shoulders.
  if (!side && p.body !== '标准')
    for (let y = 20 + dy; y < 26 + dy; y++) {
      const i = y * 80
      for (const sign of [-1, 1]) {
        const src = i + (sign < 0 ? 4 : 13) * 4
        if (p.body === '宽肩') out.copyWithin(src + 4 * sign, src, src + 12)
        else {
          out.copyWithin(src - 4 * sign, src, src + 12)
          out.fill(0, src + (sign < 0 ? 0 : 8), src + (sign < 0 ? 4 : 12))
        }
      }
    }
  ctx.putImageData(frame, 0, 0)
  if (face !== 0) return
  ctx.save()
  ctx.translate(0, 4)
  const { r, line: l, round: b, dot } = tools(ctx)
  const bag = wear('包袋'),
    watch = wear('手表'),
    device = wear('随身电子设备')
  if (coat?.style === '风衣') for (const x of [5, 13]) r(x, 21, 2, 5, coat.color)
  if (shoes?.style === '短靴') for (const x of [6, 10]) r(x, 25, 4, 3, shade(shoes.color, -0.27))
  if (neck?.style === '项链') {
    l(7, 16, 10, 19, neck.color)
    l(12, 16, 10, 19, neck.color)
    dot(10, 20, '#ffdd75')
  }
  if (bag?.style === '双肩包')
    for (const x of [5, 13]) {
      r(x, 16, 2, 7, shade(bag.color, -0.45))
      r(x, 16, 1, 6, bag.color)
      dot(x, 20, '#ffce7b')
    }
  else if (bag) {
    l(6, 16, 13, 23, bag.color)
    b(12, 21, 5, 5, bag.color)
    r(13, 22, 3, 1, '#ffd679')
  }
  if (watch) {
    r(13, 21, 4, 2, watch.color)
    dot(14, 21, '#ffde94')
  }
  if (device?.style === '耳机')
    for (const x of [3, 14]) {
      b(x, 10, 3, 5, '#241c34')
      r(x + 1, 11, 1, 3, device.color)
    }
  else if (device) {
    b(2, 20, 4, 7, '#342035')
    r(3, 21, 2, 4, device.color)
  }
  for (const [slot, x] of [
    ['左戒指', 4],
    ['右戒指', 14],
  ] as const) {
    const ring = wear(slot)
    if (ring) {
      r(x, 23, 2, 1, ring.color)
      dot(x, 22, '#fff3a2')
    }
  }
  ctx.restore()
}

export function hairLabel(hair: Profile['hair']) {
  return hasSprites() ? '发型 ' + (hairStyles.indexOf(hair) + 1) : hair
}
export function skinLabel(color: string) {
  return pack?.skin[skins.indexOf(color)]?.[2] ?? color
}
