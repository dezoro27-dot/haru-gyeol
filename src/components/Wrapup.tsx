import { useState } from 'react'
import type { DayRecord, Energy } from '../types'

const ENERGY_LABEL: Record<Energy, string> = { 1: '아주 지쳐요', 2: '지쳐요', 3: '보통이에요', 4: '괜찮아요', 5: '충만해요' }

type Props = {
  record: DayRecord | undefined
  onSave: (energy: Energy, win: string) => void
}

// 하루 마무리 카드: 에너지 1~5 탭 한 번 + 잘한 일 한 줄(선택)
export function Wrapup({ record, onSave }: Props) {
  const [editing, setEditing] = useState(!record)
  const [energy, setEnergy] = useState<Energy | null>(record?.energy ?? null)
  const [win, setWin] = useState(record?.win ?? '')
  const [saved, setSaved] = useState(false)

  if (!editing && record) {
    return (
      <section className="card wrapup">
        <h2 className="card-title">하루 마무리</h2>
        <p className="small muted">
          에너지 {record.energy}/5 · {ENERGY_LABEL[record.energy]}
        </p>
        {record.win && <p className="win">“{record.win}”</p>}
        <p className="small muted">{saved ? '오늘도 수고했어요 🙂' : ''}</p>
        <button className="ghost-btn" onClick={() => { setEnergy(record.energy); setWin(record.win); setEditing(true) }}>
          수정하기
        </button>
      </section>
    )
  }

  return (
    <section className="card wrapup">
      <h2 className="card-title">하루 마무리</h2>
      <p className="label">오늘 에너지는 어땠나요?</p>
      <div className="energy-row">
        {([1, 2, 3, 4, 5] as Energy[]).map((n) => (
          <button
            key={n}
            className={`energy-btn ${energy === n ? 'on' : ''}`}
            onClick={() => setEnergy(n)}
            aria-pressed={energy === n}
          >
            <span className="energy-num">{n}</span>
            <span className="energy-txt">{ENERGY_LABEL[n]}</span>
          </button>
        ))}
      </div>
      <p className="label">잘한 일 한 줄 (선택)</p>
      <input
        className="text-input"
        value={win}
        maxLength={100}
        placeholder="예: 산책 30분 다녀왔어요"
        onChange={(e) => setWin(e.target.value)}
      />
      <button
        className="primary-btn"
        disabled={energy === null}
        onClick={() => {
          if (energy === null) return
          onSave(energy, win)
          setSaved(true)
          setEditing(false)
        }}
      >
        저장
      </button>
      {saved && <p className="small muted">오늘도 수고했어요 🙂</p>}
    </section>
  )
}
