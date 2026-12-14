import { useState } from 'react'
import { dayKey } from '../lib/date'
import { progressNow, treeIds } from '../lib/goals'
import type { Actions } from '../lib/store'
import { weekRangeLabel } from '../lib/week'
import type { AppData, Goal } from '../types'
import { GoalForm } from './GoalForm'
import { TaskRow } from './Today'

type Props = {
  data: AppData
  actions: Actions
  goal: Goal
  onBack: () => void
  onOpen: (id: string) => void
}

export function GoalDetail({ data, actions, goal, onBack, onOpen }: Props) {
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState('')
  const [date, setDate] = useState(dayKey(0))

  const ids = new Set(treeIds(data.goals, goal.id))
  const tasks = data.tasks.filter((t) => t.goalId && ids.has(t.goalId)).sort((a, b) => a.date.localeCompare(b.date))
  const weeks = data.weekGoals.filter((w) => w.goalId && ids.has(w.goalId)).sort((a, b) => b.weekStart.localeCompare(a.weekStart))
  const children = data.goals.filter((g) => g.parentId === goal.id && !g.archived)
  const parent = data.goals.find((g) => g.id === goal.parentId)
  const area = data.areas.find((a) => a.id === goal.areaId)
  const pct = Math.round(progressNow(data, goal) * 100)
  const period = goal.horizon === 'year' ? `${goal.year}년 올해 목표` : `${goal.year}년 ${goal.quarter}분기`

  if (editing) {
    return (
      <div className="page">
        <button className="text-btn back" onClick={() => setEditing(false)}>
          ‹ 돌아가기
        </button>
        <GoalForm
          goals={data.goals}
          areas={data.areas}
          initial={goal}
          onCancel={() => setEditing(false)}
          onSave={(input) => {
            actions.updateGoal(goal.id, input)
            setEditing(false)
          }}
        />
      </div>
    )
  }

  return (
    <div className="page">
      <header className="top">
        <button className="text-btn back" onClick={onBack}>
          ‹ 목표
        </button>
      </header>

      <section className="card">
        <div className="goal-top">
          {area && <span className="dot" style={{ background: area.color }} />}
          <span className="goal-title big">{goal.title}</span>
        </div>
        <p className="small muted">
          {period}
          {parent ? ` · ${parent.title} 아래` : ''}
        </p>
        <div className="progress tall">
          <span style={{ width: `${pct}%`, background: area?.color ?? 'var(--text)' }} />
        </div>
        <p className="pct-big">
          {pct}% {goal.done && <span className="done-badge">완료</span>}
        </p>
        {goal.mode === 'manual' ? (
          <div className="stepper">
            <button className="ghost-btn half" onClick={() => actions.stepGoalValue(goal.id, -1)}>
              −1
            </button>
            <span className="step-value">
              {goal.current}/{goal.target}
              {goal.unit}
            </span>
            <button className="primary-btn half" onClick={() => actions.stepGoalValue(goal.id, 1)}>
              +1
            </button>
          </div>
        ) : (
          <p className="small muted">
            연결된 할 일 {tasks.length}개 · 주간 목표 {weeks.length}개 중 끝낸 것으로 계산해요.
          </p>
        )}
      </section>

      {children.length > 0 && (
        <section className="card">
          <h2 className="card-title">분기 목표</h2>
          {children.map((c) => (
            <button key={c.id} className="list-row" onClick={() => onOpen(c.id)}>
              <span>{c.title}</span>
              <span className="muted small">{Math.round(progressNow(data, c) * 100)}% ›</span>
            </button>
          ))}
        </section>
      )}

      <section className="card">
        <h2 className="card-title">주간 목표</h2>
        {weeks.length === 0 && <p className="small muted">아직 연결된 주간 목표가 없어요. 이번 주 탭에서 목표를 골라 연결해 보세요.</p>}
        {weeks.map((w) => (
          <div key={w.id} className="list-row static">
            <button className="check-btn" aria-pressed={w.done} onClick={() => actions.toggleWeekGoal(w.id)}>
              {w.done ? '✓' : ''}
            </button>
            <span className={`grow ${w.done ? 'struck' : ''}`}>{w.text}</span>
            <span className="muted small">{weekRangeLabel(w.weekStart)}</span>
          </div>
        ))}
      </section>

      <section className="card">
        <h2 className="card-title">할 일</h2>
        {tasks.length === 0 && <p className="small muted">아직 연결된 할 일이 없어요.</p>}
        <ul className="task-list">
          {tasks.map((t) => (
            <TaskRow
              key={t.id}
              task={t}
              area={area ?? null}
              onToggle={() => actions.toggleTask(t.id)}
              onMenu={() => {
                if (window.confirm(`“${t.title}” 할 일을 지울까요?`)) actions.deleteTask(t.id)
              }}
            />
          ))}
        </ul>
        <form
          className="add-form"
          onSubmit={(e) => {
            e.preventDefault()
            if (!title.trim()) return
            actions.addTask(title, goal.areaId, date, goal.id)
            setTitle('')
          }}
        >
          <input className="text-input" value={title} placeholder="이 목표의 할 일을 적어요" onChange={(e) => setTitle(e.target.value)} />
          <input type="date" className="text-input" value={date} onChange={(e) => setDate(e.target.value)} />
          <button className="primary-btn" type="submit" disabled={!title.trim()}>
            이 목표에 할 일 추가
          </button>
        </form>
        <p className="small muted">
          할 일 목록에서 ··· 를 누르면 지워요. 날짜와 체크는 오늘·이번 주 탭에서 해요.
        </p>
      </section>

      <section className="card">
        <div className="plan-nav">
          <button className="ghost-btn half" onClick={() => actions.toggleGoalDone(goal.id)}>
            {goal.done ? '완료 취소' : '목표 완료 표시'}
          </button>
          <button className="ghost-btn half" onClick={() => setEditing(true)}>
            수정
          </button>
        </div>
        <div className="plan-nav">
          <button className="ghost-btn half" onClick={() => actions.setGoalArchived(goal.id, !goal.archived)}>
            {goal.archived ? '보관 해제' : '보관하기'}
          </button>
          <button
            className="ghost-btn half danger-text"
            onClick={() => {
              if (window.confirm(`“${goal.title}” 목표를 지울까요? 연결된 할 일은 남아요.`)) {
                actions.deleteGoal(goal.id)
                onBack()
              }
            }}
          >
            삭제
          </button>
        </div>
      </section>
    </div>
  )
}
