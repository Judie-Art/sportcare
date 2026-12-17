import { useMemo, useState } from 'react'
import { CATEGORY_LABEL, EQUIPMENT_LABEL, type Category, type Exercise } from '../data/exercises'
import { MUSCLES, MUSCLE_LABEL, type MuscleId } from '../data/muscles'
import { useLibrary } from '../lib/library'

export function normalize(s: string) {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
}

export function useExerciseFilter() {
  const { exercises } = useLibrary()
  const [q, setQ] = useState('')
  const [muscle, setMuscle] = useState<MuscleId | ''>('')
  const [cat, setCat] = useState<Category | ''>('')
  const list = useMemo(() => {
    const nq = normalize(q)
    const out = exercises.filter(
      (e) =>
        (!nq || normalize(e.name).includes(nq)) &&
        (!muscle || e.primary.includes(muscle) || e.secondary.includes(muscle)) &&
        (!cat || e.category === cat),
    )
    // Les exercices où le muscle choisi est principal passent en premier.
    if (muscle) out.sort((a, b) => Number(b.primary.includes(muscle)) - Number(a.primary.includes(muscle)))
    return out
  }, [exercises, q, muscle, cat])

  const controls = (
    <div className="filters">
      <input type="search" placeholder="Rechercher un exercice" value={q} onChange={(e) => setQ(e.target.value)} />
      <select value={muscle} onChange={(e) => setMuscle(e.target.value as MuscleId | '')}>
        <option value="">Tous les muscles</option>
        {MUSCLES.map((m) => (
          <option key={m.id} value={m.id}>
            {m.label}
          </option>
        ))}
      </select>
      <select value={cat} onChange={(e) => setCat(e.target.value as Category | '')}>
        <option value="">Toutes les qualités</option>
        {Object.entries(CATEGORY_LABEL).map(([k, v]) => (
          <option key={k} value={k}>
            {v}
          </option>
        ))}
      </select>
    </div>
  )
  return { list, controls }
}

export function ExerciseMeta({ ex }: { ex: Exercise }) {
  return (
    <span className="meta">
      {CATEGORY_LABEL[ex.category]} · {EQUIPMENT_LABEL[ex.equipment]}
      <br />
      <b>{ex.primary.map((m) => MUSCLE_LABEL[m]).join(', ')}</b>
      {ex.secondary.length > 0 && <> + {ex.secondary.map((m) => MUSCLE_LABEL[m]).join(', ')}</>}
    </span>
  )
}

export default function ExercisePicker({ onPick, onClose }: { onPick: (e: Exercise) => void; onClose: () => void }) {
  const { list, controls } = useExerciseFilter()
  return (
    <div className="modal" role="dialog" aria-label="Choisir un exercice">
      <div className="modal-head">
        <h2>Ajouter un exercice</h2>
        <button className="ghost" onClick={onClose}>
          Fermer
        </button>
      </div>
      {controls}
      <ul className="ex-list">
        {list.map((e) => (
          <li key={e.id}>
            <button className="ex-item" onClick={() => onPick(e)}>
              <span className="ex-name">{e.name}</span>
              <ExerciseMeta ex={e} />
            </button>
          </li>
        ))}
        {list.length === 0 && <li className="muted">Aucun exercice. Tu peux en créer un dans la bibliothèque.</li>}
      </ul>
    </div>
  )
}
