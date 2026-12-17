import Measurements from '../components/Measurements'
import { DEMO_MODE, exportAll, supabase } from '../lib/store'

export default function Account() {
  const download = async () => {
    const json = await exportAll()
    const blob = new Blob([json], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `sportcare-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }
  return (
    <section>
      <h1>Compte</h1>
      {DEMO_MODE && (
        <div className="card warn">
          Mode démonstration : les données restent dans ce navigateur uniquement. Configure Supabase pour les synchroniser entre
          iPhone et iPad.
        </div>
      )}
      <Measurements />
      <div className="card form">
        <h2>Sauvegarde</h2>
        <p className="muted">Télécharge toutes tes séances, tes exercices personnels et tes mensurations dans un fichier JSON.</p>
        <button onClick={download}>Télécharger une sauvegarde</button>
      </div>
      {!DEMO_MODE && (
        <div className="card form">
          <h2>Session</h2>
          <button className="ghost" onClick={() => supabase!.auth.signOut()}>
            Se déconnecter
          </button>
        </div>
      )}
    </section>
  )
}
