export type Context = CanvasRenderingContext2D
export function random(seed: number) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
export function mix(a: string, b: string, t: number) {
  let s = '#'
  for (const i of [1, 3, 5])
    s += Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t)
      .toString(16)
      .padStart(2, '0')
  return s
}
export const shade = (c: string, v: number) => mix(c, v < 0 ? '#200f2b' : '#fff9d8', Math.abs(v))
export function tools(ctx: Context) {
  const r = (x: number, y: number, w: number, h: number, c: string) => {
    ctx.fillStyle = c
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
  }
  const dot = (x: number, y: number, c: string) => r(x, y, 1, 1, c)
  const oval = (x: number, y: number, w: number, h: number, c: string) => {
    for (let j = 0; j < h; j++) {
      const inset = Math.floor(((1 - Math.sqrt(1 - ((2 * j + 1) / h - 1) ** 2)) * w) / 2)
      r(x + inset, y + j, w - 2 * inset, 1, c)
    }
  }
  const round = (x: number, y: number, w: number, h: number, c: string, edge = 1) => {
    r(x + edge, y, w - edge * 2, h, c)
    r(x, y + edge, w, h - edge * 2, c)
  }
  function line(x: number, y: number, u: number, v: number, c: string, size = 1) {
    const n = Math.max(Math.abs(u - x), Math.abs(v - y), 1)
    for (let i = 0; i <= n; i++) r(x + ((u - x) * i) / n, y + ((v - y) * i) / n, size, size, c)
  }
  return { r, dot, oval, round, line }
}
// Outline the union of the painted shapes, preserving interior highlights.
export function outline(ctx: Context, color = '#432636') {
  const { width: w, height: h } = ctx.canvas
  const data = ctx.getImageData(0, 0, w, h).data
  const filled = (x: number, y: number) => data[4 * (y * w + x) + 3] > 0
  ctx.fillStyle = color
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (
        !filled(x, y) &&
        (filled(x - 1, y) || filled(x + 1, y) || filled(x, y + 1) || filled(x, y - 1))
      )
        ctx.fillRect(x, y, 1, 1)
}
