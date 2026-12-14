import { useState } from 'react'
import { dayKey } from '../lib/date'
import { freqLabel, streakOf, weekCount, weekTarget } from '../lib/habits'
import type { Actions, NewHabit } from '../lib/store'
import { mondayOf, WEEKDAY_LABELS } from '../lib/week'
import type { AppData, Habit, HabitFreq } from '../types'
import { AreaChip } from './Today'
import { GoalSelect, GoalTag } from './GoalSelect'

// 목표 탭 아래쪽의 '습관' 구역
export function HabitSection({ data, actions }: { data: AppData; actions: Actions }) {
  const today = dayKey(0)
  const monday = mondayOf(today)
  const [adding, setAdding] = useState(false)
  const [showArchived, setShowArchived] = useState(false)
  const active = data.habits.filter((h) => !h.archived)
  const archived = data.habits.filter((h) => h.archived)
  const goalName = (id: string | null) => (id ? data.goals.find((g) => g.id === id)?.title : undefined)
  const areaOf = (h: Habit) => data.areas.find((a) => a.id === h.areaId)

  return (
    <section className="habit-section">
      <div className="top">
        <h2 className="section-title">습관</h2>
        <button className="ghost-btn small-fit" onClick={() => setAdding(!adding)}>
          {adding ? '닫기' : '+ 습관 추가'}
        </button>
      </div>

      {adding && (
        <HabitForm
          data={data}
          onCancel={() => setAdding(false)}
          onSave={(input) => {
            actions.addHabit(input)
            setAdding(false)
          }}
        />
      )}

      {active.length === 0 && !adding && (
        <section className="card empty-card">
          <p>매일 하고 싶은 일을 하나 적어볼까요?</p>
        </section>
      )}

      {active.map((h) => {
        const streak = streakOf(h, data.habitLogs, today)
        const area = areaOf(h)
        return (
          <section key={h.id} className="card habit-card">
            <div className="goal-top">
              {area && <span className="dot" style={{ background: area.color }} />}
              <span className="goal-title">{h.name}</span>
              {goalName(h.goalId) && <GoalTag name={goalName(h.goalId) as string} />}
            </div>
            <p className="small muted">
              {freqLabel(h)} · 이번 주 {weekCount(data.habitLogs, h.id, monday)}/{weekTarget(h)}
              {streak.n > 0 ? ` · ${streak.n}${streak.unit === '일' ? '일째' : '주 연속'}` : ''}
            </p>
            <div className="plan-nav">
              <button className="ghost-btn half" onClick={() => actions.setHabitArchived(h.id, true)}>
                보관
              </button>
              <button
                className="ghost-btn half danger-text"
                onClick={() => {
                  if (window.confirm(`“${h.name}” 습관을 지울까요? 기록도 함께 지워져요.`)) actions.deleteHabit(h.id)
                }}
              >
                삭제
              </button>
            </div>
          </section>
        )
      })}

      {archived.length > 0 && (
        <>
          <button className="text-btn small-link" onClick={() => setShowArchived(!showArchived)}>
            보관한 습관 {archived.length}개 {showArchived ? '접기' : '보기'}
          </button>
          {showArchived &&
            archived.map((h) => (
              <div key={h.id} className="list-row static">
                <span className="grow muted">{h.name}</span>
                <button className="small-btn" onClick={() => actions.setHabitArchived(h.id, false)}>
                  보관 해제
                </button>
              </div>
            ))}
        </>
      )}
    </section>
  )
}

function HabitForm({ data, onSave, onCancel }: { data: AppData; onSave: (input: NewHabit) => void; onCancel: () => void }) {
  const pickable = data.areas.filter((a) => !a.hidden)
  const [name, setName] = useState('')
  const [areaId, setAreaId] = useState<string | null>(pickable[0]?.id ?? null)
  const [kind, setKind] = useState<'daily' | 'weekly' | 'days'>('daily')
  const [times, setTimes] = useState(3)
  const [days, setDays] = useState<number[]>([0, 2, 4])
  const [goalId, setGoalId] = useState<string | null>(null)

  const freq: HabitFreq = kind === 'daily' ? { type: 'daily' } : kind === 'weekly' ? { type: 'weekly', times } : { type: 'days', days }
  const valid = name.trim().length > 0 && (kind !== 'days' || days.length > 0)

  return (
    <section className="card goal-form">
      <input className="text-input" value={name} placeholder="예: 운동, 독서 30분" maxLength={30} onChange={(e) => setName(e.target.value)} />
      <p className="label">영역</p>
      <div className="chips">
        {pickable.map((a) => (
          <AreaChip key={a.id} area={a} selected={areaId === a.id} onClick={() => setAreaId(a.id)} />
        ))}
        <button type="button" className={`chip ${areaId === null ? 'on' : ''}`} onClick={() => setAreaId(null)}>
          영역 없음
        </button>
      </div>
      <p className="label">반복</p>
      <div className="seg">
        <button type="button" className={kind === 'daily' ? 'on' : ''} onClick={() => setKind('daily')}>
          매일
        </button>
        <button type="button" className={kind === 'weekly' ? 'on' : ''} onClick={() => setKind('weekly')}>
          주 N회
        </button>
        <button type="button" className={kind === 'days' ? 'on' : ''} onClick={() => setKind('days')}>
          요일 정하기
        </button>
      </div>
      {kind === 'weekly' && (
        <select className="text-input" value={times} onChange={(e) => setTimes(Number(e.target.value))}>
          {[1, 2, 3, 4, 5, 6, 7].map((n) => (
            <option key={n} value={n}>
              주 {n}회
            </option>
          ))}
        </select>
      )}
      {kind === 'days' && (
        <div className="chips">
          {WEEKDAY_LABELS.map((label, i) => (
            <button
              key={label}
              type="button"
              className={`chip ${days.includes(i) ? 'on' : ''}`}
              onClick={() => setDays(days.includes(i) ? days.filter((d) => d !== i) : [...days, i].sort())}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      <p className="label">목표 연결 (선택)</p>
      <GoalSelect goals={data.goals.filter((g) => !g.archived)} value={goalId} onChange={setGoalId} />
      <div className="plan-nav">
        <button className="ghost-btn half" onClick={onCancel}>
          취소
        </button>
        <button
          className="primary-btn half"
          disabled={!valid}
          onClick={() => onSave({ name, areaId, freq, goalId })}
        >
          저장
        </button>
      </div>
    </section>
  )
}
