import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { CustomExerciseRow, Measurement, Session } from './types'

// Clé publiable : prévue pour être exposée dans le navigateur, la protection vient des règles RLS (Row Level Security).
// En développement local, sans .env.local et avec VITE_DEMO=1, l'app passe en mode démonstration.
const DEFAULT_URL = 'https://sosfdnnwutlgahhahqvx.supabase.co'
const DEFAULT_KEY = 'sb_publishable_ZYtbyy_pwQmuAAeqGXTXUA_fjkRMsCU'
const demo = import.meta.env.VITE_DEMO === '1'
const url = demo ? undefined : ((import.meta.env.VITE_SUPABASE_URL as string | undefined) || DEFAULT_URL)
const key = demo ? undefined : ((import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) || DEFAULT_KEY)

/** Mode démo : sans configuration Supabase, les données restent dans le navigateur. */
export const DEMO_MODE = !url || !key

export const supabase: SupabaseClient | null = DEMO_MODE ? null : createClient(url!, key!)

const LS_SESSIONS = 'sportcare.sessions'
const LS_CUSTOM = 'sportcare.custom_exercises'
const LS_MEASURES = 'sportcare.measurements'

function lsGet<T>(k: string): T[] {
  try {
    return JSON.parse(localStorage.getItem(k) ?? '[]') as T[]
  } catch {
    return []
  }
}
function lsSet<T>(k: string, v: T[]) {
  localStorage.setItem(k, JSON.stringify(v))
}

function check<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message)
  return res.data
}

const SESSION_COLS = 'id, date, status, is_kine, title, notes, exercises, updated_at'

export async function listSessions(): Promise<Session[]> {
  if (!supabase) {
    return lsGet<Session>(LS_SESSIONS).sort((a, b) => b.date.localeCompare(a.date))
  }
  return check(
    await supabase.from('sessions').select(SESSION_COLS).order('date', { ascending: false }),
  ) as Session[]
}

export async function getSession(id: string): Promise<Session | null> {
  if (!supabase) return lsGet<Session>(LS_SESSIONS).find((s) => s.id === id) ?? null
  return check(
    await supabase.from('sessions').select(SESSION_COLS).eq('id', id).maybeSingle(),
  ) as Session | null
}

export async function saveSession(s: Omit<Session, 'id'> & { id?: string }): Promise<Session> {
  const payload = {
    date: s.date,
    status: s.status,
    is_kine: s.is_kine,
    title: s.title,
    notes: s.notes,
    exercises: s.exercises,
  }
  if (!supabase) {
    const all = lsGet<Session>(LS_SESSIONS)
    const saved: Session = { ...payload, id: s.id ?? crypto.randomUUID(), updated_at: new Date().toISOString() }
    lsSet(LS_SESSIONS, [...all.filter((x) => x.id !== saved.id), saved])
    return saved
  }
  if (s.id) {
    return check(
      await supabase.from('sessions').update(payload).eq('id', s.id).select(SESSION_COLS).single(),
    ) as Session
  }
  return check(await supabase.from('sessions').insert(payload).select(SESSION_COLS).single()) as Session
}

export async function deleteSession(id: string): Promise<void> {
  if (!supabase) {
    lsSet(LS_SESSIONS, lsGet<Session>(LS_SESSIONS).filter((s) => s.id !== id))
    return
  }
  check(await supabase.from('sessions').delete().eq('id', id))
}

const CUSTOM_COLS = 'id, name, category, equipment, measure, primary_muscles, secondary_muscles'

export async function listCustomExercises(): Promise<CustomExerciseRow[]> {
  if (!supabase) return lsGet<CustomExerciseRow>(LS_CUSTOM)
  return check(
    await supabase.from('custom_exercises').select(CUSTOM_COLS).order('name'),
  ) as CustomExerciseRow[]
}

export async function addCustomExercise(row: Omit<CustomExerciseRow, 'id'>): Promise<CustomExerciseRow> {
  if (!supabase) {
    const saved = { ...row, id: crypto.randomUUID() }
    lsSet(LS_CUSTOM, [...lsGet<CustomExerciseRow>(LS_CUSTOM), saved])
    return saved
  }
  return check(
    await supabase.from('custom_exercises').insert(row).select(CUSTOM_COLS).single(),
  ) as CustomExerciseRow
}

export async function deleteCustomExercise(id: string): Promise<void> {
  if (!supabase) {
    lsSet(LS_CUSTOM, lsGet<CustomExerciseRow>(LS_CUSTOM).filter((r) => r.id !== id))
    return
  }
  check(await supabase.from('custom_exercises').delete().eq('id', id))
}

const MEASURE_COLS = 'id, date, data, notes'

export async function listMeasurements(): Promise<Measurement[]> {
  if (!supabase) return lsGet<Measurement>(LS_MEASURES).sort((a, b) => b.date.localeCompare(a.date))
  return check(
    await supabase.from('measurements').select(MEASURE_COLS).order('date', { ascending: false }),
  ) as Measurement[]
}

export async function saveMeasurement(m: Omit<Measurement, 'id'> & { id?: string }): Promise<Measurement> {
  const payload = { date: m.date, data: m.data, notes: m.notes }
  if (!supabase) {
    const saved = { ...payload, id: m.id ?? crypto.randomUUID() }
    lsSet(LS_MEASURES, [...lsGet<Measurement>(LS_MEASURES).filter((x) => x.id !== saved.id), saved])
    return saved
  }
  if (m.id) {
    return check(
      await supabase.from('measurements').update(payload).eq('id', m.id).select(MEASURE_COLS).single(),
    ) as Measurement
  }
  return check(await supabase.from('measurements').insert(payload).select(MEASURE_COLS).single()) as Measurement
}

export async function deleteMeasurement(id: string): Promise<void> {
  if (!supabase) {
    lsSet(LS_MEASURES, lsGet<Measurement>(LS_MEASURES).filter((m) => m.id !== id))
    return
  }
  check(await supabase.from('measurements').delete().eq('id', id))
}

/** Sauvegarde complète au format JSON (séances et exercices personnels). */
export async function exportAll(): Promise<string> {
  const [sessions, custom, measurements] = await Promise.all([listSessions(), listCustomExercises(), listMeasurements()])
  return JSON.stringify(
    { exported_at: new Date().toISOString(), sessions, custom_exercises: custom, measurements },
    null,
    2,
  )
}
