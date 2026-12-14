import { useState } from 'react'
import { dayKey, formatKoreanDate } from '../lib/date'
import { addDays, mondayOf } from '../lib/week'
import type { Actions } from '../lib/store'
import type { AppData, Area, Goal, Task } from '../types'
import { Sheet } from './Sheet'
import { GoalSelect, GoalTag } from './GoalSelect'
import { HabitStrip } from './HabitStrip'
import { Wrapup } from './Wrapup'

type Props = {
  data: AppData
  actions: Actions
  onOpenSettings: () => void
  onPlanNextWeek: (weekStart: string) => void
}

export function Today({ data, actions, onOpenSettings, onPlanNextWeek }: Props) {
  const today = dayKey(0)
  const tomorrow = dayKey(1)
  const yesterday = dayKey(-1)
  // 일요일, 또는 토요일 저녁 이후에 다음 주 계획 카드를 보여요 (한 번 닫으면 그 주엔 다시 안 띄워요)
  const now = new Date()
  const nextWeek = addDays(mondayOf(today), 7)
  const planDue =
    (now.getDay() === 0 || (now.getDay() === 6 && now.getHours() >= 18)) &&
    !data.dismissedPlanWeeks.includes(nextWeek)
  const areaById = new Map(data.areas.map((a) => [a.id, a]))
  const pickable = data.areas.filter((a) => !a.hidden)

  const todays = data.tasks.filter((t) => t.date === today)
  const doneCount = todays.filter((t) => t.done).length
  // 아직 못 끝낸 지난 날 할 일 (오늘로 가져오기 전까지 보여요)
  const leftover = data.tasks.filter((t) => t.date < today && !t.done)
  const leftoverYesterday = leftover.filter((t) => t.date === yesterday).length

  const [draft, setDraft] = useState('')
  const [draftArea, setDraftArea] = useState<string | null>(pickable[0]?.id ?? null)
  const [draftGoal, setDraftGoal] = useState<string | null>(null)
  const activeGoals = data.goals.filter((g) => !g.archived)
  const goalNameById = new Map(data.goals.map((g) => [g.id, g.title]))
  const [menuId, setMenuId] = useState<string | null>(null)
  const [editId, setEditId] = useState<string | null>(null)

  const submit = () => {
    if (!draft.trim()) return
    actions.addTask(draft, draftArea, today, draftGoal)
    setDraft('')
    setDraftGoal(null)
  }

  const menuTask = data.tasks.find((t) => t.id === menuId) ?? null
  const editTask = data.tasks.find((t) => t.id === editId) ?? null
  const record = data.days.find((d) => d.date === today)

  return (
    <div className="page">
      <header className="top">
        <div>
          <p className="date">{formatKoreanDate(today)}</p>
          <p className="count">
            오늘 완료 <strong>{doneCount}</strong>/{todays.length}
          </p>
        </div>
        <button className="icon-btn" aria-label="설정" onClick={onOpenSettings}>
          <GearIcon />
        </button>
      </header>

      {planDue && (
        <section className="card plan-card">
          <p className="card-title">다음 주 계획을 세워볼까요?</p>
          <div className="plan-nav">
            <button className="text-btn" onClick={() => actions.dismissPlanWeek(nextWeek)}>
              건너뛰기
            </button>
            <span className="grow" />
            <button className="primary-btn half" onClick={() => onPlanNextWeek(nextWeek)}>
              계획 세우기
            </button>
          </div>
        </section>
      )}

      {leftover.length > 0 && (
        <div className="banner">
          <span>
            {leftoverYesterday === leftover.length ? '어제' : '지난 날'} 남은 일 {leftover.length}개
          </span>
          <button className="text-btn" onClick={() => actions.moveTasks(leftover.map((t) => t.id), today)}>
            가져오기
          </button>
        </div>
      )}

      <section className="card">
        <form
          className="add-form"
          onSubmit={(e) => {
            e.preventDefault()
            submit()
          }}
        >
          <input
            className="text-input"
            value={draft}
            placeholder="할 일을 적고 추가해요"
            onChange={(e) => setDraft(e.target.value)}
          />
          <div className="chips">
            {pickable.map((a) => (
              <AreaChip key={a.id} area={a} selected={draftArea === a.id} onClick={() => setDraftArea(a.id)} />
            ))}
            <button
              type="button"
              className={`chip ${draftArea === null ? 'on' : ''}`}
              onClick={() => setDraftArea(null)}
            >
              미분류
            </button>
          </div>
          <GoalSelect goals={activeGoals} value={draftGoal} onChange={setDraftGoal} />
          <button className="primary-btn" type="submit" disabled={!draft.trim()}>
            추가
          </button>
        </form>
      </section>

      <HabitStrip data={data} today={today} onToggle={(id) => actions.toggleHabitLog(id, today)} />

      <div className="mode-row">
        <button
          className={`mode-btn ${data.groupByArea ? 'on' : ''}`}
          onClick={() => actions.setGroupByArea(true)}
        >
          영역별 보기
        </button>
        <button
          className={`mode-btn ${!data.groupByArea ? 'on' : ''}`}
          onClick={() => actions.setGroupByArea(false)}
        >
          전체 보기
        </button>
      </div>

      {todays.length === 0 ? (
        <div className="empty">
          <p>오늘 할 일을 하나 적어볼까요?</p>
        </div>
      ) : (
        <TaskList
          tasks={todays}
          areas={data.areas}
          areaById={areaById}
          goalNameById={goalNameById}
          grouped={data.groupByArea}
          onToggle={actions.toggleTask}
          onMenu={setMenuId}
        />
      )}

      <Wrapup record={record} onSave={(energy, win) => actions.saveDay(today, energy, win)} />

      {menuTask && (
        <Sheet onClose={() => setMenuId(null)}>
          <button
            className="sheet-btn"
            onClick={() => {
              setEditId(menuTask.id)
              setMenuId(null)
            }}
          >
            수정
          </button>
          <button
            className="sheet-btn"
            onClick={() => {
              actions.moveTasks([menuTask.id], tomorrow)
              setMenuId(null)
            }}
          >
            내일로 미루기
          </button>
          <button
            className="sheet-btn danger"
            onClick={() => {
              if (window.confirm(`“${menuTask.title}” 할 일을 지울까요?`)) actions.deleteTask(menuTask.id)
              setMenuId(null)
            }}
          >
            삭제
          </button>
          <button className="sheet-btn muted-btn" onClick={() => setMenuId(null)}>
            닫기
          </button>
        </Sheet>
      )}

      {editTask && (
        <EditSheet
          key={editTask.id}
          task={editTask}
          areas={pickable}
          currentArea={editTask.areaId ? areaById.get(editTask.areaId) ?? null : null}
          goals={activeGoals}
          currentGoalId={editTask.goalId}
          onClose={() => setEditId(null)}
          onSave={(title, areaId, goalId) => {
            actions.updateTask(editTask.id, { title: title.trim() || editTask.title, areaId, goalId })
            setEditId(null)
          }}
        />
      )}
    </div>
  )
}

function TaskList({
  tasks,
  areas,
  areaById,
  goalNameById,
  grouped,
  onToggle,
  onMenu,
}: {
  tasks: Task[]
  areas: Area[]
  areaById: Map<string, Area>
  goalNameById: Map<string, string>
  grouped: boolean
  onToggle: (id: string) => void
  onMenu: (id: string) => void
}) {
  const row = (t: Task) => (
    <TaskRow
      key={t.id}
      task={t}
      area={t.areaId ? areaById.get(t.areaId) ?? null : null}
      goalName={t.goalId ? goalNameById.get(t.goalId) : undefined}
      onToggle={() => onToggle(t.id)}
      onMenu={() => onMenu(t.id)}
    />
  )

  if (!grouped) {
    const sorted = [...tasks].sort((a, b) => Number(a.done) - Number(b.done))
    return <ul className="task-list">{sorted.map(row)}</ul>
  }

  const groups: { key: string; name: string; color: string | null; items: Task[] }[] = areas
    .map((a) => ({ key: a.id, name: a.name, color: a.color, items: tasks.filter((t) => t.areaId === a.id) }))
    .filter((g) => g.items.length > 0)
  const none = tasks.filter((t) => !t.areaId || !areaById.has(t.areaId))
  if (none.length) groups.push({ key: 'none', name: '미분류', color: null, items: none })

  return (
    <div className="groups">
      {groups.map((g) => (
        <section key={g.key} className="group">
          <h3 className="group-title">
            {g.color && <span className="dot" style={{ background: g.color }} />}
            {g.name} <span className="muted">{g.items.filter((t) => t.done).length}/{g.items.length}</span>
          </h3>
          <ul className="task-list">{g.items.map(row)}</ul>
        </section>
      ))}
    </div>
  )
}

export function TaskRow({
  task,
  area,
  goalName,
  onToggle,
  onMenu,
}: {
  task: Task
  area: Area | null
  goalName?: string
  onToggle: () => void
  onMenu: () => void
}) {
  return (
    <li className={`task ${task.done ? 'done' : ''}`}>
      <button className="task-main" onClick={onToggle} aria-pressed={task.done}>
        <span className="check" style={task.done ? undefined : { borderColor: area?.color ?? '#CFC9C1' }}>
          {task.done && '✓'}
        </span>
        <span className="task-title">
          {task.title}
          {goalName && <GoalTag name={goalName} />}
        </span>
      </button>
      <button className="more-btn" aria-label="더보기" onClick={onMenu}>
        ···
      </button>
    </li>
  )
}

function EditSheet({
  task,
  areas,
  currentArea,
  goals,
  currentGoalId,
  onClose,
  onSave,
}: {
  task: Task
  areas: Area[]
  currentArea: Area | null
  goals: Goal[]
  currentGoalId: string | null
  onClose: () => void
  onSave: (title: string, areaId: string | null, goalId: string | null) => void
}) {
  const [title, setTitle] = useState(task.title)
  const [areaId, setAreaId] = useState<string | null>(currentArea?.id ?? null)
  const [goalId, setGoalId] = useState<string | null>(currentGoalId)
  return (
    <Sheet title="할 일 수정" onClose={onClose}>
      <input className="text-input" value={title} onChange={(e) => setTitle(e.target.value)} />
      <div className="chips">
        {areas.map((a) => (
          <AreaChip key={a.id} area={a} selected={areaId === a.id} onClick={() => setAreaId(a.id)} />
        ))}
        <button type="button" className={`chip ${areaId === null ? 'on' : ''}`} onClick={() => setAreaId(null)}>
          미분류
        </button>
      </div>
      <p className="label">목표 연결 (선택)</p>
      <GoalSelect goals={goals} value={goalId} onChange={setGoalId} />
      <button className="primary-btn" onClick={() => onSave(title, areaId, goalId)}>
        저장
      </button>
    </Sheet>
  )
}

export function AreaChip({ area, selected, onClick }: { area: Area; selected: boolean; onClick: () => void }) {
  return (
    <button type="button" className={`chip ${selected ? 'on' : ''}`} onClick={onClick}>
      <span className="dot" style={{ background: area.color }} />
      {area.name}
    </button>
  )
}

function GearIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
    </svg>
  )
}
