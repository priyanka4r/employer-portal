import { useState } from 'react'
import { Dashboard } from './pages/Dashboard'
import { EntitlementsAdmin } from './pages/EntitlementsAdmin'

type View = 'dashboard' | 'entitlements'

export function App() {
  const [view, setView] = useState<View>('dashboard')

  return (
    <div className="container">
      <header>
        <h1>Beyond Bank — Salary Packaging Employer Portal</h1>
      </header>

      <nav className="tabs" aria-label="Primary">
        <button
          type="button"
          className="btn btn-secondary"
          aria-current={view === 'dashboard'}
          onClick={() => setView('dashboard')}
        >
          Dashboard
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          aria-current={view === 'entitlements'}
          onClick={() => setView('entitlements')}
        >
          Entitlements
        </button>
      </nav>

      <main>{view === 'dashboard' ? <Dashboard /> : <EntitlementsAdmin />}</main>
    </div>
  )
}

export default App
