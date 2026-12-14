import type { Habit, HabitLog } from '../types'
import { addDays, mondayOf, parseKey, weekDays } from './week'

// 그 날 이 습관을 해야 하는 날인지 (주 N회는 매일 해야 하는 날은 없어서 항상 true)
export function scheduledOn(h: Habit, date: string): boolean {
  if (h.freq.type === 'daily' || h.freq.type === 'weekly') return true
  const wd = (parseKey(date).getDay() + 6) % 7 // 월=0 … 일=6
  return h.freq.days.includes(wd)
}

export function isDone(logs: HabitLog[], habitId: string, date: string): boolean {
  return logs.some((l) => l.habitId === habitId && l.date === date)
}

export function weekCount(logs: HabitLog[], habitId: string, weekStart: string): number {
  const days = weekDays(weekStart)
  return logs.filter((l) => l.habitId === habitId && days.includes(l.date)).length
}

// 이번 주 목표 횟수
export function weekTarget(h: Habit): number {
  if (h.freq.type === 'daily') return 7
  if (h.freq.type === 'weekly') return h.freq.times
  return h.freq.days.length
}

export function freqLabel(h: Habit): string {
  if (h.freq.type === 'daily') return '매일'
  if (h.freq.type === 'weekly') return `주 ${h.freq.times}회`
  const names = ['월', '화', '수', '목', '금', '토', '일']
  return h.freq.days.map((d) => names[d]).join('·')
}

// 연속 달성: 매일/요일 습관은 '일' 단위, 주 N회는 '주' 단위
// 오늘(이번 주)은 아직 안 했어도 끊기지 않은 것으로 봐요.
export function streakOf(h: Habit, logs: HabitLog[], today: string): { n: number; unit: '일' | '주' } {
  const mine = logs.filter((l) => l.habitId === h.id)
  if (h.freq.type === 'weekly') {
    const thisMonday = mondayOf(today)
    let n = 0
    for (let w = 0; w < 300; w++) {
      const ws = addDays(thisMonday, -7 * w)
      const c = weekCount(mine, h.id, ws)
      if (c >= h.freq.times) n++
      else if (w === 0) continue
      else break
    }
    return { n, unit: '주' }
  }
  let n = 0
  for (let i = 0; i < 800; i++) {
    const d = addDays(today, -i)
    if (!scheduledOn(h, d)) continue
    if (isDone(mine, h.id, d)) n++
    else if (i === 0) continue
    else break
  }
  return { n, unit: '일' }
}

export function habitsToday(habits: Habit[], today: string): Habit[] {
  return habits.filter((h) => !h.archived && scheduledOn(h, today))
}
