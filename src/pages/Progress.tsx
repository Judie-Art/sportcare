import { useMemo, useState } from 'react'
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { MUSCLES, type MuscleId } from '../data/muscles'
import { METRICS, METRICS_BY_MEASURE, isFilled, muscleSets, type MetricId } from '../lib/analysis'
import { addDays, fmtDate, fmtNum, formatClock, fromISO, toISO, weekStart } from '../lib/format'
import { useLibrary } from '../lib/library'
import { useSessions } from '../lib/useSessions'

const AXIS = { stroke: '#8b93a7', fontSize: 12 }

export default function Progress() {
  const { sessions, error } = useSessions()
  const { byId } = useLibrary()
  const done = useMemo(() => (sessions ?? []).filter((s) => s.status === 'done'), [sessions])

  const [withKine, setWithKine] = useState(true)
  const pool = useMemo(() => done.filter((s) => withKine || !s.is_kine), [done, withKine])

  // Exercices ayant au moins une série saisie
  const practiced = useMemo(() => {
    const m = new Map<string, { name: string; measure: keyof typeof METRICS_BY_MEASURE; count: number }>()
    for (const s of pool)
      for (const e of s.exercises)
        if (e.sets.some(isFilled)) {
          const cur = m.get(e.exerciseId)
          m.set(e.exerciseId, { name: byId.get(e.exerciseId)?.name ?? e.name, measure: e.measure, count: (cur?.count ?? 0) + 1 })
        }
    return [...m.entries()].sort((a, b) => a[1].name.localeCompare(b[1].name, 'fr'))
  }, [pool, byId])

  const [exId, setExId] = useState('')
  const current =
    practiced.find(([id]) => id === exId) ??
    practiced.reduce<(typeof practiced)[number] | undefined>((a, b) => (!a || b[1].count > a[1].count ? b : a), undefined)
  const metricIds = current ? METRICS_BY_MEASURE[current[1].measure] : []
  const [metricId, setMetricId] = useState<MetricId | ''>('')
  const metric = METRICS[metricIds.includes(metricId as MetricId) ? (metricId as MetricId) : metricIds[0] ?? 'max_load']

  const series = useMemo(() => {
    if (!current) return []
    return pool
      .filter((s) => s.exercises.some((e) => e.exerciseId === current[0]))
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((s) => {
        const vals = s.exercises
          .filter((e) => e.exerciseId === current[0])
          .map((e) => metric.compute(e))
          .filter((v): v is number => v != null)
        const v = vals.length ? (metric.lowerIsBetter ? Math.min(...vals) : Math.max(...vals)) : null
        return { date: s.date, value: v == null ? null : Math.round(v * 10) / 10, kine: s.is_kine }
      })
      .filter((p) => p.value != null)
  }, [pool, current, metric])

  const best = series.length
    ? series.reduce((a, b) => ((metric.lowerIsBetter ? b.value! < a.value! : b.value! > a.value!) ? b : a))
    : null
  const first = series[0]
  const last = series[series.length - 1]
  const fmtV = (v: number | null | undefined) => (v == null ? '' : metric.clock ? formatClock(Math.round(v)) : `${fmtNum(v)} ${metric.unit}`)
  const delta =
    first && last && first !== last && first.value
      ? Math.round(((last.value! - first.value) / first.value) * 1000) / 10
      : null

  // Séries par semaine sur 12 semaines
  const [muscle, setMuscle] = useState<MuscleId | ''>('')
  const weekly = useMemo(() => {
    const start0 = addDays(weekStart(new Date()), -11 * 7)
    const out = []
    for (let i = 0; i < 12; i++) {
      const a = toISO(addDays(start0, i * 7))
      const b = toISO(addDays(start0, i * 7 + 6))
      const wk = done.filter((s) => s.date >= a && s.date <= b)
      const count = (list: typeof wk) => {
        if (muscle) return muscleSets(list, byId)[muscle] ?? 0
        return list.reduce((n, s) => n + s.exercises.reduce((m, e) => m + e.sets.filter(isFilled).length, 0), 0)
      }
      out.push({
        week: fromISO(a).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }),
        Sport: count(wk.filter((s) => !s.is_kine)),
        Kiné: count(wk.filter((s) => s.is_kine)),
      })
    }
    return out
  }, [done, muscle, byId])

  if (error) return <p className="error">{error}</p>
  if (!sessions) return <p className="muted">Chargement…</p>

  return (
    <section>
      <h1>Progression</h1>

      <div className="card">
        <h2>Évolution par exercice</h2>
        {practiced.length === 0 ? (
          <p className="muted">Enregistre une séance réalisée avec des séries remplies pour voir ta progression.</p>
        ) : (
          <>
            <div className="filters">
              <select value={current?.[0]} onChange={(e) => setExId(e.target.value)}>
                {practiced.map(([id, v]) => (
                  <option key={id} value={id}>
                    {v.name} ({v.count})
                  </option>
                ))}
              </select>
              <select value={metric.id} onChange={(e) => setMetricId(e.target.value as MetricId)}>
                {metricIds.map((m) => (
                  <option key={m} value={m}>
                    {METRICS[m].label}
                  </option>
                ))}
              </select>
              <label className="check small">
                <input type="checkbox" checked={withKine} onChange={(e) => setWithKine(e.target.checked)} />
                Inclure les séances kiné
              </label>
            </div>
            <div className="stats">
              <div>
                <span className="muted small">Dernière valeur</span>
                <b>{fmtV(last?.value)}</b>
              </div>
              <div>
                <span className="muted small">Record</span>
                <b>{fmtV(best?.value)}</b>
                {best && <span className="muted small">{fmtDate(best.date)}</span>}
              </div>
              <div>
                <span className="muted small">Depuis le début</span>
                <b className={!delta ? '' : (delta > 0) !== !!metric.lowerIsBetter ? 'up' : 'down'}>
                  {delta == null ? '' : `${delta > 0 ? '+' : ''}${fmtNum(delta)} %`}
                </b>
              </div>
            </div>
            <div className="chart">
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={series} margin={{ top: 10, right: 16, bottom: 0, left: 0 }}>
                  <CartesianGrid stroke="#2c3240" vertical={false} />
                  <XAxis dataKey="date" tickFormatter={(d) => fmtDate(d, { day: 'numeric', month: 'short' })} {...AXIS} />
                  <YAxis
                    {...AXIS}
                    width={52}
                    reversed={!!metric.lowerIsBetter}
                    domain={['auto', 'auto']}
                    tickFormatter={(v) => (metric.clock ? formatClock(Math.round(v)) : fmtNum(v))}
                  />
                  <Tooltip
                    contentStyle={{ background: '#1d2230', border: '1px solid #39404f', borderRadius: 8 }}
                    labelFormatter={(d) => fmtDate(String(d), { weekday: 'long', day: 'numeric', month: 'long' })}
                    formatter={(v) => [fmtV(Number(v)), metric.label]}
                  />
                  <Line type="monotone" dataKey="value" stroke="#ff8a2a" strokeWidth={2.5} dot={{ r: 4, fill: '#ff8a2a' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            {metric.lowerIsBetter && <p className="hint">Axe inversé : plus la courbe monte, plus tu es rapide.</p>}
            {metric.id === 'e1rm' && (
              <p className="hint">1RM estimé : charge × (1 + répétitions / 30). Fiable surtout entre 1 et 10 répétitions.</p>
            )}
          </>
        )}
      </div>

      <div className="card">
        <div className="row">
          <h2>Séries réalisées par semaine</h2>
          <select value={muscle} onChange={(e) => setMuscle(e.target.value as MuscleId | '')}>
            <option value="">Tous muscles confondus</option>
            {MUSCLES.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
        </div>
        <div className="chart">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={weekly} margin={{ top: 10, right: 16, bottom: 0, left: 0 }}>
              <CartesianGrid stroke="#2c3240" vertical={false} />
              <XAxis dataKey="week" {...AXIS} />
              <YAxis {...AXIS} width={40} allowDecimals={false} />
              <Tooltip
                cursor={{ fill: '#ffffff10' }}
                contentStyle={{ background: '#1d2230', border: '1px solid #39404f', borderRadius: 8 }}
              />
              <Legend />
              <Bar dataKey="Sport" stackId="a" fill="#ff8a2a" />
              <Bar dataKey="Kiné" stackId="a" fill="#4da3ff" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        {muscle && <p className="hint">Muscle principal : 1 par série, muscle secondaire : 0,5.</p>}
      </div>
    </section>
  )
}
