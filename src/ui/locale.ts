// Keep stored category and slot identifiers independent of future translations.
const zhCN = {
  locale: 'zh-CN',
  tabs: [
    '物品栏',
    '技能',
    '社交',
    '地图',
    '衣柜',
    '特殊物品与能力',
    '成就',
    '动物',
    '载具',
    '设置',
  ],
  demo: '演示存档',
  personal: '个人存档',
  saved: '已保存至本机',
  saving: '保存中…',
} as const
export const language = zhCN
export const formatDate = (day: string) =>
  new Intl.DateTimeFormat(language.locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(day + 'T12:00:00'))
export const weekday = (day: string) =>
  new Intl.DateTimeFormat(language.locale, { weekday: 'long' }).format(new Date(day + 'T12:00:00'))
