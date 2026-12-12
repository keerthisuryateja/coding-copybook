import { useEffect, useState } from 'react'
import { initial } from './library'

export const defaults = {
  font: window.matchMedia('(max-width: 600px)').matches ? 15 : 16,
  repetitions: 5,
  opacity: 32,
  tab: 4,
  syntax: false,
  light: false,
  highlight: true,
  auto: false,
}
export type Settings = typeof defaults
export type Copy = { text: string; cursor: number }
export const blank: Copy = { text: '', cursor: 0 }
export type Progress = { index: number; copies: Copy[] }
export const fresh: Progress = { index: 0, copies: [] }
export interface State {
  methods?: Record<string, string>
  id: string
  history: Record<string, string>
  settings: Settings
  progress: Record<string, Progress>
  completed: string[]
  ratio: number
  typographyVersion?: number
}
const start: State = {
  id: initial.id,
  history: {},
  settings: defaults,
  progress: {},
  completed: [],
  ratio: 38,
  typographyVersion: 2,
}
const key = 'codecopy.v1'
export function usePractice() {
  const [state, set] = useState<State>(() => {
    try {
      const saved: State | null = JSON.parse(
        localStorage.getItem(key) || 'null',
      )
      if (!saved) return start
      // Replace the old desktop default once, keeping other saved sizes.
      if (!saved.typographyVersion && saved.settings.font === 22) {
        saved.settings.font = defaults.font
      }
      return { ...saved, typographyVersion: 2 }
    } catch {
      return start
    }
  })
  const [failed, warn] = useState(false)
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state))
    } catch {
      warn(true)
    }
  }, [state])
  function update(changes: Partial<State>) {
    set((prev) => ({ ...prev, ...changes }))
  }
  return { state, update, failed }
}
export function errors(text: string, solution: string) {
  return [...text].reduce(
    (n, ch, i) => n + Number(ch !== '\0' && ch !== solution[i]),
    0,
  )
}
