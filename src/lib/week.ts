// 날짜 계산: 한 주는 월요일~일요일
const pad = (n: number) => String(n).padStart(2, '0')

export const WEEKDAY_LABELS = ['월', '화', '수', '목', '금', '토', '일']

export function parseKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function toKey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function addDays(key: string, n: number): string {
  const d = parseKey(key)
  d.setDate(d.getDate() + n)
  return toKey(d)
}

// 그 날짜가 속한 주의 월요일
export function mondayOf(key: string): string {
  const d = parseKey(key)
  const wd = (d.getDay() + 6) % 7 // 월=0 ... 일=6
  d.setDate(d.getDate() - wd)
  return toKey(d)
}

export function weekDays(start: string): string[] {
  return Array.from({ length: 7 }, (_, i) => addDays(start, i))
}

export function weekRangeLabel(start: string): string {
  const fmt = (k: string) => {
    const d = parseKey(k)
    return `${d.getMonth() + 1}월 ${d.getDate()}일`
  }
  return `${fmt(start)} ~ ${fmt(addDays(start, 6))}`
}
