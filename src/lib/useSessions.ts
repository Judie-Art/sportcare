import { useCallback, useEffect, useState } from 'react'
import { listSessions } from './store'
import type { Session } from './types'

export function useSessions() {
  const [sessions, setSessions] = useState<Session[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const reload = useCallback(() => {
    listSessions()
      .then((s) => {
        setSessions(s)
        setError(null)
      })
      .catch((e: Error) => setError(e.message))
  }, [])
  useEffect(reload, [reload])
  return { sessions, error, reload }
}
