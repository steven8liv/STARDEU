import art from 'virtual:local-art'
import { Emblem } from './Emblem'
import { inks, isMotif, motifs } from '../../newchange/art'
import { hasSprites, catalogHat, shoePalette, paintLayers } from './layers'
import { farmerSource } from './farmer'
import { useLayoutEffect, useRef, useEffect, useState, memo } from 'react'
import { drawIcon, type Glyph } from './icons'
import { type Context } from './pixels'
import { meadow, valley } from './landscape'
import { menuIcon, stamp, mini, smallItems, type MenuSprite } from './sprites'
import { avatar, alternateView } from './avatar'
import { baseProfile, type Profile, type Item } from '../domain/model'

function Bitmap({
  width,
  height,
  paint,
  css,
}: {
  width: number
  height: number
  paint: (ctx: Context) => void
  css?: string
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d', { willReadFrequently: true })!
    ctx.clearRect(0, 0, width, height)
    ctx.save()
    paint(ctx)
    ctx.restore()
  }, [paint, width, height])
  return <canvas aria-hidden="true" className={css} ref={ref} width={width} height={height} />
}
const colors: Partial<Record<Glyph, string>> = {
  pencil: '#ffbd37',
  person: '#8d4728',
  chest: '#b96329',
  calendar: '#db6140',
  clock: '#da8938',
  settings: '#b8a28a',
  sun: '#ffbf26',
  leaf: '#6a9c41',
  pin: '#dc4a37',
  crystal: '#50adcd',
  save: '#5381a1',
  check: '#8ec970',
  heart: '#db5246',
  archive: '#6ba064',
}
export const Icon = memo(function Icon({
  name,
  size = 24,
  color,
}: {
  name: Glyph
  size?: number
  color?: string
}) {
  if (name === 'star' && art.gold)
    return (
      <img
        alt=""
        width={size}
        height={size}
        style={{ imageRendering: 'pixelated' }}
        src={art.gold}
      />
    )
  if (name === 'seeds')
    return (
      <span className="glyph" style={{ width: size, height: size }}>
        <Emblem name="seed" />
      </span>
    )
  if (isMotif(name))
    return (
      <span className="glyph" style={{ width: size, height: size }}>
        <Bitmap
          width={16}
          height={16}
          paint={(ctx) => stamp(ctx, motifs[name].rows, inks(name, color), 0, 0)}
        />
      </span>
    )
  if (Object.hasOwn(smallItems, name))
    return (
      <span className="glyph" style={{ width: size, height: size }}>
        <Bitmap
          width={16}
          height={16}
          paint={(ctx) =>
            mini(ctx, name as keyof typeof smallItems, color ?? colors[name] ?? '#9f5524')
          }
        />
      </span>
    )
  return (
    <span className="glyph" style={{ width: size, height: size }}>
      <Bitmap
        width={24}
        height={24}
        paint={(ctx) => drawIcon(ctx, name, color ?? colors[name] ?? '#85472b')}
      />
    </span>
  )
})
export const Tile = memo(function Tile({ name }: { name: MenuSprite }) {
  return <Bitmap width={16} height={16} css="tile" paint={(ctx) => menuIcon(ctx, name)} />
})
export const Backdrop = memo(function Backdrop() {
  const [size, set] = useState([innerWidth, innerHeight])
  useEffect(() => {
    const resize = () => set([innerWidth, innerHeight])
    addEventListener('resize', resize)
    return () => removeEventListener('resize', resize)
  }, [])
  const ratio = Math.max(2, Math.round(size[1] / 310))
  return (
    <Bitmap
      css="valley"
      width={Math.ceil(size[0] / ratio)}
      height={Math.ceil(size[1] / ratio)}
      paint={valley}
    />
  )
})
export function Doll({
  profile = baseProfile,
  worn = [],
  facing = 0,
  still = false,
}: {
  profile?: Profile
  worn?: Item[]
  facing?: number
  still?: boolean
}) {
  const [source, load] = useState<ImageData>()
  useEffect(() => {
    let active = true
    if (hasSprites()) return
    farmerSource(profile.gender === '女')
      ?.then((img) => {
        if (active) load(img)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [profile.gender])
  const [blink, set] = useState(false)
  useEffect(() => {
    if (still || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let timeout: number
    const timer = window.setInterval(() => {
      set(true)
      timeout = window.setTimeout(() => set(false), 140)
    }, 4700)
    return () => {
      clearInterval(timer)
      clearTimeout(timeout)
    }
  }, [still])
  return (
    <div
      className={hasSprites() ? 'portrait layered' : 'portrait'}
      role="img"
      aria-label="像素人物"
    >
      <Bitmap width={32} height={48} paint={meadow} css="meadow" />
      <Bitmap
        key={JSON.stringify(worn.map((i) => i.wear))}
        css="doll"
        width={20}
        height={hasSprites() ? 36 : 32}
        paint={(ctx) =>
          hasSprites()
            ? paintLayers(ctx, profile, worn, facing, blink)
            : facing
              ? alternateView(ctx, profile, facing)
              : avatar(ctx, profile, worn, blink, source)
        }
      />
    </div>
  )
}

export function CatalogIcon({
  variant,
  size = 42,
}: {
  variant: NonNullable<Item['variant']>
  size?: number
}) {
  const hat = variant.kind === 'hat'
  const dim = hat ? 20 : 16
  return (
    <span className="glyph" style={{ width: size, height: size }}>
      <Bitmap
        width={dim}
        height={dim}
        paint={(ctx) => {
          if (hat) return catalogHat(ctx, variant.no)
          const colors = shoePalette(variant.no)!
          const ink = inks('boot')
          stamp(
            ctx,
            motifs.boot.rows,
            {
              ...ink,
              '1': colors[0],
              '2': colors[1],
              '3': colors[2],
              '4': colors[3],
              '5': colors[3],
            },
            0,
            0,
          )
        }}
      />
    </span>
  )
}
