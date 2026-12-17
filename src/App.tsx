import { useEffect, useState } from 'react'
import { BrowserRouter, NavLink, Route, Routes } from 'react-router-dom'
import { LibraryProvider } from './lib/library'
import { DEMO_MODE, supabase } from './lib/store'
import Account from './pages/Account'
import Home from './pages/Home'
import Library from './pages/Library'
import Login from './pages/Login'
import Progress from './pages/Progress'
import SessionEdit from './pages/SessionEdit'
import Sessions from './pages/Sessions'

function Shell() {
  return (
    <LibraryProvider>
      <div className="app">
        <main className="content">
          {DEMO_MODE && <p className="demo">Mode démonstration : données stockées sur cet appareil uniquement.</p>}
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/seances" element={<Sessions />} />
            <Route path="/seance/:id" element={<SessionEdit />} />
            <Route path="/progression" element={<Progress />} />
            <Route path="/bibliotheque" element={<Library />} />
            <Route path="/compte" element={<Account />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </main>
        <nav className="tabbar">
          <NavLink to="/" end>
            Semaine
          </NavLink>
          <NavLink to="/seances">Séances</NavLink>
          <NavLink to="/progression">Progression</NavLink>
          <NavLink to="/bibliotheque">Exercices</NavLink>
          <NavLink to="/compte">Compte</NavLink>
        </nav>
      </div>
    </LibraryProvider>
  )
}

export default function App() {
  const [authed, setAuthed] = useState<boolean | null>(DEMO_MODE ? true : null)

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => setAuthed(!!data.session))
    const { data } = supabase.auth.onAuthStateChange((_e, session) => setAuthed(!!session))
    return () => data.subscription.unsubscribe()
  }, [])

  if (authed === null) return <p className="muted center">Chargement…</p>
  return <BrowserRouter>{authed ? <Shell /> : <Login />}</BrowserRouter>
}
