import { z } from 'zod'

export const categories = [
  '电子产品',
  '服装',
  '鞋履',
  '饰品',
  '包袋',
  '家居用品',
  '书籍',
  '收藏品',
  '纪念品',
  '消耗品',
  '蔬菜',
  '其他物品',
]
export const slots = [
  '头部',
  '眼镜',
  '上衣',
  '外套',
  '下装',
  '鞋履',
  '手表',
  '饰品',
  '包袋',
  '随身电子设备',
  '左戒指',
  '右戒指',
] as const
export type Slot = (typeof slots)[number]
export const statuses = ['在用', '闲置', '已损坏', '已出售', '已赠送', '已遗失', '已退役'] as const
export const icons = {
  seeds: '防风草种子',
  laptop: '笔记本电脑',
  phone: '手机',
  headphones: '耳机',
  camera: '相机',
  game: '掌机',
  watch: '手表',
  keyboard: '键盘',
  tablet: '平板',
  mouse: '鼠标',
  bag: '双肩包',
  handbag: '手提包',
  cap: '帽子',
  straw: '草帽',
  berries: '浆果',
  watering: '浇水壶',
  top: '上衣',
  shirt: '衬衫',
  dress: '连衣裙',
  coat: '夹克',
  sweater: '毛衣',
  pants: '长裤',
  skirt: '短裙',
  shoe: '运动鞋',
  boot: '皮靴',
  glasses: '眼镜',
  scarf: '围巾',
  ring: '戒指',
  book: '书本',
  mug: '马克杯',
  bottle: '水瓶',
  plant: '盆栽',
  guitar: '吉他',
  bear: '玩偶',
  letter: '信件',
  flower: '花朵',
  apple: '苹果',
  vegetable: '蔬菜',
  meal: '餐食',
  medicine: '药品',
  toiletries: '洗护用品',
  key: '钥匙',
  crystal: '水晶',
  box: '收纳箱',
  umbrella: '雨伞',
  coin: '金币',
  pencil: '铅笔',
  cake: '蛋糕',
  ticket: '车票',
  ball: '篮球',
} as const
export type IconName = keyof typeof icons
export const styles = {
  头部: ['棒球帽', '针织帽', '草帽'],
  眼镜: ['圆框眼镜', '墨镜'],
  上衣: ['短袖', '条纹衫', '连帽衫'],
  外套: ['夹克', '风衣'],
  下装: ['长裤', '短裙', '短裤'],
  鞋履: ['运动鞋', '短靴'],
  手表: ['腕表'],
  左戒指: ['戒指'],
  右戒指: ['戒指'],
  饰品: ['围巾', '项链'],
  包袋: ['双肩包', '斜挎包'],
  随身电子设备: ['耳机', '手持设备'],
} satisfies Record<Slot, string[]>
export const palette = [
  '#4784c8',
  '#2e486c',
  '#6e5ea5',
  '#d45845',
  '#ef9351',
  '#f4be45',
  '#469b75',
  '#85b84e',
  '#d97794',
  '#955b3c',
  '#343443',
  '#e6e4da',
]
const cuts = [
  '侧分短发',
  '齐耳短发',
  '及肩发',
  '长直发',
  '低马尾',
  '双辫',
  '盘发',
  '短卷发',
  '长卷发',
  '高髻',
  '中长发',
  '双马尾',
  '短刺发',
  '波波头',
  '长辫',
  '低双髻',
  '侧马尾',
]
export const hairStyles = [
  '蓬松短发',
  '披肩长发',
  '高马尾',
  '利落短发',
  '双丸子',
  '寸头',
  ...cuts.flatMap((cut) =>
    ['偏分', '齐刘海', '中分', '斜刘海'].map((fringe) => cut + ' · ' + fringe),
  ),
] as const
const text = z.string().max(5000)
const name = z.string().trim().min(1).max(100)
const uid = z.string().regex(/^[a-zA-Z0-9-]{1,80}$/)
const color = z.string().regex(/^#[0-9a-f]{6}$/i)
const amount = z.int().nonnegative().max(9999999999999)
const date = z.iso.date().refine((v) => v >= '1000-01-01')
const optionalDate = z.union([date, z.literal('')])
export const profileSchema = z.object({
  name,
  nick: text,
  companion: text.optional(),
  home: text.optional(),
  favoriteThing: text.optional(),
  pet: z.enum(['猫', '狗']).optional(),
  hat: z.int().min(0).max(122).optional(),
  boots: z.int().min(0).max(18).optional(),
  shirt: z.int().min(0).max(302).optional(),
  bottoms: z.int().min(0).max(17).optional(),
  pantsColor: color.optional(),
  accessory: z.int().min(0).max(30).optional(),
  birth: optionalDate,
  gender: text,
  skin: color,
  hair: z.enum(hairStyles),
  hairColor: color,
  eyes: color,
  body: z.enum(['标准', '纤细', '宽肩']),
  height: text,
  weight: text,
  job: text,
  city: text,
  org: text,
  bio: text,
  goal: text,
})
export const baseProfile: Profile = {
  name: '旅行者',
  nick: '',
  birth: '',
  gender: '',
  skin: '#ffbd85',
  hair: '蓬松短发',
  hairColor: '#79412e',
  eyes: '#53312a',
  body: '标准',
  height: '',
  weight: '',
  job: '',
  city: '',
  org: '',
  bio: '',
  goal: '',
}
export const itemSchema = z
  .object({
    id: uid,
    pos: z.int().min(0).max(999999),
    name,
    nick: text,
    brand: text,
    model: text,
    category: name,
    tags: text,
    location: text,
    icon: z.enum(Object.keys(icons) as IconName[]),
    tint: color,
    custom: uid.optional(),
    variant: z
      .discriminatedUnion('kind', [
        z.object({ kind: z.literal('hat'), no: z.int().min(1).max(122) }),
        z.object({ kind: z.literal('boots'), no: z.int().min(1).max(18) }),
      ])
      .optional(),
    photos: z.array(uid),
    wear: z
      .object({ slot: z.enum(slots), style: name, color })
      .refine((w) => styles[w.slot].includes(w.style))
      .optional(),
    qty: z.int().positive().max(999999),
    price: amount,
    value: amount,
    repair: amount,
    proceeds: amount,
    uses: z.int().nonnegative().max(99999999),
    acquired: date,
    method: text,
    expiry: optionalDate,
    status: z.enum(statuses),
    ended: optionalDate,
    note: text,
    favorite: z.boolean(),
  })
  .refine(
    (i) =>
      (statuses.indexOf(i.status) < 3 ? !i.ended : i.ended >= i.acquired) &&
      (i.status === '已出售' || i.proceeds === 0),
  )
const gearSchema = z.partialRecord(z.enum(slots), uid)
const lookSchema = z.object({ id: uid, name, gear: gearSchema })
const dailySchema = z.object({ day: date, gear: gearSchema, seq: z.int().positive() })
export const CAPACITY = 120
export const ACHIEVEMENT_LIMIT = 30
export const STAR_COUNT = 13
const rating = z.int().min(0).max(10)
const entry = { id: uid, name, note: text }
const skill = z.object({
  ...entry,
  level: rating,
  icon: z.enum(Object.keys(icons) as IconName[]),
  color,
})
const person = z.object({
  ...entry,
  talked: optionalDate.optional(),
  gifts: z.tuple([optionalDate, optionalDate]).optional(),
  relationship: text,
  affinity: rating,
  portrait: profileSchema,
})
const achievement = z.object({
  ...entry,
  pos: z
    .int()
    .min(0)
    .max(ACHIEVEMENT_LIMIT - 1),
  star: z
    .int()
    .min(0)
    .max(STAR_COUNT - 1),
  completed: optionalDate,
})
export type Skill = z.infer<typeof skill>
export type Person = z.infer<typeof person>
export type Achievement = z.infer<typeof achievement>
const unique = (rows: { id: string }[]) => new Set(rows.map((row) => row.id)).size === rows.length
export const collections = ['动物', '特殊物品与能力', '载具'] as const
export const symbols = {
  cat: '猫',
  dog: '狗',
  bird: '鸟',
  rabbit: '兔子',
  fish: '鱼',
  diploma: '证书',
  passport: '护照',
  license: '驾照',
  talent: '能力',
  car: '汽车',
  bike: '自行车',
  scooter: '摩托车',
  train: '列车',
} as const
const record = z.object({
  ...entry,
  group: z.enum(collections),
  symbol: z.enum(Object.keys(symbols) as (keyof typeof symbols)[]),
  kind: text,
  date: optionalDate,
  expiry: optionalDate,
})
export type LifeRecord = z.infer<typeof record>
export type Collection = LifeRecord['group']
const visit = z
  .object({ start: date, end: optionalDate, purpose: text })
  .refine((v) => !v.end || v.end >= v.start)
const city = z.object({
  ...entry,
  region: text,
  map: uid.optional(),
  photos: z.array(uid),
  visits: z.array(visit),
})
export type City = z.infer<typeof city>
export const deltaSchema = z.object({
  cities: z.array(city).refine(unique).optional(),
  records: z.array(record).refine(unique).optional(),
  showAnimals: z.boolean().optional(),
  showVehicles: z.boolean().optional(),
  homeLevel: z.int().min(1).max(4).optional(),
  assetOverride: amount.nullable().optional(),
  skills: z.array(skill).refine(unique).optional(),
  people: z.array(person).refine(unique).optional(),
  achievements: z
    .array(achievement)
    .max(ACHIEVEMENT_LIMIT)
    .refine(unique)
    .refine((rows) => new Set(rows.map((r) => r.pos)).size === rows.length)
    .optional(),
  profile: profileSchema.optional(),
  items: z.array(itemSchema).optional(),
  remove: uid.optional(),
  gear: gearSchema.optional(),
  funds: amount.optional(),
  unit: z.string().trim().min(1).max(8).optional(),
  looks: z.array(lookSchema).optional(),
  daily: dailySchema.optional(),
})
export const eventSchema = z.object({
  seq: z.int().positive(),
  id: uid,
  day: date,
  time: z.string().regex(/^\d\d:\d\d$/),
  label: z.string().min(1).max(300),
  change: deltaSchema,
  mark: z
    .object({ day: date, seq: z.int().positive(), name, note: text, photos: z.array(uid) })
    .optional(),
})
export type Profile = z.infer<typeof profileSchema>
export type Item = z.infer<typeof itemSchema>
export type Gear = z.infer<typeof gearSchema>
export type Change = z.infer<typeof deltaSchema>
export type Revision = z.infer<typeof eventSchema>
export type State = {
  cities: City[]
  records: LifeRecord[]
  showAnimals: boolean
  showVehicles: boolean
  homeLevel: number
  assetOverride: number | null
  skills: Skill[]
  people: Person[]
  achievements: Achievement[]
  profile?: Profile
  items: Item[]
  gear: Gear
  funds: number
  unit: string
  looks: z.infer<typeof lookSchema>[]
  days: z.infer<typeof dailySchema>[]
}
export const initial = (): State => ({
  cities: [],
  records: [],
  showAnimals: true,
  showVehicles: true,
  homeLevel: 1,
  assetOverride: null,
  skills: [],
  people: [],
  achievements: [],
  items: [],
  gear: {},
  funds: 0,
  unit: '¥',
  looks: [],
  days: [],
})
export const id = () =>
  crypto.randomUUID?.() ??
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) =>
    b.toString(16).padStart(2, '0'),
  ).join('')
export type Media = { id: string; data: string }
export type Mode = 'demo' | 'personal'
export interface ItemAssistant {
  recognize(image: Blob): Promise<Partial<Pick<Item, 'name' | 'category' | 'tags'>>>
  removeBackground(image: Blob): Promise<Blob>
  pixelate(image: Blob): Promise<Blob>
  garment(image: Blob, slot: Slot): Promise<NonNullable<Item['wear']>>
}
