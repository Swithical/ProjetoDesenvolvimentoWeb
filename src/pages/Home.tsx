import type { TestId, TestMeta, ScoresMap } from '../types'
import TestCard from '../components/ui/TestCard'
import StatCard from '../components/ui/StatCard'
import styles from './Home.module.css'

interface HomeProps {
  onSelectTest: (id: TestId) => void
  scores:       ScoresMap
}

const TESTS: TestMeta[] = [
  {
    id:          'reaction',
    title:       'Tempo de Reação',
    description: 'Meça o tempo que leva para reagir a um estímulo visual. Clique assim que a tela mudar de cor.',
    icon:        '⚡',
    category:    'Reação',
    scoreUnit:   'ms',
  },
  {
    id:          'aim',
    title:       'Treino de Mira',
    description: 'Clique em 30 alvos o mais rápido possível. Quanto menor o tempo médio, melhor.',
    icon:        '🎯',
    category:    'Mira',
    scoreUnit:   'ms',
  },
  {
    id:          'visual',
    title:       'Memória Visual',
    description: 'Um conjunto de células é exibido brevemente. Memorize e selecione as posições corretas.',
    icon:        '👁️',
    category:    'Visual',
    scoreUnit:   'acertos',
  },
  {
    id:          'numbers',
    title:       'Span de Números',
    description: 'Memorize sequências numéricas cada vez maiores e as reproduza corretamente.',
    icon:        '🧠',
    category:    'Números',
    scoreUnit:   'dígitos',
  },
]

export default function Home({ onSelectTest, scores }: HomeProps) {
  const completedCount = Object.keys(scores).length

  return (
    <main className={styles.main}>
      {/* ── Hero ─────────────────────────────────────── */}
      <section className={styles.hero}>
        <h1 className={styles.headline}>
          Quanto você <span className={styles.accent}>processa</span>?
        </h1>
        <p className={styles.sub}>
          Quatro testes para medir velocidade, mira, memória e atenção.
          Cada resultado é salvo — acompanhe sua evolução.
        </p>
      </section>

      {/* ── Stats rápidos ────────────────────────────── */}
      <section className={styles.statsRow}>
        <StatCard label="Testes disponíveis" value={TESTS.length} highlight />
        <StatCard label="Testes realizados"  value={completedCount} />
        <StatCard
          label="Melhor reação"
          value={scores.reaction ?? '—'}
          unit={scores.reaction !== undefined ? 'ms' : ''}
        />
        <StatCard
          label="Melhor mira"
          value={scores.aim ?? '—'}
          unit={scores.aim !== undefined ? 'ms' : ''}
        />
      </section>

      {/* ── Grid de testes ───────────────────────────── */}
      <section className={styles.grid}>
        {TESTS.map((test) => (
          <TestCard
            key={test.id}
            title={test.title}
            description={test.description}
            icon={test.icon}
            category={test.category}
            bestScore={scores[test.id] ?? null}
            scoreUnit={test.scoreUnit}
            onClick={() => onSelectTest(test.id)}
          />
        ))}
      </section>
    </main>
  )
}