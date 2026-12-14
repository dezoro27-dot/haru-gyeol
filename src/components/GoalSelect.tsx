import type { Goal } from '../types'

// 목표 연결 고르기 (선택 안 해도 됨)
export function GoalSelect({
  goals,
  value,
  onChange,
  compact = false,
}: {
  goals: Goal[]
  value: string | null
  onChange: (id: string | null) => void
  compact?: boolean
}) {
  return (
    <select
      className={compact ? 'mini-select' : 'text-input goal-select'}
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value || null)}
      aria-label="목표 연결"
    >
      <option value="">목표 연결 안 함</option>
      {goals.map((g) => (
        <option key={g.id} value={g.id}>
          {g.horizon === 'year' ? '[올해] ' : `[${g.quarter}분기] `}
          {g.title}
        </option>
      ))}
    </select>
  )
}

// 목표 이름 태그 (할 일·주간 목표에 작게 표시)
export function GoalTag({ name }: { name: string }) {
  return <span className="goal-tag">{name}</span>
}
