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
  goalId: string | null // 주간 목표 또는 올해 목표 연결용 (지금은 빈 칸)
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
  yearGoalId: string | null // 3단계: 올해 목표 연결용 빈 칸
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

export type AppData = {
  schemaVersion: 1
  areas: Area[]
  tasks: Task[]
  days: DayRecord[]
  weekGoals: WeekGoal[]
  reviews: WeeklyReview[]
  dismissedPlanWeeks: string[] // '다음 주 계획' 카드를 닫은 주의 월요일
  groupByArea: boolean // 오늘 화면 '영역별 보기' 설정
}
