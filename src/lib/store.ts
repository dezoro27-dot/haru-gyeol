import { useCallback, useEffect, useState } from 'react'
import { loadData, saveData } from './storage'
import { newId } from './id'
import type { AppData, Area, DayRecord, Energy, Goal, Habit, HabitFreq, HabitLog, Task, WeekGoal, WeeklyReview } from '../types'

const nowIso = () => new Date().toISOString()

export type NewGoal = Pick<Goal, 'title' | 'areaId' | 'year' | 'horizon' | 'quarter' | 'parentId' | 'mode' | 'target' | 'unit'>
export type NewHabit = Pick<Habit, 'name' | 'areaId' | 'freq' | 'goalId'>

// 앱 전체 데이터와 바꾸는 기능(행동)을 한곳에서 관리해요.
export function useAppData() {
  const [data, setData] = useState<AppData>(() => loadData())

  useEffect(() => {
    saveData(data)
  }, [data])

  const addTask = useCallback((title: string, areaId: string | null, date: string, goalId: string | null = null) => {
    const clean = title.trim()
    if (!clean) return
    const t: Task = {
      id: newId(),
      title: clean,
      areaId,
      date,
      done: false,
      doneAt: null,
      goalId,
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
        t.id === id ? { ...t, done: !t.done, doneAt: t.done ? null : nowIso(), updatedAt: nowIso() } : t,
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
      habits: d.habits.map((h) => (h.areaId === id ? { ...h, areaId: null } : h)),
    }))
  }, [])

  const setGroupByArea = useCallback((on: boolean) => {
    setData((d) => ({ ...d, groupByArea: on }))
  }, [])

  const replaceAll = useCallback((next: AppData) => {
    setData(next)
  }, [])

  // ── 주간 목표 ──
  const addWeekGoal = useCallback((weekStart: string, text: string, areaId: string | null, goalId: string | null = null) => {
    const clean = text.trim()
    if (!clean) return
    const g: WeekGoal = {
      id: newId(),
      weekStart,
      text: clean,
      areaId,
      done: false,
      doneAt: null,
      goalId,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    }
    setData((d) => ({ ...d, weekGoals: [...d.weekGoals, g] }))
  }, [])

  const updateWeekGoal = useCallback((id: string, patch: Partial<WeekGoal>) => {
    setData((d) => ({
      ...d,
      weekGoals: d.weekGoals.map((g) => (g.id === id ? { ...g, ...patch, updatedAt: nowIso() } : g)),
    }))
  }, [])

  const toggleWeekGoal = useCallback((id: string) => {
    setData((d) => ({
      ...d,
      weekGoals: d.weekGoals.map((g) =>
        g.id === id ? { ...g, done: !g.done, doneAt: g.done ? null : nowIso(), updatedAt: nowIso() } : g,
      ),
    }))
  }, [])

  const deleteWeekGoal = useCallback((id: string) => {
    setData((d) => ({ ...d, weekGoals: d.weekGoals.filter((g) => g.id !== id) }))
  }, [])

  const saveReview = useCallback((weekStart: string, good: string, bad: string, next: string) => {
    const rec: WeeklyReview = { weekStart, good: good.trim(), bad: bad.trim(), next: next.trim(), updatedAt: nowIso() }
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

  // ── 목표 ──
  const addGoal = useCallback((input: NewGoal) => {
    const now = nowIso()
    const g: Goal = {
      id: newId(),
      ...input,
      title: input.title.trim() || '새 목표',
      current: 0,
      history: input.mode === 'manual' ? [{ at: now, value: 0 }] : [],
      done: false,
      doneAt: null,
      archived: false,
      createdAt: now,
      updatedAt: now,
    }
    setData((d) => ({ ...d, goals: [...d.goals, g] }))
    return g.id
  }, [])

  const updateGoal = useCallback((id: string, patch: Partial<Goal>) => {
    setData((d) => ({
      ...d,
      goals: d.goals.map((g) => (g.id === id ? { ...g, ...patch, updatedAt: nowIso() } : g)),
    }))
  }, [])

  // 목표를 지우면 연결된 할 일·주간 목표·습관은 남기고 연결만 풀어요.
  const deleteGoal = useCallback((id: string) => {
    setData((d) => ({
      ...d,
      goals: d.goals.filter((g) => g.id !== id).map((g) => (g.parentId === id ? { ...g, parentId: null } : g)),
      tasks: d.tasks.map((t) => (t.goalId === id ? { ...t, goalId: null } : t)),
      weekGoals: d.weekGoals.map((w) => (w.goalId === id ? { ...w, goalId: null } : w)),
      habits: d.habits.map((h) => (h.goalId === id ? { ...h, goalId: null } : h)),
    }))
  }, [])

  // 숫자 목표: +1 / -1 (0 이상, 목표 숫자까지)
  const stepGoalValue = useCallback((id: string, delta: number) => {
    setData((d) => ({
      ...d,
      goals: d.goals.map((g) => {
        if (g.id !== id || g.mode !== 'manual') return g
        const max = g.target ?? Infinity
        const value = Math.max(0, Math.min(max, g.current + delta))
        if (value === g.current) return g
        return { ...g, current: value, history: [...g.history, { at: nowIso(), value }], updatedAt: nowIso() }
      }),
    }))
  }, [])

  const toggleGoalDone = useCallback((id: string) => {
    setData((d) => ({
      ...d,
      goals: d.goals.map((g) =>
        g.id === id ? { ...g, done: !g.done, doneAt: g.done ? null : nowIso(), updatedAt: nowIso() } : g,
      ),
    }))
  }, [])

  const setGoalArchived = useCallback((id: string, archived: boolean) => {
    setData((d) => ({ ...d, goals: d.goals.map((g) => (g.id === id ? { ...g, archived, updatedAt: nowIso() } : g)) }))
  }, [])

  // ── 습관 ──
  const addHabit = useCallback((input: NewHabit) => {
    const now = nowIso()
    const h: Habit = { id: newId(), ...input, name: input.name.trim() || '새 습관', reminderTime: null, archived: false, createdAt: now, updatedAt: now }
    setData((d) => ({ ...d, habits: [...d.habits, h] }))
  }, [])

  const setHabitArchived = useCallback((id: string, archived: boolean) => {
    setData((d) => ({ ...d, habits: d.habits.map((h) => (h.id === id ? { ...h, archived, updatedAt: nowIso() } : h)) }))
  }, [])

  const updateHabit = useCallback((id: string, patch: Partial<Habit>) => {
    setData((d) => ({ ...d, habits: d.habits.map((h) => (h.id === id ? { ...h, ...patch, updatedAt: nowIso() } : h)) }))
  }, [])

  const deleteHabit = useCallback((id: string) => {
    setData((d) => ({
      ...d,
      habits: d.habits.filter((h) => h.id !== id),
      habitLogs: d.habitLogs.filter((l) => l.habitId !== id),
    }))
  }, [])

  // 날짜별 체크 켜기/끄기
  const toggleHabitLog = useCallback((habitId: string, date: string) => {
    setData((d) => {
      const exists = d.habitLogs.some((l) => l.habitId === habitId && l.date === date)
      const habitLogs: HabitLog[] = exists
        ? d.habitLogs.filter((l) => !(l.habitId === habitId && l.date === date))
        : [...d.habitLogs, { habitId, date, createdAt: nowIso() }]
      return { ...d, habitLogs }
    })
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
      updateWeekGoal,
      toggleWeekGoal,
      deleteWeekGoal,
      saveReview,
      dismissPlanWeek,
      addGoal,
      updateGoal,
      deleteGoal,
      stepGoalValue,
      toggleGoalDone,
      setGoalArchived,
      addHabit,
      setHabitArchived,
      updateHabit,
      deleteHabit,
      toggleHabitLog,
    },
  }
}

export type Actions = ReturnType<typeof useAppData>['actions']
export type { HabitFreq }
