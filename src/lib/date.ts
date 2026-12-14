const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']

// 기기 현지 시간 기준 YYYY-MM-DD (UTC로 바꾸면 자정 전후가 틀어져요)
export function dayKey(offsetDays = 0, base: Date = new Date()): string {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + offsetDays)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function formatKoreanDate(key: string): string {
  const [y, m, d] = key.split('-').map(Number)
  const wd = WEEKDAYS[new Date(y, m - 1, d).getDay()]
  return `${y}년 ${m}월 ${d}일 (${wd})`
}
