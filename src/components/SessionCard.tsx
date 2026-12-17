import { Link } from 'react-router-dom'
import { fmtDate } from '../lib/format'
import type { Session } from '../lib/types'

export default function SessionCard({ s }: { s: Session }) {
  const nSets = s.exercises.reduce((a, e) => a + e.sets.length, 0)
  return (
    <Link to={`/seance/${s.id}`} className={`card session ${s.status}`}>
      <div className="row">
        <span className="date">{fmtDate(s.date)}</span>
        <span className="badges">
          {s.is_kine && <span className="badge kine">Kiné</span>}
          <span className={`badge ${s.status}`}>{s.status === 'planned' ? 'Prévue' : 'Réalisée'}</span>
        </span>
      </div>
      <div className="title">{s.title || 'Séance sans titre'}</div>
      <div className="muted small">
        {s.exercises.length} exercice(s), {nSets} série(s)
        {s.exercises.length > 0 && ' : ' + s.exercises.slice(0, 3).map((e) => e.name).join(', ')}
        {s.exercises.length > 3 && '…'}
      </div>
    </Link>
  )
}
