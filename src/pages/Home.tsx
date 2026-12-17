import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import BodyMap from '../components/BodyMap'
import SessionCard from '../components/SessionCard'
import { muscleSets } from '../lib/analysis'
import { addDays, toISO, weekStart } from '../lib/format'
import { useLibrary } from '../lib/library'
import { useSessions } from '../lib/useSessions'

export default function Home() {
  const { sessions, error } = useSessions()
  const { byId } = useLibrary()
  const [offset, setOffset] = useState(0)
  const [withPlanned, setWithPlanned] = useState(false)

  const start = addDays(weekStart(new Date()), offset * 7)
  const end = addDays(start, 6)
  const from = toISO(start)
  const to = toISO(end)

  const week = useMemo(
    () => (sessions ?? []).filter((s) => s.date >= from && s.date <= to).sort((a, b) => a.date.localeCompare(b.date)),
    [sessions, from, to],
  )
  const values = useMemo(
    () => muscleSets(week.filter((s) => withPlanned || s.status === 'done'), byId),
    [week, withPlanned, byId],
  )
  const fmt = (d: Date) => d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
  const kine = week.filter((s) => s.is_kine && s.status === 'done').length
  const sport = week.filter((s) => !s.is_kine && s.status === 'done').length

  return (
    <section>
      <div className="weeknav">
        <button className="ghost" onClick={() => setOffset(offset - 1)} aria-label="Semaine précédente">
          ‹
        </button>
        <div>
          <h1>{offset === 0 ? 'Cette semaine' : `Semaine du ${fmt(start)}`}</h1>
          <p className="muted small">
            {fmt(start)} au {fmt(end)} · {sport} séance(s) sport, {kine} kiné
          </p>
        </div>
        <button className="ghost" onClick={() => setOffset(offset + 1)} aria-label="Semaine suivante">
          ›
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      <div className="grid2">
        <div className="card">
          <div className="row">
            <h2>Muscles travaillés</h2>
            <label className="check small">
              <input type="checkbox" checked={withPlanned} onChange={(e) => setWithPlanned(e.target.checked)} />
              Inclure les séances prévues
            </label>
          </div>
          <BodyMap values={values} max={16} />
        </div>
        <div>
          <div className="row">
            <h2>Séances de la semaine</h2>
            <Link className="button" to={`/seance/nouvelle?date=${offset === 0 ? toISO(new Date()) : from}`}>
              + Nouvelle séance
            </Link>
          </div>
          {sessions == null && !error && <p className="muted">Chargement…</p>}
          {sessions != null && week.length === 0 && <p className="muted">Aucune séance cette semaine.</p>}
          <div className="stack">
            {week.map((s) => (
              <SessionCard key={s.id} s={s} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
