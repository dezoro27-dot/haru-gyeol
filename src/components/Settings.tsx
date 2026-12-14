import { useRef, useState } from 'react'
import { APP_NAME } from '../config'
import { normalize } from '../lib/storage'
import { dayKey } from '../lib/date'
import type { Actions } from '../lib/store'
import type { AppData } from '../types'

type Props = {
  data: AppData
  actions: Actions
  onBack: () => void
}

export function Settings({ data, actions, onBack }: Props) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [notice, setNotice] = useState('')

  const exportBackup = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `harugyeol-backup-${dayKey(0)}.json`
    a.click()
    URL.revokeObjectURL(url)
    setNotice('백업 파일을 저장했어요.')
  }

  const importBackup = async (file: File) => {
    try {
      const next = normalize(JSON.parse(await file.text()))
      if (!window.confirm('지금 기기의 데이터를 이 백업으로 바꿀까요? 지금 데이터는 사라져요.')) return
      actions.replaceAll(next)
      setNotice('백업을 불러왔어요.')
    } catch (e) {
      setNotice(e instanceof Error ? e.message : '백업을 불러오지 못했어요.')
    }
  }

  return (
    <div className="page">
      <header className="top settings-top">
        <button className="text-btn" onClick={onBack}>
          ‹ 뒤로
        </button>
        <h1 className="page-title">설정</h1>
        <span />
      </header>

      <section className="card">
        <h2 className="card-title">영역</h2>
        <p className="small muted">색과 이름을 바꾸거나, 숨기거나, 추가·삭제할 수 있어요. 숨긴 영역은 새 할 일을 고를 때 안 보여요.</p>
        {data.areas.map((a) => (
          <div className="area-row" key={a.id}>
            <input
              type="color"
              className="color-input"
              value={a.color}
              aria-label={`${a.name} 색`}
              onChange={(e) => actions.updateArea(a.id, { color: e.target.value })}
            />
            <input
              className="text-input area-name"
              value={a.name}
              onChange={(e) => actions.updateArea(a.id, { name: e.target.value })}
            />
            <button className="small-btn" onClick={() => actions.updateArea(a.id, { hidden: !a.hidden })}>
              {a.hidden ? '보이기' : '숨기기'}
            </button>
            <button
              className="small-btn danger"
              onClick={() => {
                if (window.confirm(`“${a.name}” 영역을 지울까요? 이 영역의 할 일은 미분류가 돼요.`)) actions.deleteArea(a.id)
              }}
            >
              삭제
            </button>
          </div>
        ))}
        <button className="ghost-btn" onClick={() => actions.addArea('새 영역', '#6B7280')}>
          + 영역 추가
        </button>
      </section>

      <section className="card">
        <h2 className="card-title">백업</h2>
        <p className="small muted">데이터는 이 기기 안에만 저장돼요. 기기를 바꾸기 전에 백업 파일을 꼭 받아 두세요.</p>
        <button className="primary-btn" onClick={exportBackup}>
          백업 내보내기 (파일 저장)
        </button>
        <button className="ghost-btn" onClick={() => fileRef.current?.click()}>
          백업 불러오기 (파일 선택)
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) importBackup(f)
            e.target.value = ''
          }}
        />
        {notice && <p className="small notice">{notice}</p>}
      </section>

      <section className="card">
        <h2 className="card-title">앱 정보</h2>
        <p className="small muted">
          {APP_NAME} · 할 일 {data.tasks.length}개 · 기록 {data.days.length}일
        </p>
      </section>
    </div>
  )
}
