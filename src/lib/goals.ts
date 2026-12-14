import type { AppData, Goal } from '../types'

// '지금' 을 나타내는 아주 큰 시각 (문자열 비교용)
export const NOW = '9999-12-31T23:59:59.999Z'

export function currentYear(): number {
  return new Date().getFullYear()
}

export function currentQuarter(): 1 | 2 | 3 | 4 {
  return (Math.floor(new Date().getMonth() / 3) + 1) as 1 | 2 | 3 | 4
}

// 목표 아래에 연결된 모든 목표(분기 → 주간 → 할 일 흐름의 중간 단계)의 id 목록
export function treeIds(goals: Goal[], id: string): string[] {
  const out = [id]
  for (const c of goals.filter((g) => g.parentId === id)) out.push(...treeIds(goals, c.id))
  return out
}

// 특정 시각(at)에 목표가 몇 % 진행됐는지 (0~1)
// auto: 연결된 할 일·주간 목표 중 at 이전에 만들어진 것 가운데 at 이전에 끝낸 비율 (하위 목표 포함)
// manual: at 이전에 기록된 마지막 숫자 ÷ 목표 숫자
export function progressAt(data: AppData, goal: Goal, at: string = NOW): number {
  if (goal.mode === 'manual') {
    const past = goal.history.filter((h) => h.at < at)
    const value = past.length ? past[past.length - 1].value : 0
    return goal.target && goal.target > 0 ? Math.min(1, value / goal.target) : 0
  }
  const ids = new Set(treeIds(data.goals, goal.id))
  const tasks = data.tasks.filter((t) => t.goalId && ids.has(t.goalId) && t.createdAt < at)
  const weeks = data.weekGoals.filter((w) => w.goalId && ids.has(w.goalId) && w.createdAt < at)
  const total = tasks.length + weeks.length
  if (total === 0) return 0
  const done =
    tasks.filter((t) => t.done && t.doneAt && t.doneAt < at).length +
    weeks.filter((w) => w.done && w.doneAt && w.doneAt < at).length
  return done / total
}

// 지금 진행률 (사용자가 완료 표시하면 100%)
export function progressNow(data: AppData, goal: Goal): number {
  if (goal.done) return 1
  return progressAt(data, goal, NOW)
}

// 목표 상세에서 쓰는 '연결된 항목' 개수
export function linkedCounts(data: AppData, goal: Goal) {
  const ids = new Set(treeIds(data.goals, goal.id))
  return {
    tasks: data.tasks.filter((t) => t.goalId && ids.has(t.goalId)).length,
    weeks: data.weekGoals.filter((w) => w.goalId && ids.has(w.goalId)).length,
  }
}
