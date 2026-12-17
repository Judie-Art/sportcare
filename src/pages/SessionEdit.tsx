import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import BodyMap from '../components/BodyMap'
import ExercisePicker from '../components/ExercisePicker'
import SetTable from '../components/SetTable'
import type { Exercise } from '../data/exercises'
import { isFilled, muscleSets } from '../lib/analysis'
import { fmtDate, fmtNum, formatClock, todayISO } from '../lib/format'
import { useLibrary } from '../lib/library'
import { deleteSession, getSession, listSessions, saveSession } from '../lib/store'
import type { Session, SessionExercise, SetEntry } from '../lib/types'

type Draft = Omit<Session, 'id'> & { id?: string }

function emptyDraft(date: string): Draft {
  return { date, status: date > todayISO() ? 'planned' : 'done', is_kine: false, title: '', notes: '', exercises: [] }
}

function describeSet(s: SetEntry): string {
  const p: string[] = []
  if (s.reps != null) p.push(`${s.reps} rép.`)
  if (s.load_kg != null) p.push(`${fmtNum(s.load_kg)} kg`)
  if (s.duration_s != null) p.push(formatClock(s.duration_s))
  if (s.distance_m != null) p.push(`${fmtNum(s.distance_m)} m`)
  if (s.time_s != null) p.push(formatClock(s.time_s))
  return p.join(' · ')
}

export default function SessionEdit() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const nav = useNavigate()
  const { byId } = useLibrary()
  const isNew = !id || id === 'nouvelle'

  const [draft, setDraft] = useState<Draft | null>(isNew ? emptyDraft(params.get('date') ?? todayISO()) : null)
  const [history, setHistory] = useState<Session[]>([])
  const [picking, setPicking] = useState(false)
  const [saving, setSaving] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)

  useEffect(() => {
    listSessions().then(setHistory).catch(() => {})
    if (isNew) return
    getSession(id!)
      .then((s) => (s ? setDraft(s) : setMsg('Séance introuvable.')))
      .catch((e: Error) => setMsg(e.message))
  }, [id, isNew])

  const set = (patch: Partial<Draft>) => {
    setDraft((d) => (d ? { ...d, ...patch } : d))
    setDirty(true)
  }
  const setEx = (i: number, patch: Partial<SessionExercise>) =>
    set({ exercises: draft!.exercises.map((e, j) => (j === i ? { ...e, ...patch } : e)) })
  const move = (i: number, dir: -1 | 1) => {
    const list = [...draft!.exercises]
    const j = i + dir
    if (j < 0 || j >= list.length) return
    ;[list[i], list[j]] = [list[j], list[i]]
    set({ exercises: list })
  }

  const values = useMemo(
    () => (draft ? muscleSets([{ ...draft, id: 'x', status: 'planned' }], byId) : {}),
    [draft, byId],
  )

  /** Dernière séance réalisée contenant cet exercice, avant la date de la séance en cours. */
  const lastTime = (exerciseId: string) => {
    if (!draft) return null
    const prev = history
      .filter((s) => s.id !== draft.id && s.status === 'done' && s.date <= draft.date)
      .sort((a, b) => b.date.localeCompare(a.date))
      .find((s) => s.exercises.some((e) => e.exerciseId === exerciseId && e.sets.some(isFilled)))
    if (!prev) return null
    const ex = prev.exercises.find((e) => e.exerciseId === exerciseId)!
    return { date: prev.date, sets: ex.sets.filter(isFilled) }
  }

  if (!draft) return <p className="muted">{msg ?? 'Chargement…'}</p>

  const addExercise = (e: Exercise) => {
    const last = lastTime(e.id)
    const sets: SetEntry[] = last ? last.sets.map((s) => ({ ...s })) : [{}]
    set({ exercises: [...draft.exercises, { exerciseId: e.id, name: e.name, measure: e.measure, notes: '', sets }] })
    setPicking(false)
  }

  const save = async (after?: 'stay') => {
    setSaving(true)
    setMsg(null)
    try {
      const saved = await saveSession(draft)
      setDraft(saved)
      setDirty(false)
      setMsg('Séance enregistrée.')
      if (isNew && after !== 'stay') nav(`/seance/${saved.id}`, { replace: true })
      return saved
    } catch (e) {
      setMsg('Erreur : ' + (e as Error).message)
    } finally {
      setSaving(false)
    }
  }

  const duplicate = async () => {
    const copy: Draft = {
      ...draft,
      id: undefined,
      date: todayISO(),
      status: 'planned',
      exercises: draft.exercises.map((e) => ({ ...e, sets: e.sets.map((s) => ({ ...s })) })),
    }
    const saved = await saveSession(copy)
    nav(`/seance/${saved.id}`)
  }

  const remove = async () => {
    if (!draft.id || !confirm('Supprimer définitivement cette séance ?')) return
    await deleteSession(draft.id)
    nav('/seances')
  }

  return (
    <section className="edit">
      <div className="row">
        <h1>{isNew ? 'Nouvelle séance' : 'Séance'}</h1>
        <button onClick={() => save()} disabled={saving}>
          {saving ? 'Enregistrement…' : dirty || isNew ? 'Enregistrer' : 'Enregistrée'}
        </button>
      </div>
      {msg && <p className={msg.startsWith('Erreur') ? 'error' : 'ok'}>{msg}</p>}

      <div className="card form">
        <label>
          Date
          <input type="date" value={draft.date} onChange={(e) => set({ date: e.target.value })} />
        </label>
        <label>
          Titre
          <input placeholder="Ex. : Force bas du corps" value={draft.title} onChange={(e) => set({ title: e.target.value })} />
        </label>
        <div className="segmented">
          <button className={draft.status === 'planned' ? 'on' : ''} onClick={() => set({ status: 'planned' })}>
            Prévue
          </button>
          <button className={draft.status === 'done' ? 'on' : ''} onClick={() => set({ status: 'done' })}>
            Réalisée
          </button>
        </div>
        <label className="check big">
          <input type="checkbox" checked={draft.is_kine} onChange={(e) => set({ is_kine: e.target.checked })} />
          C'était une séance kiné
        </label>
        <label>
          Notes de séance
          <textarea
            rows={3}
            placeholder="Sensations, douleurs, consignes…"
            value={draft.notes}
            onChange={(e) => set({ notes: e.target.value })}
          />
        </label>
      </div>

      <h2>Exercices</h2>
      {draft.exercises.length === 0 && <p className="muted">Aucun exercice pour l'instant.</p>}
      <div className="stack">
        {draft.exercises.map((ex, i) => {
          const last = lastTime(ex.exerciseId)
          const def = byId.get(ex.exerciseId)
          return (
            <div className="card exercise" key={i}>
              <div className="row">
                <h3>
                  {i + 1}. {ex.name}
                </h3>
                <span className="tools">
                  <button className="icon" aria-label="Monter" onClick={() => move(i, -1)} disabled={i === 0}>
                    ↑
                  </button>
                  <button className="icon" aria-label="Descendre" onClick={() => move(i, 1)} disabled={i === draft.exercises.length - 1}>
                    ↓
                  </button>
                  <button
                    className="icon danger"
                    aria-label="Retirer l'exercice"
                    onClick={() => set({ exercises: draft.exercises.filter((_, j) => j !== i) })}
                  >
                    ×
                  </button>
                </span>
              </div>
              {!def && <p className="hint">Exercice supprimé de la bibliothèque : il n'apparaît plus sur la silhouette.</p>}
              {last && (
                <p className="hint">
                  Dernière fois ({fmtDate(last.date)}) : {last.sets.map(describeSet).join(' / ')}
                </p>
              )}
              <SetTable measure={ex.measure} sets={ex.sets} onChange={(sets) => setEx(i, { sets })} />
              <input
                className="ex-notes"
                placeholder="Note sur l'exercice (facultatif)"
                value={ex.notes ?? ''}
                onChange={(e) => setEx(i, { notes: e.target.value })}
              />
            </div>
          )
        })}
      </div>
      <button className="ghost wide" onClick={() => setPicking(true)}>
        + Ajouter un exercice
      </button>

      {draft.exercises.length > 0 && (
        <div className="card">
          <h2>Muscles ciblés par cette séance</h2>
          <BodyMap values={values} max={6} />
        </div>
      )}

      <div className="row actions">
        <button onClick={() => save()} disabled={saving}>
          Enregistrer
        </button>
        {draft.id && (
          <>
            <button className="ghost" onClick={duplicate}>
              Dupliquer en séance prévue
            </button>
            <button className="ghost danger" onClick={remove}>
              Supprimer
            </button>
          </>
        )}
      </div>

      {picking && <ExercisePicker onPick={addExercise} onClose={() => setPicking(false)} />}
    </section>
  )
}
