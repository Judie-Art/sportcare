import { useState } from 'react'
import { Link } from 'react-router-dom'
import SessionCard from '../components/SessionCard'
import { useSessions } from '../lib/useSessions'

type Filter = 'all' | 'sport' | 'kine' | 'planned'

export default function Sessions() {
  const { sessions, error } = useSessions()
  const [filter, setFilter] = useState<Filter>('all')
  const list = (sessions ?? []).filter((s) =>
    filter === 'all' ? true : filter === 'kine' ? s.is_kine : filter === 'sport' ? !s.is_kine : s.status === 'planned',
  )
  const tabs: [Filter, string][] = [
    ['all', 'Toutes'],
    ['sport', 'Sport'],
    ['kine', 'Kiné'],
    ['planned', 'Prévues'],
  ]
  return (
    <section>
      <div className="row">
        <h1>Séances</h1>
        <Link className="button" to="/seance/nouvelle">
          + Nouvelle séance
        </Link>
      </div>
      <div className="segmented">
        {tabs.map(([k, l]) => (
          <button key={k} className={filter === k ? 'on' : ''} onClick={() => setFilter(k)}>
            {l}
          </button>
        ))}
      </div>
      {error && <p className="error">{error}</p>}
      {sessions == null && !error && <p className="muted">Chargement…</p>}
      {sessions != null && list.length === 0 && <p className="muted">Aucune séance.</p>}
      <div className="stack">
        {list.map((s) => (
          <SessionCard key={s.id} s={s} />
        ))}
      </div>
    </section>
  )
}
