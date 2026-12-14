import { tools, random, mix, type Context } from './pixels'

function sky(ctx: Context, colors: string[], height: number) {
  const { r } = tools(ctx)
  for (let y = 0; y < height; y++) {
    const f = (y / height) * (colors.length - 1),
      i = Math.floor(f)
    r(0, y, ctx.canvas.width, 1, mix(colors[i], colors[i + 1], f - i))
  }
}
function pine(
  ctx: Context,
  x: number,
  y: number,
  size: number,
  ink: string,
  light: string,
  rng: () => number,
) {
  const { r, line } = tools(ctx)
  const top = y - size
  r(x, top, Math.max(1, size / 27), size, ink)
  for (let j = 2; j < size * 0.91; j++) {
    const w = Math.floor(
      j * (0.22 + rng() * 0.09) * (1 - 0.41 * ((j % Math.ceil(size / 8)) / Math.ceil(size / 8))),
    )
    line(x, top + j, x - w, top + j + w * 0.48, ink, 2)
    line(x, top + j, x + w, top + j + w * 0.48, ink, 2)
    if (rng() > 0.52) line(x + w, top + j + w * 0.48, x + w * 0.57, top + j + w * 0.31, light)
  }
}
export function valley(ctx: Context) {
  const { width: w, height: h } = ctx.canvas
  const { r, dot, oval, line } = tools(ctx),
    rng = random(7391)
  const lake = Math.floor(h * 0.66)
  sky(ctx, ['#142043', '#283b74', '#535998', '#a67aa6', '#fa9986', '#ffcc85'], lake)
  for (let i = 0; i < (w * h) / 320; i++) {
    const x = rng() * w,
      y = rng() * lake * 0.63
    if (i % 23 === 0) {
      r(x - 1, y, 3, 1, '#ffd790')
      r(x, y - 2, 1, 5, '#ffe1aa')
    }
    dot(x, y, i % 3 ? '#ffffff99' : '#fff3b9')
  }
  const mx = Math.round(0.085 * w),
    my = Math.round(h * 0.16)
  oval(mx - 10, my - 10, 21, 21, '#ffcc7733')
  oval(mx - 7, my - 7, 15, 15, '#fff1ae')
  oval(mx - 4, my - 9, 14, 14, '#36477d')
  for (let i = 0; i < 26; i++) {
    const cx = rng() * w,
      cy = lake * (0.46 + 0.44 * rng())
    for (let n = 0; n < 10; n++) {
      const a = cx + rng() * 56,
        b = cy + rng() * 6
      r(a, b, rng() * 37, 1 + rng() * 2, '#ffcb9d51')
      r(a + 1, b + 2, 13, 1, '#ffdda733')
    }
  }
  // Broken ridges in three planes, with warm light on the west-facing slopes.
  for (let j = 0; j < 3; j++) {
    const c = ['#94628a', '#5b5380', '#373e68'][j]
    let noise = 0
    for (let x = 0; x < w; x++) {
      noise = noise * 0.91 + rng() * 2.4 - 1.2
      const y = Math.floor(
        lake -
          h *
            (0.17 -
              0.054 * j +
              0.047 * Math.sin(x / 28 + 3 * j) +
              0.018 * Math.sin(x / 8 + j) +
              0.01 * Math.sin(x / 4)) +
          noise,
      )
      r(x, y, 1, lake - y, c)
      if (j === 0 && Math.cos(x / 28) > 0) r(x, y, 1, rng() * 4, '#c67b8e')
      if (j === 2 && rng() < 0.38) pine(ctx, x, y + 4, 4 + rng() * 9, c, c, rng)
    }
  }
  for (let i = 0; i < 39; i++) {
    const x = rng() * w,
      y = lake - 1 - rng() * 5
    r(x, y - 4, 7, 5, '#282a4f')
    for (let j = 0; j < 4; j++) r(x - 1 + j, y - 4 - j, 9 - 2 * j, 1, '#522f52')
    r(x + 1, y - 3, 1, 2, '#ffb555')
    r(x + 4, y - 3, 2, 1, '#ffea84')
  }
  for (let j = lake; j < h; j++)
    r(0, j, w, 1, mix('#976891', '#152b50', Math.min(1, (j - lake) / (0.19 * h))))
  for (let i = 0; i < w * 2; i++)
    r(rng() * w, lake + rng() * h * 0.2, 1 + rng() * 8, 1, i % 7 ? '#a297c353' : '#f6b393a1')
  for (let j = 0; j < 3; j++) {
    const c = ['#25395a', '#192847', '#111b36'][j]
    for (let x = 0; x < w; x++) {
      const edge = Math.pow(Math.abs(x / w - 0.5) * 2, 6)
      const y = h * (0.81 + j * 0.07 - 0.15 * edge) + 4 * Math.sin(x / 19 + j) + rng() * 3
      r(x, y, 1, h - y, c)
      if (rng() < 0.125)
        pine(
          ctx,
          x,
          y + 6,
          Math.floor((10 + rng() * 36) * (1 + edge * 1.6)),
          c,
          ['#364a66', '#223958', '#162b45'][j],
          rng,
        )
    }
  }
  for (let i = 0; i < w * 1.5; i++) {
    const x = rng() * w,
      y = h - rng() * h * 0.085
    line(x, y, x + 2, y - 4, '#20344b')
    if (i % 4 === 0) r(x + 2, y - 4, 2, 1, i % 3 ? '#635076' : '#a5626c')
  }
  for (let i = 0; i < w / 6; i++) {
    const x = rng() * w,
      y = h * (0.62 + rng() * 0.37)
    oval(x - 2, y - 2, 5, 5, '#ffb12c15')
    dot(x, y, '#ffdc78')
  }
}

// Shared portrait scenery, drawn at the pixel grid of the standing character.
export function meadow(ctx: Context) {
  const { r, dot, oval } = tools(ctx),
    rand = random(410)
  sky(ctx, ['#48a3fa', '#69bbff', '#b6ebff'], 30)
  // Cumulus edges in two stepped bands.
  for (const [cx, cy, size] of [
    [-1, 14, 7],
    [4, 16, 5],
    [8, 18, 3],
    [32, 11, 8],
    [26, 14, 5],
    [23, 17, 3],
    [18, 20, 3],
  ]) {
    oval(cx - size, cy - size + 3, size * 2 + 1, size * 2, '#a3d8ff')
    oval(cx - size, cy - size + 1, size * 2 + 1, size * 2 - 1, '#e8f8ff')
    r(cx - size, cy + 1, size * 2, 2, '#cfedff')
  }
  for (let x = 0; x < 32; x++) {
    const ridge = Math.round(24 + 3 * Math.sin((x - 6) * 0.26) + rand() * 1.5)
    r(x, ridge, 1, 26, '#5597b8')
    r(x, ridge + 2, 1, 20, '#42829e')
    const hill = Math.round(23 + 9 * Math.sin((x + 1) * 0.104) + rand())
    r(x, hill, 1, 25, '#44b7a0')
    r(x, hill + 2, 1, 18, '#278e87')
    for (let j = 0; j < 4; j++) dot(x, hill + Math.floor(rand() * 8), j % 2 ? '#56c8a9' : '#339898')
  }
  for (let j = 0; j < 29; j++) {
    const x = Math.floor(rand() * 32),
      y = Math.floor(32 + rand() * 4)
    r(x, y - 2, 1, 6, '#145e51')
    r(x - 1, y, 3, 3, '#176f56')
    dot(x, y - 2, '#46a956')
  }
  for (let x = 0; x < 32; x++) {
    const crest = Math.round(31 + Math.pow((x - 15) / 8, 2) + rand() * 2)
    r(x, crest, 1, 18, '#55b938')
    r(x, crest + 1, 1, 17, '#288c2f')
    r(x, crest + 3, 1, 16, '#186728')
    if (rand() < 0.5) dot(x, crest - 1, '#96df42')
    for (let y = crest + 2; y < 48; y++) {
      if (rand() < 0.26) dot(x, y, rand() > 0.5 ? '#1b792d' : '#145722')
    }
  }
  oval(6, 39, 20, 5, '#105224')
  oval(9, 40, 14, 3, '#0c4421')
  for (const [x, y] of [
    [0, 42],
    [3, 39],
    [5, 45],
    [26, 39],
    [28, 45],
    [31, 42],
    [18, 46],
    [11, 47],
  ]) {
    r(x, y, 1, 3, '#49a535')
    dot(x - 1, y + 1, '#338331')
    dot(x + 1, y, '#88cb45')
  }
}
