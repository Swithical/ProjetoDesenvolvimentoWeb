import { useState } from 'react'
import Header from './components/layout/Header'
import type { NavPage } from './components/layout/Header'
import Footer from './components/layout/Footer'
import Home from './pages/Home'
import Stats from './pages/Stats'
import ReactionTest from './components/tests/ReactionTest'
import AimTest from './components/tests/AimTest'
import VisualTest from './components/tests/VisualTest'
import NumbersTest from './components/tests/NumbersTest'
import { useUser } from './hooks/useUser'
import { useScores } from './hooks/useScores'
import { submitResult } from './api/apiClient'
import type { TestId } from './types'
import './styles/global.css'

type Page = TestId | 'home' | 'stats'

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('home')

  // ── Identidade do usuário (localStorage + backend) ──────────
  const { user, loading: userLoading, error: userError } = useUser()

  // ── Recordes sincronizados com o backend ────────────────────
  const { scores, setScores, fetchScores } = useScores(user?.id ?? null)

  // ── Submete resultado ao backend e atualiza scores locais ───
  async function handleTestComplete(testId: TestId, result: number) {
    if (user) {
      try {
        const response = await submitResult(user.id, testId, result)

        // Se foi recorde confirmado pelo backend, atualiza o ScoresMap local
        if (response.isNewRecord) {
          await fetchScores()
        }
      } catch {
        // Backend offline — atualiza só o estado local para não travar o fluxo
        setScores((prev) => {
          const current = prev[testId]
          if (current === undefined) return { ...prev, [testId]: result }
          const lowerIsBetter = testId === 'reaction' || testId === 'aim'
          const isBetter = lowerIsBetter ? result < current : result > current
          return isBetter ? { ...prev, [testId]: result } : prev
        })
      }
    }

    setCurrentPage('home')
  }

  function handleNavigate(page: NavPage) {
    setCurrentPage(page)
  }

  // ── Loading / erro de conexão ────────────────────────────────
  if (userLoading) {
    return (
      <div style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center',
        justifyContent: 'center', background: 'var(--bg-base)',
        fontFamily: 'var(--font-mono)', color: 'var(--text-muted)',
        fontSize: '.85rem',
      }}>
        conectando...
      </div>
    )
  }

  if (userError) {
    return (
      <div style={{
        minHeight: '100vh', display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', gap: 12,
        background: 'var(--bg-base)', fontFamily: 'var(--font-mono)',
        color: 'var(--text-secondary)', fontSize: '.85rem',
      }}>
        <span style={{ color: '#ff6b6b' }}>backend offline</span>
        <span style={{ color: 'var(--text-muted)', fontSize: '.75rem' }}>{userError}</span>
        <button
          onClick={() => window.location.reload()}
          style={{ color: 'var(--accent)', fontSize: '.75rem', cursor: 'pointer',
                   background: 'none', border: 'none', fontFamily: 'var(--font-mono)',
                   textDecoration: 'underline', marginTop: 8 }}
        >
          tentar novamente
        </button>
      </div>
    )
  }

  // ── Renderização das páginas ─────────────────────────────────
  function renderPage() {
    const back = () => setCurrentPage('home')

    switch (currentPage) {
      case 'home':
        return <Home onSelectTest={(id) => setCurrentPage(id)} scores={scores} />

      case 'reaction':
        return <ReactionTest onComplete={(r) => handleTestComplete('reaction', r)} onBack={back} />

      case 'aim':
        return <AimTest onComplete={(r) => handleTestComplete('aim', r)} onBack={back} />

      case 'visual':
        return <VisualTest onComplete={(r) => handleTestComplete('visual', r)} onBack={back} />

      case 'numbers':
        return <NumbersTest onComplete={(r) => handleTestComplete('numbers', r)} onBack={back} />

      case 'stats':
        return <Stats userId={user?.id ?? null} onBack={back} />

      default:
        return <Home onSelectTest={(id) => setCurrentPage(id)} scores={scores} />
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header activePage={currentPage} onNavigate={handleNavigate} />
      {renderPage()}
      <Footer />
    </div>
  )
}