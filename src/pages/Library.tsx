import { useState } from 'react'
import { ExerciseMeta, useExerciseFilter } from '../components/ExercisePicker'
import { CATEGORY_LABEL, EQUIPMENT_LABEL, MEASURE_LABEL, type Category, type Equipment, type Measure } from '../data/exercises'
import { MUSCLES, type MuscleId } from '../data/muscles'
import { useLibrary } from '../lib/library'
import { addCustomExercise, deleteCustomExercise } from '../lib/store'

function MuscleChips({ value, onChange, exclude }: { value: MuscleId[]; onChange: (v: MuscleId[]) => void; exclude: MuscleId[] }) {
  return (
    <div className="chips">
      {MUSCLES.filter((m) => !exclude.includes(m.id)).map((m) => (
        <button
          key={m.id}
          type="button"
          className={value.includes(m.id) ? 'chip on' : 'chip'}
          onClick={() => onChange(value.includes(m.id) ? value.filter((x) => x !== m.id) : [...value, m.id])}
        >
          {m.label}
        </button>
      ))}
    </div>
  )
}

function NewExercise({ onDone }: { onDone: () => void }) {
  const { reload } = useLibrary()
  const [name, setName] = useState('')
  const [category, setCategory] = useState<Category>('force')
  const [equipment, setEquipment] = useState<Equipment>('halteres')
  const [measure, setMeasure] = useState<Measure>('load')
  const [primary, setPrimary] = useState<MuscleId[]>([])
  const [secondary, setSecondary] = useState<MuscleId[]>([])
  const [err, setErr] = useState<string | null>(null)

  const submit = async () => {
    if (!name.trim() || primary.length === 0) {
      setErr('Indique un nom et au moins un muscle principal.')
      return
    }
    try {
      await addCustomExercise({
        name: name.trim(),
        category,
        equipment,
        measure,
        primary_muscles: primary,
        secondary_muscles: secondary.filter((m) => !primary.includes(m)),
      })
      await reload()
      onDone()
    } catch (e) {
      setErr((e as Error).message)
    }
  }

  return (
    <div className="card form">
      <h2>Nouvel exercice</h2>
      <label>
        Nom
        <input value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <div className="grid3">
        <label>
          Qualité travaillée
          <select value={category} onChange={(e) => setCategory(e.target.value as Category)}>
            {Object.entries(CATEGORY_LABEL).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label>
          Matériel
          <select value={equipment} onChange={(e) => setEquipment(e.target.value as Equipment)}>
            {Object.entries(EQUIPMENT_LABEL).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label>
          Ce que tu notes
          <select value={measure} onChange={(e) => setMeasure(e.target.value as Measure)}>
            {Object.entries(MEASURE_LABEL).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="label">Muscles principaux</p>
      <MuscleChips value={primary} onChange={setPrimary} exclude={[]} />
      <p className="label">Muscles secondaires</p>
      <MuscleChips value={secondary} onChange={setSecondary} exclude={primary} />
      {err && <p className="error">{err}</p>}
      <div className="row actions">
        <button onClick={submit}>Créer l'exercice</button>
        <button className="ghost" onClick={onDone}>
          Annuler
        </button>
      </div>
    </div>
  )
}

export default function Library() {
  const { list, controls } = useExerciseFilter()
  const { reload } = useLibrary()
  const [creating, setCreating] = useState(false)

  return (
    <section>
      <div className="row">
        <h1>Bibliothèque</h1>
        {!creating && <button onClick={() => setCreating(true)}>+ Créer un exercice</button>}
      </div>
      {creating && <NewExercise onDone={() => setCreating(false)} />}
      {controls}
      <p className="muted small">{list.length} exercice(s)</p>
      <ul className="ex-list">
        {list.map((e) => (
          <li key={e.id} className="ex-item static">
            <span className="ex-name">
              {e.name} {e.custom && <span className="badge">Perso</span>}
            </span>
            <ExerciseMeta ex={e} />
            {e.custom && (
              <button
                className="ghost small danger"
                onClick={async () => {
                  if (!confirm(`Supprimer « ${e.name} » de la bibliothèque ? Les séances passées gardent leurs données.`)) return
                  await deleteCustomExercise(e.id.slice(2))
                  await reload()
                }}
              >
                Supprimer
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
