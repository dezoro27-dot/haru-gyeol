import { useState } from 'react'
import { GoalsScreen } from './components/GoalsScreen'
import { ReviewScreen } from './components/ReviewScreen'
import { Settings } from './components/Settings'
import { Today } from './components/Today'
import { WeekScreen } from './components/WeekScreen'
import { dayKey } from './lib/date'
import { useAppData } from './lib/store'
import { mondayOf } from './lib/week'

type Tab = 'today' | 'week' | 'goal' | 'review'

const TABS: { id: Tab; label: string }[] = [
  { id: 'today', label: '오늘' },
  { id: 'week', label: '이번 주' },
  { id: 'goal', label: '목표' },
  { id: 'review', label: '돌아보기' },
]

export default function App() {
  const { data, actions } = useAppData()
  const [tab, setTab] = useState<Tab>('today')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [weekStart, setWeekStart] = useState(() => mondayOf(dayKey(0)))
  // 다음 주 계획 흐름 중이면 그 주의 월요일 (null이면 계획 중 아님)
  const [planWeek, setPlanWeek] = useState<string | null>(null)

  if (settingsOpen) {
    return (
      <div className="app">
        <Settings data={data} actions={actions} onBack={() => setSettingsOpen(false)} />
      </div>
    )
  }

  return (
    <div className="app">
      <main className="main">
        {tab === 'today' && (
          <Today
            data={data}
            actions={actions}
            onOpenSettings={() => setSettingsOpen(true)}
            onPlanNextWeek={(w) => {
              setWeekStart(w)
              setPlanWeek(w)
              setTab('week')
            }}
          />
        )}
        {tab === 'week' && (
          <WeekScreen
            data={data}
            actions={actions}
            weekStart={weekStart}
            onWeekChange={setWeekStart}
            planning={planWeek === weekStart}
            onFinishPlan={() => {
              if (planWeek) actions.dismissPlanWeek(planWeek)
              setPlanWeek(null)
            }}
          />
        )}
        {tab === 'goal' && <GoalsScreen data={data} actions={actions} />}
        {tab === 'review' && <ReviewScreen data={data} actions={actions} />}
      </main>
      <nav className="tabbar" aria-label="하단 메뉴">
        {TABS.map((t) => (
          <button
            key={t.id}
            className={`tab ${tab === t.id ? 'on' : ''}`}
            onClick={() => setTab(t.id)}
            aria-current={tab === t.id ? 'page' : undefined}
          >
            {t.label}
          </button>
        ))}
      </nav>
    </div>
  )
}
