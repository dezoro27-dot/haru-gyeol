import { habitsToday, isDone, streakOf, weekCount, weekTarget } from '../lib/habits'
import { mondayOf } from '../lib/week'
import type { AppData } from '../types'

// 오늘 탭: 오늘의 습관 한 줄 (가로로 넘겨 볼 수 있어요)
export function HabitStrip({ data, today, onToggle }: { data: AppData; today: string; onToggle: (habitId: string) => void }) {
  const list = habitsToday(data.habits, today)
  if (list.length === 0) return null
  const monday = mondayOf(today)
  return (
    <section className="habit-strip" aria-label="오늘의 습관">
      <p className="label">오늘의 습관</p>
      <div className="habit-scroll">
        {list.map((h) => {
          const checked = isDone(data.habitLogs, h.id, today)
          const streak = streakOf(h, data.habitLogs, today)
          const hasLogs = data.habitLogs.some((l) => l.habitId === h.id)
          const weekly = h.freq.type === 'weekly' || h.freq.type === 'days'
          const wc = weekCount(data.habitLogs, h.id, monday)
          const wt = weekTarget(h)
          let sub: string
          if (streak.n > 0) sub = `${streak.n}${streak.unit === '일' ? '일째' : '주 연속'}`
          else if (hasLogs) sub = '다시 시작해볼까요?'
          else sub = '오늘부터 시작해요'
          return (
            <button key={h.id} className={`habit-chip ${checked ? 'on' : ''}`} onClick={() => onToggle(h.id)} aria-pressed={checked}>
              <span className="habit-circle">{checked ? '✓' : ''}</span>
              <span className="habit-text">
                <span className="habit-name">{h.name}</span>
                <span className="habit-sub">
                  {weekly && `${wc}/${wt} · `}
                  {sub}
                </span>
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
