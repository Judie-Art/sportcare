import type { Exercise } from '../data/exercises'
import type { MuscleId } from '../data/muscles'
import type { Session, SessionExercise, SetEntry } from './types'

/** Une série compte si elle contient au moins une valeur saisie. */
export function isFilled(s: SetEntry): boolean {
  return [s.reps, s.load_kg, s.duration_s, s.distance_m, s.time_s].some((v) => v != null)
}

/**
 * Séries reçues par chaque muscle : 1 par série quand le muscle est principal,
 * 0,5 quand il est secondaire.
 */
export function muscleSets(sessions: Session[], byId: Map<string, Exercise>): Partial<Record<MuscleId, number>> {
  const out: Partial<Record<MuscleId, number>> = {}
  for (const s of sessions) {
    for (const ex of s.exercises) {
      const def = byId.get(ex.exerciseId)
      if (!def) continue
      const n = ex.sets.filter(isFilled).length || (s.status === 'planned' ? ex.sets.length : 0)
      if (!n) continue
      for (const m of def.primary) out[m] = (out[m] ?? 0) + n
      for (const m of def.secondary) out[m] = (out[m] ?? 0) + n * 0.5
    }
  }
  return out
}

/** Charge maximale estimée sur 1 répétition (formule d'Epley), valable jusqu'à environ 10 répétitions. */
export function epley1RM(load: number, reps: number): number {
  if (reps <= 1) return load
  return load * (1 + reps / 30)
}

export type MetricId =
  | 'max_load' | 'e1rm' | 'volume' | 'total_reps' | 'max_reps'
  | 'max_duration' | 'total_duration' | 'best_time' | 'distance' | 'pace' | 'speed'

export interface MetricDef {
  id: MetricId
  label: string
  unit: string
  /** true si une valeur plus basse est meilleure */
  lowerIsBetter?: boolean
  clock?: boolean
  compute: (ex: SessionExercise) => number | null
}

const num = (v: number | null | undefined) => (v == null ? null : v)

function maxOf(vals: (number | null)[]): number | null {
  const v = vals.filter((x): x is number => x != null)
  return v.length ? Math.max(...v) : null
}
function minOf(vals: (number | null)[]): number | null {
  const v = vals.filter((x): x is number => x != null)
  return v.length ? Math.min(...v) : null
}
function sumOf(vals: (number | null)[]): number | null {
  const v = vals.filter((x): x is number => x != null)
  return v.length ? v.reduce((a, b) => a + b, 0) : null
}

export const METRICS: Record<MetricId, MetricDef> = {
  max_load: { id: 'max_load', label: 'Charge maximale', unit: 'kg', compute: (e) => maxOf(e.sets.map((s) => num(s.load_kg))) },
  e1rm: {
    id: 'e1rm',
    label: '1RM estimé (Epley)',
    unit: 'kg',
    compute: (e) =>
      maxOf(e.sets.map((s) => (s.load_kg != null && s.reps ? epley1RM(s.load_kg, s.reps) : null))),
  },
  volume: {
    id: 'volume',
    label: 'Volume (répétitions × charge)',
    unit: 'kg',
    compute: (e) => sumOf(e.sets.map((s) => (s.load_kg != null && s.reps != null ? s.load_kg * s.reps : null))),
  },
  total_reps: { id: 'total_reps', label: 'Répétitions totales', unit: 'rép.', compute: (e) => sumOf(e.sets.map((s) => num(s.reps))) },
  max_reps: { id: 'max_reps', label: 'Répétitions max sur une série', unit: 'rép.', compute: (e) => maxOf(e.sets.map((s) => num(s.reps))) },
  max_duration: { id: 'max_duration', label: 'Durée maximale', unit: 's', clock: true, compute: (e) => maxOf(e.sets.map((s) => num(s.duration_s))) },
  total_duration: { id: 'total_duration', label: 'Durée totale', unit: 's', clock: true, compute: (e) => sumOf(e.sets.map((s) => num(s.duration_s))) },
  best_time: { id: 'best_time', label: 'Meilleur temps', unit: 's', clock: true, lowerIsBetter: true, compute: (e) => minOf(e.sets.map((s) => num(s.time_s))) },
  distance: { id: 'distance', label: 'Distance totale', unit: 'm', compute: (e) => sumOf(e.sets.map((s) => num(s.distance_m))) },
  speed: {
    id: 'speed',
    label: 'Vitesse moyenne',
    unit: 'km/h',
    compute: (e) => {
      const d = sumOf(e.sets.map((s) => (s.distance_m && s.time_s ? s.distance_m : null)))
      const t = sumOf(e.sets.map((s) => (s.distance_m && s.time_s ? s.time_s : null)))
      return d && t ? (d / t) * 3.6 : null
    },
  },
  pace: {
    id: 'pace',
    label: 'Allure moyenne (par km)',
    unit: 's/km',
    clock: true,
    lowerIsBetter: true,
    compute: (e) => {
      const d = sumOf(e.sets.map((s) => (s.distance_m && s.time_s ? s.distance_m : null)))
      const t = sumOf(e.sets.map((s) => (s.distance_m && s.time_s ? s.time_s : null)))
      return d && t ? t / (d / 1000) : null
    },
  },
}

export const METRICS_BY_MEASURE: Record<Exercise['measure'], MetricId[]> = {
  load: ['max_load', 'e1rm', 'volume', 'total_reps'],
  bodyweight: ['max_reps', 'total_reps', 'max_load', 'volume'],
  hold: ['max_duration', 'total_duration', 'max_load'],
  distance: ['best_time', 'speed', 'pace', 'distance'],
}
