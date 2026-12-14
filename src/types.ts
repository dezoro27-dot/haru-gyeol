// 데이터 구조. 나중에 서버 저장/동기화로 옮길 때 이 모양을 그대로 쓰면 돼요.

export type Area = {
  id: string
  name: string
  color: string
  hidden: boolean // true면 새 할 일 고를 때 안 보여요 (기존 할 일은 그대로)
}

export type Task = {
  id: string
  title: string
  areaId: string | null // 영역이 삭제되면 null (미분류)
  date: string // 계획한 날짜 YYYY-MM-DD (2단계 주간 균형에 사용)
  done: boolean
  doneAt: string | null // 완료 시각 ISO (2단계에서 사용)
  goalId: string | null // 3단계 '목표 → 할 일' 연결용 빈 칸
  createdAt: string
  updatedAt: string
}

export type Energy = 1 | 2 | 3 | 4 | 5

// 하루 마무리 기록 (5단계 AI 요약에 사용)
export type DayRecord = {
  date: string // YYYY-MM-DD, 하루에 하나
  energy: Energy
  win: string // 잘한 일 한 줄 (선택, 빈 문자열 가능)
  updatedAt: string
}

export type AppData = {
  schemaVersion: 1
  areas: Area[]
  tasks: Task[]
  days: DayRecord[]
  groupByArea: boolean // 오늘 화면 '영역별 보기' 설정
}
