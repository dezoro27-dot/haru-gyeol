import { useCallback, useEffect, useState } from 'react'
import { loadData, saveData } from './storage'
import { newId } from './id'
import type { AppData, Area, DayRecord, Energy, Task, WeekGoal, WeeklyReview } from '../types'

const nowIso = () => new Date().toISOString()

// 앱 전체 데이터와 바꾸는 기능(행동)을 한곳에서 관리해요.
export function useAppData() {
  const [data, setData] = useState<AppData>(() => loadData())

  useEffect(() => {
    saveData(data)
  }, [data])

  const addTask = useCallback((title: string, areaId: string | null, date: string) => {
    const clean = title.trim()
    if (!clean) return
    const t: Task = {
      id: newId(),
      title: clean,
      areaId,
      date,
      done: false,
      doneAt: null,
      goalId: null,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    }
    setData((d) => ({ ...d, tasks: [...d.tasks, t] }))
  }, [])

  const updateTask = useCallback((id: string, patch: Partial<Task>) => {
    setData((d) => ({
      ...d,
      tasks: d.tasks.map((t) => (t.id === id ? { ...t, ...patch, updatedAt: nowIso() } : t)),
    }))
  }, [])

  const toggleTask = useCallback((id: string) => {
    setData((d) => ({
      ...d,
      tasks: d.tasks.map((t) =>
        t.id === id
          ? { ...t, done: !t.done, doneAt: t.done ? null : nowIso(), updatedAt: nowIso() }
          : t,
      ),
    }))
  }, [])

  const deleteTask = useCallback((id: string) => {
    setData((d) => ({ ...d, tasks: d.tasks.filter((t) => t.id !== id) }))
  }, [])

  const moveTasks = useCallback((ids: string[], date: string) => {
    setData((d) => ({
      ...d,
      tasks: d.tasks.map((t) => (ids.includes(t.id) ? { ...t, date, updatedAt: nowIso() } : t)),
    }))
  }, [])

  const saveDay = useCallback((date: string, energy: Energy, win: string) => {
    const rec: DayRecord = { date, energy, win: win.trim(), updatedAt: nowIso() }
    setData((d) => ({ ...d, days: [...d.days.filter((x) => x.date !== date), rec] }))
  }, [])

  const addArea = useCallback((name: string, color: string) => {
    const a: Area = { id: newId(), name: name.trim() || '새 영역', color, hidden: false }
    setData((d) => ({ ...d, areas: [...d.areas, a] }))
  }, [])

  const updateArea = useCallback((id: string, patch: Partial<Area>) => {
    setData((d) => ({ ...d, areas: d.areas.map((a) => (a.id === id ? { ...a, ...patch } : a)) }))
  }, [])

  // 영역을 지우면 그 영역의 할 일은 '미분류'가 돼요 (할 일은 지우지 않아요).
  const deleteArea = useCallback((id: string) => {
    setData((d) => ({
      ...d,
      areas: d.areas.filter((a) => a.id !== id),
      tasks: d.tasks.map((t) => (t.areaId === id ? { ...t, areaId: null } : t)),
    }))
  }, [])

  const addWeekGoal = useCallback((weekStart: string, text: string, areaId: string | null) => {
    const clean = text.trim()
    if (!clean) return
    const g: WeekGoal = {
      id: newId(),
      weekStart,
      text: clean,
      areaId,
      done: false,
      yearGoalId: null,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    }
    setData((d) => ({ ...d, weekGoals: [...d.weekGoals, g] }))
  }, [])

  const toggleWeekGoal = useCallback((id: string) => {
    setData((d) => ({
      ...d,
      weekGoals: d.weekGoals.map((g) => (g.id === id ? { ...g, done: !g.done, updatedAt: nowIso() } : g)),
    }))
  }, [])

  const deleteWeekGoal = useCallback((id: string) => {
    setData((d) => ({ ...d, weekGoals: d.weekGoals.filter((g) => g.id !== id) }))
  }, [])

  const saveReview = useCallback((weekStart: string, good: string, bad: string, next: string) => {
    const rec: WeeklyReview = {
      weekStart,
      good: good.trim(),
      bad: bad.trim(),
      next: next.trim(),
      updatedAt: nowIso(),
    }
    setData((d) => ({ ...d, reviews: [...d.reviews.filter((r) => r.weekStart !== weekStart), rec] }))
  }, [])

  const dismissPlanWeek = useCallback((weekStart: string) => {
    setData((d) => ({
      ...d,
      dismissedPlanWeeks: d.dismissedPlanWeeks.includes(weekStart)
        ? d.dismissedPlanWeeks
        : [...d.dismissedPlanWeeks, weekStart],
    }))
  }, [])

  const setGroupByArea = useCallback((on: boolean) => {
    setData((d) => ({ ...d, groupByArea: on }))
  }, [])

  const replaceAll = useCallback((next: AppData) => {
    setData(next)
  }, [])

  return {
    data,
    actions: {
      addTask,
      updateTask,
      toggleTask,
      deleteTask,
      moveTasks,
      saveDay,
      addArea,
      updateArea,
      deleteArea,
      setGroupByArea,
      replaceAll,
      addWeekGoal,
      toggleWeekGoal,
      deleteWeekGoal,
      saveReview,
      dismissPlanWeek,
    },
  }
}

export type Actions = ReturnType<typeof useAppData>['actions']
