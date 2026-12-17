import type { Measure, Category, Equipment } from '../data/exercises'
import type { MuscleId } from '../data/muscles'

export interface SetEntry {
  reps?: number | null
  load_kg?: number | null
  duration_s?: number | null
  distance_m?: number | null
  time_s?: number | null
}

export interface SessionExercise {
  exerciseId: string
  name: string
  measure: Measure
  notes?: string
  sets: SetEntry[]
}

export type SessionStatus = 'planned' | 'done'

export interface Session {
  id: string
  date: string // AAAA-MM-JJ
  status: SessionStatus
  is_kine: boolean
  title: string
  notes: string
  exercises: SessionExercise[]
  updated_at?: string
}

export interface CustomExerciseRow {
  id: string
  name: string
  category: Category
  equipment: Equipment
  measure: Measure
  primary_muscles: MuscleId[]
  secondary_muscles: MuscleId[]
}

export interface Measurement {
  id: string
  date: string
  data: Record<string, number>
  notes: string
}
