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
  date: string // 계획한 날짜 YYYY-MM-DD
  done: boolean
  doneAt: string | null // 완료 시각 ISO
  goalId: string | null // 연결된 목표 (없으면 null)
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

// 주간 핵심 목표 (월요일 날짜로 묶어요)
export type WeekGoal = {
  id: string
  weekStart: string // 그 주 월요일 YYYY-MM-DD
  text: string
  areaId: string | null
  done: boolean
  doneAt: string | null
  goalId: string | null // 연결된 목표
  createdAt: string
  updatedAt: string
}

// 주간 회고 (5단계 AI 요약에 사용)
export type WeeklyReview = {
  weekStart: string
  good: string // 잘된 점
  bad: string // 아쉬운 점
  next: string // 다음 주에 바꿔볼 한 가지
  updatedAt: string
}

// 목표: 올해 목표(horizon 'year') 또는 분기 목표(horizon 'quarter', quarter 1~4)
export type Goal = {
  id: string
  title: string
  areaId: string | null
  year: number
  horizon: 'year' | 'quarter'
  quarter: 1 | 2 | 3 | 4 | null
  parentId: string | null // 분기 목표가 붙는 올해 목표
  mode: 'auto' | 'manual' // auto: 연결된 할 일·주간 목표로 계산 / manual: 숫자 직접 입력
  target: number | null // manual일 때 목표 숫자
  unit: string // manual일 때 단위 (예: 권)
  current: number // manual일 때 현재 숫자
  history: { at: string; value: number }[] // manual 숫자가 바뀔 때마다 기록 (주간 변화 계산용)
  done: boolean // 사용자가 완료 표시
  doneAt: string | null
  archived: boolean // 보관(목록에서 숨김)
  createdAt: string
  updatedAt: string
}

export type HabitFreq =
  | { type: 'daily' }
  | { type: 'weekly'; times: number } // 주 N회
  | { type: 'days'; days: number[] } // 특정 요일 (0=월 … 6=일)

export type Habit = {
  id: string
  name: string
  areaId: string | null
  freq: HabitFreq
  goalId: string | null
  reminderTime: string | null // 4단계 알림용 빈 칸 (예: '07:30')
  archived: boolean
  createdAt: string
  updatedAt: string
}

export type HabitLog = {
  habitId: string
  date: string // YYYY-MM-DD
  createdAt: string
}

export type AppData = {
  schemaVersion: 1
  areas: Area[]
  tasks: Task[]
  days: DayRecord[]
  weekGoals: WeekGoal[]
  reviews: WeeklyReview[]
  dismissedPlanWeeks: string[] // '다음 주 계획' 카드를 닫은 주의 월요일
  goals: Goal[]
  habits: Habit[]
  habitLogs: HabitLog[]
  groupByArea: boolean // 오늘 화면 '영역별 보기' 설정
}
