import { useEffect, useMemo, useState } from 'react'
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { BODY_MEASURES, BODY_MEASURE_BY_KEY, SYMMETRY_PAIRS } from '../data/bodyMeasures'
import { fmtDate, fmtNum, todayISO } from '../lib/format'
import { deleteMeasurement, listMeasurements, saveMeasurement } from '../lib/store'
import type { Measurement } from '../lib/types'
import { NumField } from './Fields'

const GROUPS = ['Composition', 'Tronc', 'Bras', 'Jambes'] as const
const AXIS = { stroke: '#8b93a7', fontSize: 12 }

type Draft = Omit<Measurement, 'id'> & { id?: string }

/** Dernière valeur connue de chaque mesure, toutes dates confondues */
function latestValues(list: Measurement[]): Record<string, { v: number; date: string; prev?: number }> {
  const out: Record<string, { v: number; date: string; prev?: number }> = {}
  for (const m of [...list].sort((a, b) => b.date.localeCompare(a.date))) {
    for (const [k, v] of Object.entries(m.data)) {
      if (v == null) continue
      if (!out[k]) out[k] = { v, date: m.date }
      else if (out[k].prev == null) out[k].prev = v
    }
  }
  return out
}

function Form({ draft, last, onCancel, onSaved }: {
  draft: Draft
  last: Record<string, { v: number }>
  onCancel: () => void
  onSaved: () => void
}) {
  const [d, setD] = useState<Draft>(draft)
  const [err, setErr] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const setVal = (k: string, v: number | null) => {
    const data = { ...d.data }
    if (v == null) delete data[k]
    else data[k] = v
    setD({ ...d, data })
  }

  const submit = async () => {
    if (Object.keys(d.data).length === 0) {
      setErr('Renseigne au moins une mesure.')
      return
    }
    setBusy(true)
    try {
      await saveMeasurement(d)
      onSaved()
    } catch (e) {
      setErr((e as Error).message)
      setBusy(false)
    }
  }

  return (
    <div className="card form">
      <h2>{d.id ? 'Modifier la mesure' : 'Nouvelle mesure'}</h2>
      <label>
        Date
        <input type="date" value={d.date} onChange={(e) => setD({ ...d, date: e.target.value })} />
      </label>
      <p className="hint">Remplis seulement ce que tu as mesuré. En gris : ta dernière valeur.</p>
      {GROUPS.map((g) => (
        <div key={g}>
          <p className="label">{g}</p>
          <div className="measure-grid">
            {BODY_MEASURES.filter((m) => m.group === g).map((m) => (
              <label key={m.key} title={m.hint}>
                <span>
                  {m.label} ({m.unit})
                </span>
                <NumField
                  label={m.label}
                  value={d.data[m.key]}
                  placeholder={last[m.key] ? fmtNum(last[m.key].v) : ''}
                  onChange={(v) => setVal(m.key, v)}
                />
                {m.hint && <small className="hint">{m.hint}</small>}
              </label>
            ))}
          </div>
        </div>
      ))}
      <label>
        Notes
        <input placeholder="Conditions de mesure, appareil utilisé…" value={d.notes} onChange={(e) => setD({ ...d, notes: e.target.value })} />
      </label>
      {err && <p className="error">{err}</p>}
      <div className="row actions">
        <button onClick={submit} disabled={busy}>
          Enregistrer
        </button>
        <button className="ghost" onClick={onCancel}>
          Annuler
        </button>
      </div>
    </div>
  )
}

export default function Measurements() {
  const [list, setList] = useState<Measurement[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [editing, setEditing] = useState<Draft | null>(null)
  const [chartKey, setChartKey] = useState('weight_kg')

  const reload = () =>
    listMeasurements()
      .then(setList)
      .catch((e: Error) => setError(e.message))
  useEffect(() => {
    reload()
  }, [])

  const last = useMemo(() => latestValues(list ?? []), [list])
  const def = BODY_MEASURE_BY_KEY.get(chartKey)!
  const keys = useMemo(
    () => (def.pair ? (chartKey.includes('left') ? [chartKey, def.pair] : [def.pair, chartKey]) : [chartKey]),
    [def, chartKey],
  )
  const series = useMemo(
    () =>
      [...(list ?? [])]
        .filter((m) => keys.some((k) => m.data[k] != null))
        .sort((a, b) => a.date.localeCompare(b.date))
        .map((m) => ({ date: m.date, ...Object.fromEntries(keys.map((k) => [k, m.data[k] ?? null])) })),
    [list, keys],
  )

  const bmi = last.weight_kg && last.height_cm ? last.weight_kg.v / (last.height_cm.v / 100) ** 2 : null
  const whr = last.waist_cm && last.hips_cm ? last.waist_cm.v / last.hips_cm.v : null

  if (error) return <p className="error">{error}</p>
  if (!list) return <p className="muted">Chargement…</p>

  return (
    <>
      <div className="row">
        <h2>Mensurations</h2>
        {!editing && <button onClick={() => setEditing({ date: todayISO(), data: {}, notes: '' })}>+ Nouvelle mesure</button>}
      </div>

      {editing && (
        <Form
          draft={editing}
          last={last}
          onCancel={() => setEditing(null)}
          onSaved={() => {
            setEditing(null)
            reload()
          }}
        />
      )}

      {list.length === 0 && !editing && (
        <p className="muted">Aucune mesure pour l'instant. Une mesure par mois suffit pour suivre l'évolution.</p>
      )}

      {list.length > 0 && (
        <>
          <div className="card">
            <h2>Dernières valeurs</h2>
            <div className="latest">
              {BODY_MEASURES.filter((m) => last[m.key]).map((m) => {
                const l = last[m.key]
                const diff = l.prev != null ? l.v - l.prev : null
                return (
                  <button key={m.key} className={`latest-item ${chartKey === m.key ? 'on' : ''}`} onClick={() => setChartKey(m.key)}>
                    <span className="muted small">{m.label}</span>
                    <b>
                      {fmtNum(l.v)} {m.unit}
                    </b>
                    <span className="small muted">
                      {diff != null && diff !== 0 ? `${diff > 0 ? '+' : ''}${fmtNum(diff)} · ` : ''}
                      {fmtDate(l.date, { day: 'numeric', month: 'short' })}
                    </span>
                  </button>
                )
              })}
              {bmi != null && (
                <div className="latest-item">
                  <span className="muted small">IMC (indice de masse corporelle)</span>
                  <b>{fmtNum(bmi)}</b>
                  <span className="small muted">calculé</span>
                </div>
              )}
              {whr != null && (
                <div className="latest-item">
                  <span className="muted small">Rapport taille/hanches</span>
                  <b>{fmtNum(whr, 2)}</b>
                  <span className="small muted">calculé</span>
                </div>
              )}
            </div>
            {SYMMETRY_PAIRS.some((p) => last[p.left] && last[p.right]) && (
              <>
                <p className="label">Écart gauche/droite</p>
                <div className="latest">
                  {SYMMETRY_PAIRS.filter((p) => last[p.left] && last[p.right]).map((p) => {
                    const l = last[p.left].v
                    const r = last[p.right].v
                    const pct = ((l - r) / Math.max(l, r)) * 100
                    return (
                      <div key={p.label} className="latest-item">
                        <span className="muted small">{p.label}</span>
                        <b>
                          {l - r > 0 ? '+' : ''}
                          {fmtNum(l - r)} cm
                        </b>
                        <span className="small muted">
                          {fmtNum(Math.abs(pct))} % en faveur {l > r ? 'de la gauche' : l < r ? 'de la droite' : 'd\'aucun côté'}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </>
            )}
          </div>

          <div className="card">
            <div className="row">
              <h2>Évolution</h2>
              <select value={chartKey} onChange={(e) => setChartKey(e.target.value)}>
                {BODY_MEASURES.map((m) => (
                  <option key={m.key} value={m.key}>
                    {m.pair ? m.label.replace(/ (gauche|droite?)$/, ' (gauche et droite)') : m.label}
                  </option>
                ))}
              </select>
            </div>
            {series.length === 0 ? (
              <p className="muted">Pas encore de valeur pour cette mesure.</p>
            ) : (
              <div className="chart">
                <ResponsiveContainer width="100%" height={240}>
                  <LineChart data={series} margin={{ top: 10, right: 16, bottom: 0, left: 0 }}>
                    <CartesianGrid stroke="#2c3240" vertical={false} />
                    <XAxis dataKey="date" tickFormatter={(d) => fmtDate(d, { day: 'numeric', month: 'short' })} {...AXIS} />
                    <YAxis {...AXIS} width={44} domain={['auto', 'auto']} tickFormatter={(v) => fmtNum(v)} />
                    <Tooltip
                      contentStyle={{ background: '#1d2230', border: '1px solid #39404f', borderRadius: 8 }}
                      labelFormatter={(d) => fmtDate(String(d), { day: 'numeric', month: 'long', year: 'numeric' })}
                      formatter={(v, name) => [`${fmtNum(Number(v))} ${def.unit}`, BODY_MEASURE_BY_KEY.get(String(name))?.label ?? name]}
                    />
                    {keys.length > 1 && <Legend formatter={(k) => (String(k).includes('left') ? 'Gauche' : 'Droite')} />}
                    {keys.map((k, i) => (
                      <Line
                        key={k}
                        type="monotone"
                        dataKey={k}
                        connectNulls
                        stroke={i === 0 ? '#ff8a2a' : '#4da3ff'}
                        strokeWidth={2.5}
                        dot={{ r: 4, fill: i === 0 ? '#ff8a2a' : '#4da3ff' }}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          <div className="card">
            <h2>Historique</h2>
            <ul className="history">
              {list.map((m) => (
                <li key={m.id}>
                  <div>
                    <b>{fmtDate(m.date, { day: 'numeric', month: 'long', year: 'numeric' })}</b>
                    <span className="muted small">
                      {Object.entries(m.data)
                        .map(([k, v]) => `${BODY_MEASURE_BY_KEY.get(k)?.label ?? k} ${fmtNum(v)}`)
                        .join(' · ')}
                    </span>
                    {m.notes && <span className="muted small">{m.notes}</span>}
                  </div>
                  <span className="tools">
                    <button className="ghost small" onClick={() => setEditing(m)}>
                      Modifier
                    </button>
                    <button
                      className="ghost small danger"
                      onClick={async () => {
                        if (!confirm('Supprimer définitivement cette mesure ?')) return
                        await deleteMeasurement(m.id)
                        reload()
                      }}
                    >
                      Supprimer
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </>
  )
}
