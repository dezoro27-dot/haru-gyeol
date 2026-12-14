import { useState } from 'react'
import type { NewGoal } from '../lib/store'
import { currentYear } from '../lib/goals'
import type { Area, Goal } from '../types'
import { AreaChip } from './Today'

type Props = {
  goals: Goal[] // 전체 목표 (상위 목표 고르기에 사용)
  areas: Area[]
  initial?: Goal
  onSave: (input: NewGoal) => void
  onCancel: () => void
}

type Period = 'year' | 1 | 2 | 3 | 4

export function GoalForm({ goals, areas, initial, onSave, onCancel }: Props) {
  const year = initial?.year ?? currentYear()
  const pickable = areas.filter((a) => !a.hidden || a.id === initial?.areaId)
  const [title, setTitle] = useState(initial?.title ?? '')
  const [areaId, setAreaId] = useState<string | null>(initial ? initial.areaId : pickable[0]?.id ?? null)
  const [period, setPeriod] = useState<Period>(initial ? (initial.horizon === 'year' ? 'year' : (initial.quarter as Period)) : 'year')
  const [parentId, setParentId] = useState<string | null>(initial?.parentId ?? null)
  const [mode, setMode] = useState<'auto' | 'manual'>(initial?.mode ?? 'auto')
  const [target, setTarget] = useState(initial?.target ? String(initial.target) : '')
  const [unit, setUnit] = useState(initial?.unit ?? '')

  const yearGoals = goals.filter((g) => g.horizon === 'year' && g.year === year && !g.archived && g.id !== initial?.id)
  const targetNum = Number(target)
  const valid = title.trim().length > 0 && (mode === 'auto' || (targetNum > 0 && Number.isFinite(targetNum)))

  const submit = () => {
    if (!valid) return
    onSave({
      title,
      areaId,
      year,
      horizon: period === 'year' ? 'year' : 'quarter',
      quarter: period === 'year' ? null : period,
      parentId: period === 'year' ? null : parentId,
      mode,
      target: mode === 'manual' ? Math.round(targetNum) : null,
      unit: mode === 'manual' ? unit.trim() : '',
    })
  }

  return (
    <section className="card goal-form">
      <h2 className="card-title">{initial ? '목표 수정' : '새 목표'}</h2>
      <input className="text-input" value={title} placeholder="예: 책 12권 읽기" maxLength={40} onChange={(e) => setTitle(e.target.value)} />

      <p className="label">영역</p>
      <div className="chips">
        {pickable.map((a) => (
          <AreaChip key={a.id} area={a} selected={areaId === a.id} onClick={() => setAreaId(a.id)} />
        ))}
        <button type="button" className={`chip ${areaId === null ? 'on' : ''}`} onClick={() => setAreaId(null)}>
          영역 없음
        </button>
      </div>

      <p className="label">기간</p>
      <div className="seg">
        {(['year', 1, 2, 3, 4] as Period[]).map((p) => (
          <button key={String(p)} type="button" className={period === p ? 'on' : ''} onClick={() => setPeriod(p)}>
            {p === 'year' ? '올해' : `${p}분기`}
          </button>
        ))}
      </div>

      {period !== 'year' && (
        <>
          <p className="label">올해 목표 아래에 두기 (선택)</p>
          <select className="text-input goal-select" value={parentId ?? ''} onChange={(e) => setParentId(e.target.value || null)}>
            <option value="">연결 안 함</option>
            {yearGoals.map((g) => (
              <option key={g.id} value={g.id}>
                {g.title}
              </option>
            ))}
          </select>
        </>
      )}

      <p className="label">진행률 방식</p>
      <div className="seg">
        <button type="button" className={mode === 'auto' ? 'on' : ''} onClick={() => setMode('auto')}>
          할 일로 자동 계산
        </button>
        <button type="button" className={mode === 'manual' ? 'on' : ''} onClick={() => setMode('manual')}>
          숫자 직접 입력
        </button>
      </div>
      {mode === 'manual' && (
        <div className="manual-row">
          <input
            className="text-input"
            inputMode="numeric"
            value={target}
            placeholder="목표 숫자 (예: 12)"
            onChange={(e) => setTarget(e.target.value.replace(/[^0-9]/g, ''))}
          />
          <input className="text-input" value={unit} placeholder="단위 (예: 권)" maxLength={6} onChange={(e) => setUnit(e.target.value)} />
        </div>
      )}

      <div className="plan-nav">
        <button className="ghost-btn half" onClick={onCancel}>
          취소
        </button>
        <button className="primary-btn half" disabled={!valid} onClick={submit}>
          저장
        </button>
      </div>
    </section>
  )
}
