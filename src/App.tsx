import { useState } from 'react'
import { ComingSoon } from './components/ComingSoon'
import { Settings } from './components/Settings'
import { Today } from './components/Today'
import { useAppData } from './lib/store'

type Tab = 'today' | 'week' | 'goal' | 'review'

const TABS: { id: Tab; label: string; name: string }[] = [
  { id: 'today', label: '오늘', name: '오늘' },
  { id: 'week', label: '이번 주', name: '이번 주' },
  { id: 'goal', label: '목표', name: '목표' },
  { id: 'review', label: '돌아보기', name: '돌아보기' },
]

export default function App() {
  const { data, actions } = useAppData()
  const [tab, setTab] = useState<Tab>('today')
  const [settingsOpen, setSettingsOpen] = useState(false)

  if (settingsOpen) {
    return (
      <div className="app">
        <Settings data={data} actions={actions} onBack={() => setSettingsOpen(false)} />
      </div>
    )
  }

  const current = TABS.find((t) => t.id === tab)!

  return (
    <div className="app">
      <main className="main">
        {tab === 'today' ? (
          <Today data={data} actions={actions} onOpenSettings={() => setSettingsOpen(true)} />
        ) : (
          <ComingSoon name={current.name} />
        )}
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
