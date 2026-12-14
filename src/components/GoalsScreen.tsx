import { useState } from 'react'
import { currentQuarter, currentYear, progressNow } from '../lib/goals'
import type { Actions } from '../lib/store'
import type { AppData, Area, Goal } from '../types'
import { GoalDetail } from './GoalDetail'
import { GoalForm } from './GoalForm'
import { HabitSection } from './HabitSection'

type Props = { data: AppData; actions: Actions }

export function GoalsScreen({ data, actions }: Props) {
  const [filter, setFilter] = useState<'year' | 'quarter'>('year')
  const [adding, setAdding] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [showArchived, setShowArchived] = useState(false)

  const year = currentYear()
  const q = currentQuarter()

  const selected = selectedId ? data.goals.find((x) => x.id === selectedId) : undefined
  if (selected) {
    return <GoalDetail data={data} actions={actions} goal={selected} onBack={() => setSelectedId(null)} onOpen={setSelectedId} />
  }

  const thisYear = data.goals.filter((g) => g.year === year && !g.archived)
  const shown = filter === 'year' ? thisYear : thisYear.filter((g) => g.horizon === 'quarter' && g.quarter === q)
  const archived = data.goals.filter((g) => g.archived)

  const groups: { key: string; area: Area | null; items: Goal[] }[] = data.areas
    .map((a) => ({ key: a.id, area: a, items: shown.filter((g) => g.areaId === a.id) }))
    .filter((grp) => grp.items.length > 0)
  const none = shown.filter((g) => !g.areaId || !data.areas.some((a) => a.id === g.areaId))
  if (none.length) groups.push({ key: 'none', area: null, items: none })

  return (
    <div className="page">
      <header className="top">
        <h1 className="page-title">목표</h1>
        <button className="ghost-btn small-fit" onClick={() => setAdding(!adding)}>
          {adding ? '닫기' : '+ 목표 추가'}
        </button>
      </header>

      <div className="seg">
        <button className={filter === 'year' ? 'on' : ''} onClick={() => setFilter('year')}>
          올해
        </button>
        <button className={filter === 'quarter' ? 'on' : ''} onClick={() => setFilter('quarter')}>
          이번 분기 ({q}분기)
        </button>
      </div>

      {adding && (
        <GoalForm
          goals={data.goals}
          areas={data.areas}
          onCancel={() => setAdding(false)}
          onSave={(input) => {
            actions.addGoal(input)
            setAdding(false)
          }}
        />
      )}

      {shown.length === 0 && !adding && (
        <section className="card empty-card">
          <p>올해 이루고 싶은 것 하나를 적어볼까요?</p>
          <button className="primary-btn" onClick={() => setAdding(true)}>
            목표 추가하기
          </button>
        </section>
      )}

      {groups.map((grp) => (
        <section key={grp.key} className="goal-group">
          <h3 className="group-title">
            {grp.area && <span className="dot" style={{ background: grp.area.color }} />}
            {grp.area ? grp.area.name : '영역 없음'}
          </h3>
          {grp.items.map((g) => (
            <GoalCard key={g.id} data={data} goal={g} parentName={data.goals.find((p) => p.id === g.parentId)?.title} onOpen={() => setSelectedId(g.id)} />
          ))}
        </section>
      ))}

      {archived.length > 0 && (
        <section>
          <button className="text-btn small-link" onClick={() => setShowArchived(!showArchived)}>
            보관한 목표 {archived.length}개 {showArchived ? '접기' : '보기'}
          </button>
          {showArchived &&
            archived.map((g) => (
              <GoalCard key={g.id} data={data} goal={g} parentName={undefined} onOpen={() => setSelectedId(g.id)} />
            ))}
        </section>
      )}

      <HabitSection data={data} actions={actions} />
    </div>
  )
}

function GoalCard({
  data,
  goal,
  parentName,
  onOpen,
}: {
  data: AppData
  goal: Goal
  parentName: string | undefined
  onOpen: () => void
}) {
  const pct = Math.round(progressNow(data, goal) * 100)
  const area = data.areas.find((a) => a.id === goal.areaId)
  const period = goal.horizon === 'year' ? '올해' : `${goal.quarter}분기`
  return (
    <button className={`card goal-card ${goal.done ? 'is-done' : ''}`} onClick={onOpen}>
      <div className="goal-top">
        {area && <span className="dot" style={{ background: area.color }} />}
        <span className="goal-title">{goal.title}</span>
        {goal.done && <span className="done-badge">완료</span>}
      </div>
      <div className="goal-meta small muted">
        {period}
        {parentName ? ` · ${parentName} 아래` : ''}
        {goal.mode === 'manual' && goal.target ? ` · ${goal.current}/${goal.target}${goal.unit}` : ''}
      </div>
      <div className="progress">
        <span style={{ width: `${pct}%`, background: area?.color ?? 'var(--text)' }} />
      </div>
      <div className="small muted pct">{pct}%</div>
    </button>
  )
}
