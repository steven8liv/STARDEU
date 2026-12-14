import { useEffect, useRef, type CSSProperties } from 'react'
import art from 'virtual:local-art'
import type { Profile, Item, Slot } from '../domain/model'
import { Emblem } from './Emblem'
import { Doll, Tile, Icon } from './Canvas'
import { stamp } from './sprites'
import type { MenuSprite } from './sprites'

const pictures = new Map<string, Promise<HTMLImageElement>>()
function picture(src: string) {
  let loaded = pictures.get(src)
  if (!loaded) {
    const image = new Image()
    image.src = src
    loaded = image.decode().then(() => image)
    pictures.set(src, loaded)
  }
  return loaded
}

export const rimStyle = art.tab2
  ? ({ '--rim': 'url("' + art.tab2 + '")' } as CSSProperties)
  : undefined
export const panelStyle = {
  '--frame': art.panel ? 'url("' + art.panel + '")' : 'none',
} as CSSProperties
export const creatorStyle = {
  '--frame': art.creator ? 'url("' + art.creator + '")' : 'none',
} as CSSProperties
const tabs: MenuSprite[] = [
  'satchel',
  'portrait',
  'love',
  'atlas',
  'mallet',
  'purse',
  'purse',
  'pup',
  'mallet',
  'controls',
]
export function TabArt({
  index,
  profile,
  gear,
}: {
  index: number
  profile?: Profile
  gear: Item[]
}) {
  if (index === 1)
    return (
      <span className="headCrop">
        <Doll profile={profile} worn={gear} />
      </span>
    )
  if (index === 4) return <Emblem name="dresser" />
  if (index === 8) return <Emblem name="car" />
  const src = art['tab' + [0, 1, 2, 3, -1, 5, 6, 4, -1, 7][index]]
  if (index === 5 && !src) return <Emblem name="talent" />
  return src ? (
    <img src={src} className="tabImage" draggable={false} alt="" />
  ) : (
    <Tile name={tabs[index]} />
  )
}
const pieces = {
  dice: [72, 70, 58, 58],
  left: [118, 478, 64, 58],
  right: [307, 478, 64, 58],
  male: [148, 375, 80, 80],
  female: [272, 369, 59, 92],
  cat: [710, 364, 76, 57],
  ok: [854, 862, 93, 94],
  meter: [364, 44, 404, 40],
} as const
type Piece = keyof typeof pieces
function fallback(ctx: CanvasRenderingContext2D, name: Piece | 'award', star: number) {
  const ink = '#693419'
  const map = {
    k: ink,
    b: '#b15b19',
    y: '#f8ad32',
    Y: '#ffe95c',
    w: '#fff3bc',
    r: '#bd3820',
    g: '#269743',
    s: '#837e80',
    p: '#f5996e',
  }
  if (name === 'award') {
    stamp(
      ctx,
      [
        '.......kk.......',
        '......kYYk......',
        '......kYYk......',
        '.....kyYYyk.....',
        'kkkkkkYYYYkkkkkk',
        'kyYYYYYYYYYYYYyk',
        '.kyYYYYYYYYYYyk.',
        '..kyYYYYYYYYyk..',
        '...kyYYYYYYyk...',
        '...kyYYYYYYyk...',
        '...kYYYyyYYYk...',
        '..kyYYykkyYYyk..',
        '..kYYyk..kyYYk..',
        '.kyYyk....kyYyk.',
        '.kyyk......kyyk.',
        '.kkk........kkk.',
      ],
      map,
      0,
      0,
    )
    ctx.fillStyle = ink
    ctx.fillRect(5, 5, 1, 2)
    ctx.fillRect(10, 5, 1, 2)
    ctx.fillRect(6, 8, 4, 1)
    if (star === 3 || star === 11) ctx.fillRect(4, 5, 8, 2)
    if (star >= 4) {
      ctx.fillStyle = ['#a8431e', '#da4620', '#5e324d', '#2e6955'][star % 4]
      ctx.fillRect(5, 5, 1, 2)
      ctx.fillRect(10, 5, 1, 2)
    }
    if (star % 2 === 1) {
      ctx.fillStyle = '#fff7cc'
      ctx.fillRect(6, 8, 4, 1)
    }
    if (star === 0 || star === 7) {
      ctx.fillStyle = '#981b42'
      ctx.fillRect(7, 9, 2, 1)
    }
    if (star % 3 === 2) {
      ctx.fillStyle = '#e27457'
      ctx.fillRect(4, 7, 2, 1)
      ctx.fillRect(10, 7, 2, 1)
    }
    return
  }
  if (name === 'ok') {
    stamp(
      ctx,
      [
        '..kkkkkkkkkkkk..',
        '.kbbbbbbbbbbbbk.',
        'kbyyyyyyyyyyyybk',
        'kbywwwwwwwwwwybk',
        'kbywwwwwwwwwwybk',
        'kbywgggwgwwgwybk',
        'kbywgwgwgwgwwybk',
        'kbywgwgwggwwwybk',
        'kbywgwgwgwgwwybk',
        'kbywgggwgwwgwybk',
        'kbywwwwwwwwwwybk',
        'kbywwwwwwwwwwybk',
        'kbyyyyyyyyyyyybk',
        'kbbbbbbbbbbbbbbk',
        '.kkkkkkkkkkkkkk.',
        '..kkkkkkkkkkkk..',
      ],
      map,
      0,
      0,
    )
    return
  }
  const glyphs: Record<Exclude<Piece, 'ok'>, string[]> = {
    dice: [
      '.kkkkkk.',
      'kwwwwwwk',
      'kwkwwkwk',
      'kwwwwwwk',
      'kssssssk',
      'kskssksk',
      'kssssssk',
      '.kkkkkk.',
    ],
    left: ['...k....', '..kyk...', '.kyykkkk', 'kyyyyyyk', 'kbbbbbbk', '.kbkkkkk', '..kk....'],
    right: ['....k...', '...kyk..', 'kkkkyyk.', 'kyyyyyyk', 'kbbbbbbk', 'kkkkkbk.', '....kk..'],
    male: ['....byyy', '......yy', '.....y.y', '..bbb...', '.b...b..', '.b...b..', '..bbb...'],
    female: ['..gggg..', '.g....g.', '.g....g.', '..gggg..', '...gg...', '.gggggg.', '...gg...'],
    cat: ['k......k', 'kykkkkyk', 'kyyyyyyk', 'kykyykyk', '.yyykyy.', '..yyyy..'],
    meter: [],
  }
  stamp(ctx, glyphs[name], map, 0, 0)
}
function SpriteRegion({ name, star = 0 }: { name: Piece | 'award'; star?: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const src = name === 'award' ? art.awards : name === 'meter' ? art.skills : art.creator
  const [x, y, w, h] =
    name === 'award' ? [201, Math.round(9 + star * 174.6), 152, 152] : pieces[name]
  const width =
    name === 'award' || (name === 'ok' && !src)
      ? 16
      : !src
        ? 8
        : name === 'meter'
          ? 101
          : Math.round(w / 5.73)
  const height =
    name === 'award' || (name === 'ok' && !src)
      ? 16
      : !src
        ? 8
        : name === 'meter'
          ? 10
          : Math.round(h / 5.73)
  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!
    ctx.clearRect(0, 0, width, height)
    if (!src) {
      fallback(ctx, name, star)
      return
    }
    let current = true
    picture(src)
      .then((img) => {
        if (!current) return
        ctx.imageSmoothingEnabled = false
        ctx.drawImage(img, x, y, w, h, 0, 0, width, height)
        // Color key only the exterior of the runtime sprite. Keep the white of the eyes.
        // The final face is partially covered at the bottom of the reference.
        // Use the matching points from the first star for these last two rows.
        if (name === 'award' && star === 12) ctx.drawImage(img, 201, 142, 152, 19, 0, 14, 16, 2)
        const pixels = ctx.getImageData(0, 0, width, height)
        const data = pixels.data
        for (let i = 0; i < data.length; i += 4) {
          const [red, green, blue] = [data[i], data[i + 1], data[i + 2]]
          if (name === 'meter') {
            if (red > 240) data[i + 3] = 0
            continue
          }
          if (
            name === 'award'
              ? blue > red + 5 && green > 175
              : red > 195 && green > 138 && blue > 84 && blue < 192 && green > blue + 43
          )
            data[i + 3] = 0
        }
        // The screenshot includes the corners of the current selection outline.
        if (name === 'male') {
          for (const x of [0, width - 1])
            for (const y of [0, height - 1]) data[(y * width + x) * 4 + 3] = 0
        }
        ctx.putImageData(pixels, 0, 0)
      })
      .catch(() => {
        if (current) fallback(ctx, name, star)
      })
    return () => {
      current = false
    }
  }, [name, src, x, y, w, h, width, height, star])
  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={'spriteRegion ' + name}
      width={width}
      height={height}
    />
  )
}
export function PieceArt({ name }: { name: Piece }) {
  return <SpriteRegion name={name} />
}
export function Star({ index }: { index: number }) {
  return <SpriteRegion name="award" star={index} />
}

const frames = {
  左戒指: [48, 436, 'ring'],
  右戒指: [48, 436, 'ring'],
  鞋履: [48, 564, 'boot'],
  头部: [256, 436, 'cap'],
  上衣: [242, 369, 'top'],
  下装: [242, 433, 'pants'],
} as const
// These references use four source pixels per game pixel. The first four
// slots contain unoccupied placeholders, the last two show equipped clothes.
export function SlotArt({ slot }: { slot: Slot }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const frame = frames[slot as keyof typeof frames]
  const cloth = slot === '上衣' || slot === '下装'
  const src = cloth ? art.outfits : art.inventory
  useEffect(() => {
    const canvas = ref.current
    if (!canvas || !src || !frame) return
    let live = true
    picture(src).then((image) => {
      if (!live) return
      const ctx = canvas.getContext('2d')!
      ctx.imageSmoothingEnabled = false
      ctx.drawImage(image, frame[0], frame[1], 64, 64, 0, 0, 16, 16)
      const pixels = ctx.getImageData(0, 0, 16, 16)
      const data = pixels.data
      for (let y = 0; y < 16; y++)
        for (let x = 0; x < 16; x++) {
          const n = (y * 16 + x) * 4
          const paper = data[n] > 226 && data[n + 1] > 151 && data[n + 2] < 180
          const empty = !x || !y || x === 15 || y === 15 || paper
          const detail = cloth
            ? Math.max(data[n], data[n + 2]) < 80
              ? 245
              : 135
            : data[n] > 245
              ? 0
              : 255
          data.set([139, 71, 23, empty ? 0 : detail], n)
        }
      ctx.putImageData(pixels, 0, 0)
    })
    return () => {
      live = false
    }
  }, [src, frame, cloth])
  if (!src) return <Icon name={frame[2]} />
  return (
    <span className="glyph slotReference">
      <canvas width={16} height={16} ref={ref} aria-hidden="true" />
    </span>
  )
}
