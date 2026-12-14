// Two-digit years have a fixed century pivot so a saved entry is unambiguous.
export function parseDay(raw: string): string | null {
  const text = raw.trim()
  if (!text) return ''
  const match = /^(\d{1,2}|\d{4})\s*([/.-])\s*(\d{1,2})\s*\2\s*(\d{1,2})$/.exec(text)
  if (!match) return null
  const y = Number(match[1])
  const year = match[1].length === 4 ? y : y + (y <= 26 ? 2000 : 1900)
  const m = Number(match[3]),
    d = Number(match[4])
  if (year < 1927 || m < 1 || m > 12 || d < 1 || d > new Date(Date.UTC(year, m, 0)).getUTCDate())
    return null
  return [year, String(m).padStart(2, '0'), String(d).padStart(2, '0')].join('-')
}
export function shortDay(value: string) {
  if (!value) return ''
  const [year, m, d] = value.split('-')
  return [year >= '1927' && year <= '2026' ? year.slice(-2) : year, Number(m), Number(d)].join('/')
}
export function dateError(raw: string, min = '1927-01-01', max?: string) {
  const iso = parseDay(raw)
  if (iso === null) return '请输入有效日期，例如 06/5/16。年份须从 1927 年开始'
  if (iso && iso < min) return '日期不能早于 ' + shortDay(min)
  if (iso && max && iso > max) return '日期不能晚于 ' + shortDay(max)
  return ''
}
export const birthLimit = (day: string) => (day < '2026-12-31' ? day : '2026-12-31')
