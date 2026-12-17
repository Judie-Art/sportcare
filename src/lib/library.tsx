import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { BUILTIN_EXERCISES, type Exercise } from '../data/exercises'
import { listCustomExercises } from './store'

interface LibraryCtx {
  exercises: Exercise[]
  byId: Map<string, Exercise>
  reload: () => Promise<void>
}

const Ctx = createContext<LibraryCtx | null>(null)

export function LibraryProvider({ children }: { children: ReactNode }) {
  const [custom, setCustom] = useState<Exercise[]>([])

  const reload = useCallback(async () => {
    const rows = await listCustomExercises()
    setCustom(
      rows.map((r) => ({
        id: 'c:' + r.id,
        name: r.name,
        category: r.category,
        equipment: r.equipment,
        measure: r.measure,
        primary: r.primary_muscles,
        secondary: r.secondary_muscles,
        custom: true,
      })),
    )
  }, [])

  useEffect(() => {
    reload().catch(console.error)
  }, [reload])

  const value = useMemo(() => {
    const exercises = [...BUILTIN_EXERCISES, ...custom].sort((a, b) => a.name.localeCompare(b.name, 'fr'))
    return { exercises, byId: new Map(exercises.map((e) => [e.id, e])), reload }
  }, [custom, reload])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useLibrary(): LibraryCtx {
  const v = useContext(Ctx)
  if (!v) throw new Error('LibraryProvider manquant')
  return v
}
