import { DEFAULT_AREAS, STORAGE_KEY } from '../config'
import type { AppData, Area, DayRecord, Task } from '../types'

export function emptyData(): AppData {
  return {
    schemaVersion: 1,
    areas: DEFAULT_AREAS.map((a) => ({ ...a })),
    tasks: [],
    days: [],
    groupByArea: true,
  }
}

// 백업 파일이나 저장된 값이 우리 구조인지 확인하고, 빠진 칸은 기본값으로 채워요.
export function normalize(raw: unknown): AppData {
  if (!raw || typeof raw !== 'object') throw new Error('형식이 맞지 않아요')
  const r = raw as Partial<AppData>
  if (!Array.isArray(r.areas) || !Array.isArray(r.tasks) || !Array.isArray(r.days)) {
    throw new Error('하루결 백업 파일이 아니에요')
  }
  return {
    schemaVersion: 1,
    areas: r.areas as Area[],
    tasks: (r.tasks as Task[]).map((t) => ({ ...t, goalId: t.goalId ?? null })),
    days: r.days as DayRecord[],
    groupByArea: r.groupByArea ?? true,
  }
}

export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return emptyData()
    return normalize(JSON.parse(raw))
  } catch {
    // 저장 값이 깨졌을 때 앱이 멈추지 않도록 빈 상태로 시작해요.
    return emptyData()
  }
}

export function saveData(data: AppData): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    return true
  } catch {
    return false
  }
}
