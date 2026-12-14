// Optional local sprite. Read at the source pixel grid so the face and work
// clothes can be drawn independently of overlaid equipment and palette changes.
import art from 'virtual:local-art'
import { baseProfile, type Profile } from '../domain/model'
import { newLook } from '../domain/appearance'
import { shade, type Context } from './pixels'

const cache = new Map<string, Promise<ImageData>>()
export function farmerSource(female: boolean) {
  const url = female ? art.skills : art.creator
  if (!url) return
  let source = cache.get(url)
  if (!source) {
    const image = new Image()
    image.src = url
    source = image.decode().then(() => {
      const c = document.createElement('canvas')
      c.width = 20
      c.height = 32
      const ctx = c.getContext('2d')!
      ctx.imageSmoothingEnabled = false
      if (female) ctx.drawImage(image, 64, 72, 80, 128, 0, 0, 20, 32)
      else ctx.drawImage(image, 187, 122, 115, 184, 0, 0, 20, 32)
      return ctx.getImageData(0, 0, 20, 32)
    })
    cache.set(url, source)
  }
  return source
}
export function drawFarmer(
  ctx: Context,
  p: Profile,
  source: ImageData,
  body: boolean,
  blink: boolean,
  faceOnly = false,
) {
  const pixels = body ? ctx.getImageData(0, 0, 20, 32) : ctx.createImageData(20, 32)
  const female = p.gender === '女'
  const neck = female ? 15 : 14
  const start = body ? neck : 0,
    end = body ? 31 : neck
  if (body)
    for (let y = neck; y < 32; y++) {
      const margin = y < 18 ? 6 : y < 24 ? 4 : 3
      pixels.data.fill(0, 4 * (20 * y + margin), 4 * (20 * y + 20 - margin))
    }
  for (let y = start; y < end; y++)
    for (let x = 2; x < 18; x++) {
      const i = 4 * (y * 20 + x)
      const r = source.data[i],
        g = source.data[i + 1],
        b = source.data[i + 2]
      if (female) {
        if ((g > r && g > b * 0.7) || (g > 105 && b > r)) continue
      } else if (!body && ((g > 120 && b > r) || (y === 9 && x === 4))) continue
      if (
        !female &&
        body &&
        ((g > r && g * 1.45 > b) || (b > r && g > 100) || (y > 23 && (x < 5 || x > 14)))
      )
        continue
      const eye = (x === 8 || x === 11) && [10, 11].includes(y - Number(female))
      const skin =
        (y >= 8 + Number(female) &&
          y <= 14 &&
          r > 119 &&
          b >= 68 &&
          g < 192 &&
          x >= 6 &&
          x <= 13) ||
        (y >= 19 && y <= 22 && (x <= 6 || x >= 13) && r > 160)
      let color = ''
      if (!body && y <= 9 + Number(female) && !skin && p.hairColor !== baseProfile.hairColor)
        color = shade(p.hairColor, Math.max(-0.82, (r - 110) / 138))
      if (body && b > r * 1.45 && p.pantsColor && p.pantsColor !== newLook.pantsColor)
        color = shade(p.pantsColor, (b - 172) / 195)
      if (skin && p.skin !== newLook.skin) color = shade(p.skin, (r - 235) / 360)
      if (eye && p.eyes !== baseProfile.eyes) color = p.eyes
      if (blink && [10, 11].includes(y - Number(female)) && [7, 8, 11, 12].includes(x))
        color = y === 11 + Number(female) ? '#46201b' : p.skin
      if (color) {
        const rgb = Number.parseInt(color.slice(1), 16)
        pixels.data.set([rgb >> 16, (rgb >> 8) & 255, rgb & 255, 255], i)
      } else pixels.data.set([r, g, b, 255], i)
    }
  if (faceOnly) ctx.putImageData(pixels, 0, 0, 6, 10, 8, neck - 10)
  else ctx.putImageData(pixels, 0, 0, 0, start, 20, body ? 32 - start : end - start)
}
