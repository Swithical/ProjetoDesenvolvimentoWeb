import { useMemo } from 'react'
import { useHistory } from '../hooks/useHistory'
import Sparkline from '../components/ui/Sparkline'
import Button from '../components/ui/Button'
import type { TestId, TestResultResponse } from '../types'
import styles from './Stats.module.css'
 
interface StatsProps {
  userId: number | null
  onBack: () => void
}
 
interface TestMetaLite {
  id:    TestId
  title: string
  icon:  string
  unit:  string
  lowerIsBetter: boolean
}
 
const TEST_META: TestMetaLite[] = [
  { id: 'reaction', title: 'Tempo de Reação', icon: '⚡',  unit: 'ms',      lowerIsBetter: true  },
  { id: 'aim',      title: 'Treino de Mira',  icon: '🎯', unit: 'ms',      lowerIsBetter: true  },
  { id: 'visual',   title: 'Memória Visual',  icon: '👁️', unit: 'acertos', lowerIsBetter: false },
  { id: 'numbers',  title: 'Span de Números', icon: '🧠', unit: 'dígitos', lowerIsBetter: false },
]
 
interface ComputedStat {
  count:   number
  best:    number | null
  average: number | null
  values:  number[]   // cronológico, para o sparkline
}
 
function computeStats(
  history: TestResultResponse[],
  testId: TestId,
  lowerIsBetter: boolean,
): ComputedStat {
  // Filtra as tentativas desse teste. O backend retorna mais recente
  // primeiro, então invertemos para ordem cronológica no sparkline.
  const code = testId.toUpperCase()
  const entries = history
    .filter((h) => h.testTypeCode === code)
    .slice()
    .reverse()
 
  if (entries.length === 0) {
    return { count: 0, best: null, average: null, values: [] }
  }
 
  const values = entries.map((e) => e.value)
  const best = lowerIsBetter ? Math.min(...values) : Math.max(...values)
  const average = Math.round(values.reduce((a, b) => a + b, 0) / values.length)
 
  return { count: values.length, best, average, values }
}
 
export default function Stats({ userId, onBack }: StatsProps) {
  const { history, loading, error, refetch } = useHistory(userId)
 
  // Recalcula as estatísticas por teste sempre que o histórico muda
  const statsByTest = useMemo(() => {
    const map = new Map<TestId, ComputedStat>()
    TEST_META.forEach((meta) => {
      map.set(meta.id, computeStats(history, meta.id, meta.lowerIsBetter))
    })
    return map
  }, [history])
 
  const totalAttempts = history.length
 
  return (
    <main className={styles.main}>
      {/* Cabeçalho */}
      <section className={styles.header}>
        <div>
          <p className={styles.eyebrow}>benchlab / estatísticas</p>
          <h1 className={styles.title}>Seu desempenho</h1>
        </div>
        <Button variant="ghost" size="sm" onClick={onBack}>← Voltar</Button>
      </section>
 
      {/* Estados de carregamento / erro */}
      {loading && <p className={styles.message}>carregando histórico...</p>}
 
      {error && (
        <div className={styles.errorBox}>
          <span className={styles.errorText}>Não foi possível carregar o histórico</span>
          <span className={styles.errorDetail}>{error}</span>
          <button className={styles.retry} onClick={refetch}>tentar novamente</button>
        </div>
      )}
 
      {!loading && !error && totalAttempts === 0 && (
        <div className={styles.empty}>
          <span className={styles.emptyIcon}>📊</span>
          <p className={styles.emptyTitle}>Nenhuma tentativa ainda</p>
          <p className={styles.emptyDesc}>
            Complete alguns testes para ver suas estatísticas aqui.
          </p>
          <Button size="sm" onClick={onBack}>Ir para os testes</Button>
        </div>
      )}
 
      {/* Resumo geral */}
      {!loading && !error && totalAttempts > 0 && (
        <>
          <div className={styles.summary}>
            <span className={styles.summaryLabel}>Total de tentativas</span>
            <span className={styles.summaryValue}>{totalAttempts}</span>
          </div>
 
          {/* Card por teste */}
          <section className={styles.grid}>
            {TEST_META.map((meta) => {
              const stat = statsByTest.get(meta.id)!
              const hasData = stat.count > 0
 
              return (
                <div key={meta.id} className={styles.card}>
                  <div className={styles.cardHeader}>
                    <span className={styles.cardIcon}>{meta.icon}</span>
                    <span className={styles.cardTitle}>{meta.title}</span>
                  </div>
 
                  {hasData ? (
                    <>
                      <div className={styles.metrics}>
                        <div className={styles.metric}>
                          <span className={styles.metricLabel}>Recorde</span>
                          <span className={styles.metricValueAccent}>
                            {stat.best} <span className={styles.metricUnit}>{meta.unit}</span>
                          </span>
                        </div>
                        <div className={styles.metric}>
                          <span className={styles.metricLabel}>Média</span>
                          <span className={styles.metricValue}>
                            {stat.average} <span className={styles.metricUnit}>{meta.unit}</span>
                          </span>
                        </div>
                        <div className={styles.metric}>
                          <span className={styles.metricLabel}>Tentativas</span>
                          <span className={styles.metricValue}>{stat.count}</span>
                        </div>
                      </div>
 
                      <div className={styles.sparklineRow}>
                        <span className={styles.sparklineLabel}>evolução</span>
                        <Sparkline
                          values={stat.values}
                          lowerIsBetter={meta.lowerIsBetter}
                        />
                      </div>
                    </>
                  ) : (
                    <p className={styles.noData}>Nenhuma tentativa neste teste</p>
                  )}
                </div>
              )
            })}
          </section>
        </>
      )}
    </main>
  )
}
 
