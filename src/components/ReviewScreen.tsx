import { useState } from 'react'
import { dayKey } from '../lib/date'
import type { Actions } from '../lib/store'
import { addDays, mondayOf, parseKey, WEEKDAY_LABELS, weekDays, weekRangeLabel } from '../lib/week'
import type { AppData, WeeklyReview } from '../types'
import { progressAt } from '../lib/goals'
import { weekCount, weekTarget } from '../lib/habits'

type Props = { data: AppData; actions: Actions }

export function ReviewScreen({ data, actions }: Props) {
  const thisMonday = mondayOf(dayKey(0))
  const [weekStart, setWeekStart] = useState(thisMonday)
  const days = weekDays(weekStart)
  const weekTasks = data.tasks.filter((t) => days.includes(t.date))
  const total = weekTasks.length
  const doneTasks = weekTasks.filter((t) => t.done)
  const doneCount = doneTasks.length
  const pct = total ? Math.round((doneCount / total) * 100) : 0
  const review = data.reviews.find((r) => r.weekStart === weekStart)
  const hasAnyRecord = total > 0 || data.days.some((d) => days.includes(d.date))

  // 영역 균형: 끝낸 할 일 + 체크한 습관 (미분류는 빼요)
  const visible = data.areas.filter((a) => !a.hidden)
  const habitLogsWeek = data.habitLogs.filter((l) => days.includes(l.date))
  const habitCountIn = (areaId: string) =>
    habitLogsWeek.filter((l) => data.habits.find((h) => h.id === l.habitId)?.areaId === areaId).length
  const perArea = data.areas.map((a) => ({
    area: a,
    count: doneTasks.filter((t) => t.areaId === a.id).length + habitCountIn(a.id),
  }))
  const balanceTotal = perArea.reduce((s, p) => s + p.count, 0)

  // 목표 진행률이 이번 주에 오른 것 (주 시작 시점 → 다음 주 시작 시점)
  const startIso = (k: string) => parseKey(k).toISOString()
  const moved = data.goals
    .filter((g) => !g.archived)
    .map((g) => ({
      g,
      before: Math.round(progressAt(data, g, startIso(weekStart)) * 100),
      after: Math.round(progressAt(data, g, startIso(addDays(weekStart, 7))) * 100),
    }))
    .filter((x) => x.after > x.before)
  const activeHabits = data.habits.filter((h) => !h.archived)

  return (
    <div className="page">
      <header className="week-head">
        <button className="icon-btn" aria-label="지난 주" onClick={() => setWeekStart(addDays(weekStart, -7))}>
          ‹
        </button>
        <div className="week-range">
          <p className="range">{weekRangeLabel(weekStart)}</p>
          {weekStart !== thisMonday && (
            <button className="text-btn small-link" onClick={() => setWeekStart(thisMonday)}>
              이번 주로
            </button>
          )}
        </div>
        <button className="icon-btn" aria-label="다음 주" onClick={() => setWeekStart(addDays(weekStart, 7))}>
          ›
        </button>
      </header>

      {!hasAnyRecord ? (
        <section className="card empty-card">
          <p>이번 주 기록이 쌓이면 여기에 보여줄게요</p>
        </section>
      ) : (
        <>
          <section className="card">
            <p className="summary">
              할 일 {total}개 중 <strong>{doneCount}개</strong> 완료 <span className="muted">({pct}%)</span>
            </p>
          </section>

          <section className="card">
            <h2 className="card-title">영역 균형</h2>
            {balanceTotal === 0 ? (
              <p className="small muted">아직 완료한 일이 없어요.</p>
            ) : (
              <div className="bar" role="img" aria-label="영역별 완료 비율">
                {perArea
                  .filter((p) => p.count > 0)
                  .map((p) => (
                    <span
                      key={p.area.id}
                      style={{ width: `${(p.count / balanceTotal) * 100}%`, background: p.area.color }}
                      title={`${p.area.name} ${p.count}개`}
                    />
                  ))}
              </div>
            )}
            <ul className="legend">
              {perArea.map((p) => (
                <li key={p.area.id}>
                  <span className="dot" style={{ background: p.area.color }} />
                  <span className="legend-name">{p.area.name}</span>
                  <span className="legend-count">{p.count}개</span>
                </li>
              ))}
            </ul>
            <BalanceNote doneCount={balanceTotal} visible={visible} perArea={perArea} />
          </section>

          <section className="card">
            <h2 className="card-title">이번 주 습관</h2>
            {activeHabits.length === 0 && <p className="small muted">습관을 만들면 여기서 주간 달성을 볼 수 있어요.</p>}
            {activeHabits.map((h) => {
              const c = weekCount(data.habitLogs, h.id, weekStart)
              const t = weekTarget(h)
              return (
                <div className="habit-rate" key={h.id}>
                  <span className="habit-rate-name">{h.name}</span>
                  <span className="muted">{c}/{t}</span>
                  <div className="progress">
                    <span style={{ width: `${Math.min(100, (c / t) * 100)}%` }} />
                  </div>
                </div>
              )
            })}
          </section>

          <section className="card">
            <h2 className="card-title">이번 주 진행이 오른 목표</h2>
            {moved.length === 0 && <p className="small muted">이번 주에 진행률이 오른 목표는 없어요.</p>}
            {moved.map((x) => (
              <p key={x.g.id} className="moved-row">
                {x.g.title} <span className="muted">{x.before}%</span> → <strong>{x.after}%</strong>
              </p>
            ))}
          </section>

          <section className="card">
            <h2 className="card-title">에너지 흐름</h2>
            <EnergyChart days={days} data={data} />
          </section>

          <section className="card">
            <h2 className="card-title">잘한 일 모음</h2>
            {days.every((d) => !data.days.find((r) => r.date === d && r.win)) && (
              <p className="small muted">아직 적은 잘한 일이 없어요.</p>
            )}
            <ul className="win-list">
              {days.map((d, i) => {
                const rec = data.days.find((r) => r.date === d && r.win)
                if (!rec) return null
                return (
                  <li key={d}>
                    <span className="muted small">
                      {WEEKDAY_LABELS[i]} {parseKey(d).getMonth() + 1}/{parseKey(d).getDate()}
                    </span>
                    <span>{rec.win}</span>
                  </li>
                )
              })}
            </ul>
          </section>
        </>
      )}

      <RetroForm
        key={weekStart}
        weekStart={weekStart}
        review={review}
        onSave={(good, bad, next) => actions.saveReview(weekStart, good, bad, next)}
      />
    </div>
  )
}

function BalanceNote({
  doneCount,
  visible,
  perArea,
}: {
  doneCount: number
  visible: { id: string; name: string }[]
  perArea: { area: { id: string; name: string }; count: number }[]
}) {
  if (doneCount === 0 || visible.length === 0) return null
  const counts = visible.map((a) => ({ name: a.name, count: perArea.find((p) => p.area.id === a.id)?.count ?? 0 }))
  const min = counts.reduce((m, c) => (c.count < m.count ? c : m), counts[0])
  if (min.count === 0) {
    return <p className="note-box small">“{min.name}” 영역은 이번 주 완료가 없었어요. 조금 챙겨 볼까요?</p>
  }
  return <p className="small muted">이번 주는 “{min.name}” 쪽 완료가 가장 적었어요.</p>
}

// 에너지 1~5를 월~일 7개 점으로 이은 선 그래프 (기록 없는 날은 빈칸)
function EnergyChart({ days, data }: { days: string[]; data: AppData }) {
  const W = 300
  const H = 120
  const padX = 16
  const padY = 12
  const x = (i: number) => padX + (i * (W - padX * 2)) / 6
  const y = (e: number) => padY + ((5 - e) * (H - padY * 2 - 16)) / 4
  const pts = days
    .map((d, i) => {
      const rec = data.days.find((r) => r.date === d)
      return rec ? { i, e: rec.energy } : null
    })
    .filter(Boolean) as { i: number; e: number }[]

  if (pts.length === 0) return <p className="small muted">에너지 기록이 아직 없어요.</p>

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="energy" role="img" aria-label="에너지 흐름">
      <line x1={padX} x2={W - padX} y1={y(3)} y2={y(3)} stroke="var(--line)" strokeDasharray="3 4" />
      {pts.length > 1 && (
        <polyline
          fill="none"
          stroke="var(--text)"
          strokeWidth="2"
          strokeLinejoin="round"
          points={pts.map((p) => `${x(p.i)},${y(p.e)}`).join(' ')}
        />
      )}
      {pts.map((p) => (
        <g key={p.i}>
          <circle cx={x(p.i)} cy={y(p.e)} r="4.5" fill="var(--text)" />
          <text x={x(p.i)} y={y(p.e) - 9} textAnchor="middle" fontSize="11" fill="var(--muted)">
            {p.e}
          </text>
        </g>
      ))}
      {days.map((d, i) => (
        <text key={d} x={x(i)} y={H - 2} textAnchor="middle" fontSize="11" fill="var(--muted)">
          {WEEKDAY_LABELS[i]}
        </text>
      ))}
    </svg>
  )
}

function RetroForm({
  weekStart,
  review,
  onSave,
}: {
  weekStart: string
  review: WeeklyReview | undefined
  onSave: (good: string, bad: string, next: string) => void
}) {
  const [good, setGood] = useState(review?.good ?? '')
  const [bad, setBad] = useState(review?.bad ?? '')
  const [next, setNext] = useState(review?.next ?? '')
  const [saved, setSaved] = useState(false)
  return (
    <section className="card">
      <h2 className="card-title">주간 회고</h2>
      <p className="label">① 이번 주 잘된 점</p>
      <input className="text-input" value={good} maxLength={120} onChange={(e) => setGood(e.target.value)} />
      <p className="label">② 아쉬운 점</p>
      <input className="text-input" value={bad} maxLength={120} onChange={(e) => setBad(e.target.value)} />
      <p className="label">③ 다음 주에 바꿔볼 한 가지</p>
      <input className="text-input" value={next} maxLength={120} onChange={(e) => setNext(e.target.value)} />
      <button
        className="primary-btn"
        onClick={() => {
          onSave(good, bad, next)
          setSaved(true)
        }}
      >
        회고 저장
      </button>
      {saved && <p className="small muted">저장했어요. ({weekStart} 주)</p>}
    </section>
  )
}
