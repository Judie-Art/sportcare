import type { Measure } from '../data/exercises'
import type { SetEntry } from '../lib/types'
import { ClockField, NumField } from './Fields'

type Col = { key: keyof SetEntry; label: string; clock?: boolean; placeholder?: string }

export const COLUMNS: Record<Measure, Col[]> = {
  load: [
    { key: 'reps', label: 'Rép.' },
    { key: 'load_kg', label: 'Charge (kg)' },
  ],
  bodyweight: [
    { key: 'reps', label: 'Rép.' },
    { key: 'load_kg', label: 'Lest (kg)', placeholder: 'facultatif' },
  ],
  hold: [
    { key: 'duration_s', label: 'Durée', clock: true },
    { key: 'load_kg', label: 'Charge (kg)', placeholder: 'facultatif' },
  ],
  distance: [
    { key: 'distance_m', label: 'Distance (m)' },
    { key: 'time_s', label: 'Temps', clock: true },
  ],
}

export default function SetTable({
  measure,
  sets,
  onChange,
}: {
  measure: Measure
  sets: SetEntry[]
  onChange: (sets: SetEntry[]) => void
}) {
  const cols = COLUMNS[measure]
  const update = (i: number, key: keyof SetEntry, v: number | null) =>
    onChange(sets.map((s, j) => (j === i ? { ...s, [key]: v } : s)))

  return (
    <div className="sets">
      <table>
        <thead>
          <tr>
            <th>Série</th>
            {cols.map((c) => (
              <th key={c.key}>{c.label}</th>
            ))}
            <th aria-label="Supprimer" />
          </tr>
        </thead>
        <tbody>
          {sets.map((s, i) => (
            <tr key={i}>
              <td className="idx">{i + 1}</td>
              {cols.map((c) => (
                <td key={c.key}>
                  {c.clock ? (
                    <ClockField label={`${c.label} série ${i + 1}`} value={s[c.key]} onChange={(v) => update(i, c.key, v)} />
                  ) : (
                    <NumField
                      label={`${c.label} série ${i + 1}`}
                      placeholder={c.placeholder}
                      value={s[c.key]}
                      onChange={(v) => update(i, c.key, v)}
                    />
                  )}
                </td>
              ))}
              <td>
                <button className="icon" aria-label={`Supprimer la série ${i + 1}`} onClick={() => onChange(sets.filter((_, j) => j !== i))}>
                  ×
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <button className="ghost small" onClick={() => onChange([...sets, { ...(sets[sets.length - 1] ?? {}) }])}>
        + Ajouter une série
      </button>
      {measure === 'distance' || measure === 'hold' ? (
        <p className="hint">Temps : 1:30 pour 1 min 30, 1:02:00 pour 1 h 02.</p>
      ) : null}
    </div>
  )
}
