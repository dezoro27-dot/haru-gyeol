import { useState } from 'react'
import { dayKey } from '../lib/date'
import type { Actions } from '../lib/store'
import { addDays, mondayOf, parseKey, WEEKDAY_LABELS, weekDays, weekRangeLabel } from '../lib/week'
import type { Area, AppData, Goal, Task } from '../types'
import { AreaChip, TaskRow } from './Today'
import { GoalSelect } from './GoalSelect'
import { Sheet } from './Sheet'

type Props = {
  data: AppData
  actions: Actions
  weekStart: string
  onWeekChange: (weekStart: string) => void
  planning: boolean // '다음 주 계획' 흐름 중인지
  onFinishPlan: () => void
}

export function WeekScreen({ data, actions, weekStart, onWeekChange, planning, onFinishPlan }: Props) {
  const today = dayKey(0)
  const thisMonday = mondayOf(today)
  const days = weekDays(weekStart)
  const areaById = new Map(data.areas.map((a) => [a.id, a]))
  const pickable = data.areas.filter((a) => !a.hidden)
  const goals = data.weekGoals.filter((g) => g.weekStart === weekStart)
  const prevStart = addDays(weekStart, -7)
  const prevReview = data.reviews.find((r) => r.weekStart === prevStart)

  const [openDay, setOpenDay] = useState<string | null>(null)
  const [menuId, setMenuId] = useState<string | null>(null)
  const [step, setStep] = useState(0)

  // 계획 2단계: 지난 주에 못 끝낸 일 (지난 주 전체 중 미완료)
  const carry = data.tasks.filter((t) => t.date >= prevStart && t.date < weekStart && !t.done)
  const menuTask = data.tasks.find((t) => t.id === menuId) ?? null
  const activeGoals = data.goals.filter((g) => !g.archived)
  const goalNameById = new Map(data.goals.map((g) => [g.id, g.title]))

  return (
    <div className="page">
      <header className="week-head">
        <button className="icon-btn" aria-label="지난 주" onClick={() => onWeekChange(addDays(weekStart, -7))}>
          ‹
        </button>
        <div className="week-range">
          <p className="range">{weekRangeLabel(weekStart)}</p>
          {weekStart !== thisMonday && (
            <button className="text-btn small-link" onClick={() => onWeekChange(thisMonday)}>
              이번 주로
            </button>
          )}
        </div>
        <button className="icon-btn" aria-label="다음 주" onClick={() => onWeekChange(addDays(weekStart, 7))}>
          ›
        </button>
      </header>

      {prevReview?.next && (
        <p className="note-box small">지난주에 정한 한 가지: “{prevReview.next}”</p>
      )}

      {planning && (
        <section className="card plan-panel">
          <p className="label">다음 주 계획 · {step + 1}/3 단계</p>
          {step === 0 && <p>① 다음 주 핵심 목표를 1~3개 적어 주세요. 아래 ‘핵심 목표’에 적으면 돼요.</p>}
          {step === 1 && (
            <>
              <p>② 이번 주에 못 끝낸 일 중 가져갈 것을 골라 주세요.</p>
              {carry.length === 0 && <p className="small muted">가져갈 일이 없어요.</p>}
              {carry.map((t) => (
                <div className="carry-row" key={t.id}>
                  <span className="task-title">{t.title}</span>
                  <button className="small-btn" onClick={() => actions.moveTasks([t.id], addDays(t.date, 7))}>
                    가져오기
                  </button>
                </div>
              ))}
            </>
          )}
          {step === 2 && <p>③ 아래 날짜를 눌러 할 일을 배치해 보세요. 나중에 바꿔도 괜찮아요.</p>}
          <div className="plan-nav">
            <button className="text-btn" onClick={onFinishPlan}>
              건너뛰기
            </button>
            <span className="grow" />
            {step > 0 && (
              <button className="ghost-btn half" onClick={() => setStep(step - 1)}>
                이전
              </button>
            )}
            {step < 2 ? (
              <button className="primary-btn half" onClick={() => setStep(step + 1)}>
                다음
              </button>
            ) : (
              <button className="primary-btn half" onClick={onFinishPlan}>
                계획 끝내기
              </button>
            )}
          </div>
        </section>
      )}

      <section className="card">
        <h2 className="card-title">핵심 목표</h2>
        {goals.length === 0 && <p className="small muted">이번 주에 꼭 해낼 일을 1~3개 적어 보세요.</p>}
        <ul className="task-list">
          {goals.map((g) => {
            const area = g.areaId ? areaById.get(g.areaId) ?? null : null
            return (
              <li key={g.id} className={`task ${g.done ? 'done' : ''}`}>
                <button className="task-main" onClick={() => actions.toggleWeekGoal(g.id)} aria-pressed={g.done}>
                  <span className="check" style={g.done ? undefined : { borderColor: area?.color ?? '#CFC9C1' }}>
                    {g.done && '✓'}
                  </span>
                  <span className="task-title">{g.text}</span>
                </button>
                <GoalSelect
                  compact
                  goals={activeGoals}
                  value={g.goalId}
                  onChange={(id) => actions.updateWeekGoal(g.id, { goalId: id })}
                />
                <button
                  className="more-btn"
                  aria-label="목표 삭제"
                  onClick={() => {
                    if (window.confirm(`“${g.text}” 목표를 지울까요?`)) actions.deleteWeekGoal(g.id)
                  }}
                >
                  ×
                </button>
              </li>
            )
          })}
        </ul>
        {goals.length < 3 && (
          <GoalAdd
            pickable={pickable}
            goals={activeGoals}
            onAdd={(text, areaId, goalId) => actions.addWeekGoal(weekStart, text, areaId, goalId)}
          />
        )}
      </section>

      <section className="week-days">
        {days.map((day, i) => {
          const list = data.tasks.filter((t) => t.date === day)
          const done = list.filter((t) => t.done).length
          const colors = Array.from(new Set(list.map((t) => (t.areaId ? areaById.get(t.areaId)?.color : undefined)).filter(Boolean))) as string[]
          const open = openDay === day
          return (
            <div key={day} className={`day ${day === today ? 'is-today' : ''}`}>
              <button className="day-head" aria-expanded={open} onClick={() => setOpenDay(open ? null : day)}>
                <span className="day-name">{WEEKDAY_LABELS[i]}</span>
                <span className="day-num">{parseKey(day).getDate()}</span>
                <span className="day-dots">
                  {colors.map((c) => (
                    <span key={c} className="dot" style={{ background: c }} />
                  ))}
                </span>
                <span className="day-count">{list.length > 0 ? `${done}/${list.length}` : '–'}</span>
              </button>
              {open && (
                <div className="day-body">
                  <ul className="task-list">
                    {list.map((t) => (
                      <TaskRow
                        key={t.id}
                        task={t}
                        area={t.areaId ? areaById.get(t.areaId) ?? null : null}
                        goalName={t.goalId ? goalNameById.get(t.goalId) : undefined}
                        onToggle={() => actions.toggleTask(t.id)}
                        onMenu={() => setMenuId(t.id)}
                      />
                    ))}
                  </ul>
                  {list.length === 0 && <p className="small muted">이 날은 아직 할 일이 없어요.</p>}
                  <DayAdd
                    pickable={pickable}
                    goals={activeGoals}
                    onAdd={(text, areaId, goalId) => actions.addTask(text, areaId, day, goalId)}
                  />
                </div>
              )}
            </div>
          )
        })}
      </section>

      {menuTask && <MoveSheet task={menuTask} actions={actions} onClose={() => setMenuId(null)} />}

    </div>
  )
}

function GoalAdd({
  pickable,
  goals,
  onAdd,
}: {
  pickable: Area[]
  goals: Goal[]
  onAdd: (text: string, areaId: string | null, goalId: string | null) => void
}) {
  const [text, setText] = useState('')
  const [areaId, setAreaId] = useState<string | null>(null)
  const [goalId, setGoalId] = useState<string | null>(null)
  const submit = () => {
    if (!text.trim()) return
    onAdd(text, areaId, goalId)
    setText('')
    setGoalId(null)
  }
  return (
    <form
      className="add-form"
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
    >
      <input className="text-input" value={text} placeholder="이번 주 목표를 적어요" maxLength={60} onChange={(e) => setText(e.target.value)} />
      <div className="chips">
        {pickable.map((a) => (
          <AreaChip key={a.id} area={a} selected={areaId === a.id} onClick={() => setAreaId(a.id)} />
        ))}
        <button type="button" className={`chip ${areaId === null ? 'on' : ''}`} onClick={() => setAreaId(null)}>
          영역 없음
        </button>
      </div>
      <GoalSelect goals={goals} value={goalId} onChange={setGoalId} />
      <button className="primary-btn" type="submit" disabled={!text.trim()}>
        목표 추가
      </button>
    </form>
  )
}

function DayAdd({
  pickable,
  goals,
  onAdd,
}: {
  pickable: Area[]
  goals: Goal[]
  onAdd: (text: string, areaId: string | null, goalId: string | null) => void
}) {
  const [text, setText] = useState('')
  const [areaId, setAreaId] = useState<string | null>(pickable[0]?.id ?? null)
  const [goalId, setGoalId] = useState<string | null>(null)
  const submit = () => {
    if (!text.trim()) return
    onAdd(text, areaId, goalId)
    setText('')
    setGoalId(null)
  }
  return (
    <form
      className="add-form day-add"
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
    >
      <input className="text-input" value={text} placeholder="이 날 할 일을 적어요" onChange={(e) => setText(e.target.value)} />
      <div className="chips">
        {pickable.map((a) => (
          <AreaChip key={a.id} area={a} selected={areaId === a.id} onClick={() => setAreaId(a.id)} />
        ))}
        <button type="button" className={`chip ${areaId === null ? 'on' : ''}`} onClick={() => setAreaId(null)}>
          미분류
        </button>
      </div>
      <GoalSelect goals={goals} value={goalId} onChange={setGoalId} />
      <button className="primary-btn" type="submit" disabled={!text.trim()}>
        추가
      </button>
    </form>
  )
}

// 할 일을 다른 날짜로 옮기거나 지우는 메뉴
function MoveSheet({ task, actions, onClose }: { task: Task; actions: Actions; onClose: () => void }) {
  const [date, setDate] = useState(task.date)
  return (
    <Sheet title={`“${task.title}”`} onClose={onClose}>
      <p className="small muted">옮길 날짜를 고르세요</p>
      <input type="date" className="text-input" value={date} onChange={(e) => setDate(e.target.value)} />
      <button
        className="primary-btn"
        disabled={!date}
        onClick={() => {
          actions.moveTasks([task.id], date)
          onClose()
        }}
      >
        이 날짜로 옮기기
      </button>
      <button
        className="sheet-btn danger"
        onClick={() => {
          if (window.confirm('이 할 일을 지울까요?')) actions.deleteTask(task.id)
          onClose()
        }}
      >
        삭제
      </button>
      <button className="sheet-btn muted-btn" onClick={onClose}>
        닫기
      </button>
    </Sheet>
  )
}
