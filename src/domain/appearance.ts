import { hairStyles, type Profile } from './model'
export const skins = [
  '#ffc89b',
  '#fadbc0',
  '#ffb68e',
  '#e9a26f',
  '#df9062',
  '#b9774f',
  '#875238',
  '#59342d',
  '#fff0de',
  '#ffdfb5',
  '#efc79f',
  '#eab689',
  '#f4a17a',
  '#cd8466',
  '#a66046',
  '#8f4d32',
  '#734938',
  '#543327',
  '#d59681',
  '#ebb19d',
  '#c39475',
  '#b87c60',
  '#855d50',
  '#482d28',
]
const fabrics = [
  '#893638',
  '#4d80bc',
  '#418962',
  '#d2824d',
  '#9876ba',
  '#f4eac8',
  '#384151',
  '#c5597f',
]
export const shirts = Array.from({ length: 303 }, (_, i) => fabrics[i % 8])
export const newLook = {
  skin: skins[0],
  shirt: 0,
  bottoms: 0,
  accessory: 0,
  pantsColor: '#314ba2',

  gender: '男',
}
export function randomLook(full = false): Partial<Profile> {
  const n = (limit: number) => Math.floor(Math.random() * limit)
  return {
    hair: hairStyles[n(hairStyles.length)],
    skin: skins[n(skins.length)],
    shirt: n(full ? shirts.length : 112),
    bottoms: n(full ? 18 : 4),
    accessory: n(31),

    eyes: hsvToHex([n(100), 65, 48]),
    hairColor: hsvToHex([n(100), 48, 51]),
    pantsColor: hsvToHex([n(100), 65, 62]),
  }
}
export type HSV = [number, number, number]
export function hsvToHex([h, s, v]: HSV) {
  const component = (n: number) => {
    const k = (n + h * 0.06) % 6
    const x = (v / 100) * (1 - (s / 100) * Math.max(0, Math.min(k, 4 - k, 1)))
    return Math.round(x * 255)
      .toString(16)
      .padStart(2, '0')
  }
  return '#' + component(5) + component(3) + component(1)
}
export function fromHex(hex: string): HSV {
  const [r, g, b] = [1, 3, 5].map((n) => parseInt(hex.slice(n, n + 2), 16) / 255)
  const max = Math.max(r, g, b),
    delta = max - Math.min(r, g, b)
  const h = !delta
    ? 0
    : (max === r ? (g - b) / delta + 6 : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4) % 6
  return [
    Math.round((h / 6) * 100),
    Math.round(max ? (100 * delta) / max : 0),
    Math.round(max * 100),
  ]
}
