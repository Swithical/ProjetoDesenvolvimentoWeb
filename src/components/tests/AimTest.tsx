import { useState, useRef, useCallback } from 'react'
import Button from '../ui/Button'
import StatCard from '../ui/StatCard'
import type { TestProps } from '../../types'
import styles from './AimTest.module.css'

// ── Configuração do teste ────────────────────────────────
const TOTAL_TARGETS  = 30    // cliques para encerrar uma rodada
const TARGET_RADIUS  = 28    // px (raio do alvo)
const ARENA_PADDING  = 40    // px (margem para os alvos não saírem da borda)

type Phase = 'idle' | 'playing' | 'result'

interface TargetPos {
  x: number
  y: number
}

interface ClickRecord {
  ms:   number    // tempo entre alvo apareceu e clique
  hit:  boolean   // sempre true aqui, mas útil se adicionar misses
}

/** Gera posição aleatória dentro da arena, evitando borda */
function randomPos(arenaW: number, arenaH: number): TargetPos {
  const pad = ARENA_PADDING + TARGET_RADIUS
  return {
    x: pad + Math.random() * (arenaW - pad * 2),
    y: pad + Math.random() * (arenaH - pad * 2),
  }
}

export default function AimTest({ onComplete, onBack }: TestProps) {
  const [phase, setPhase]           = useState<Phase>('idle')
  const [target, setTarget]         = useState<TargetPos | null>(null)
  const [clicked, setClicked]       = useState<number>(0)       // alvos acertados
  const [records, setRecords]       = useState<ClickRecord[]>([])
  const [bestAvg, setBestAvg]       = useState<number | null>(null)

  const arenaRef      = useRef<HTMLDivElement>(null)
  const targetTimeRef = useRef<number>(0)

  // Quando um alvo é acertado, gera o próximo
  const spawnTarget = useCallback(() => {
    const arena = arenaRef.current
    if (!arena) return
    const { width, height } = arena.getBoundingClientRect()
    setTarget(randomPos(width, height))
    targetTimeRef.current = Date.now()
  }, [])

  // Clique no alvo
  function handleTargetClick() {
    if (phase !== 'playing') return

    const elapsed  = Date.now() - targetTimeRef.current
    const newClick: ClickRecord = { ms: elapsed, hit: true }

    setRecords((prev) => {
      const updated = [...prev, newClick]

      if (updated.length >= TOTAL_TARGETS) {
        // Rodada encerrada
        const avg = Math.round(updated.reduce((a, b) => a + b.ms, 0) / updated.length)
        setBestAvg((p) => (p === null || avg < p ? avg : p))
        setPhase('result')
        setTarget(null)
      } else {
        spawnTarget()
      }

      return updated
    })

    setClicked((c) => c + 1)
  }

  // Clique fora do alvo — apenas para UX, não penaliza
  function handleArenaClick() {
    
  }

  function handleStart() {
    setClicked(0)
    setRecords([])
    setPhase('playing')
    setTimeout(spawnTarget, 80)
  }

  function handleReset() {
    setPhase('idle')
    setTarget(null)
    setClicked(0)
    setRecords([])
  }

  function handleFinish() {
    const avg = records.length
      ? Math.round(records.reduce((a, b) => a + b.ms, 0) / records.length)
      : 0
    onComplete(avg)
    onBack()
  }

  // ── Métricas calculadas ─────────────────────────────────
  const avg = records.length
    ? Math.round(records.reduce((a, b) => a + b.ms, 0) / records.length)
    : null

  const fastest = records.length
    ? Math.min(...records.map((r) => r.ms))
    : null

  const progress = Math.round((clicked / TOTAL_TARGETS) * 100)

  return (
    <div className={styles.wrapper}>

      {/* ── Cabeçalho ──────────────────────────────────── */}
      <div className={styles.header}>
        <div className={styles.info}>
          {phase === 'playing' && (
            <>
              <span className={styles.counter}>
                <span className={styles.counterVal}>{clicked}</span>
                <span className={styles.counterOf}> / {TOTAL_TARGETS}</span>
              </span>
              <div className={styles.progressBar}>
                <div className={styles.progressFill} style={{ width: `${progress}%` }} />
              </div>
            </>
          )}
          {phase === 'idle' && (
            <p className={styles.instruction}>
              Clique nos alvos o mais rápido possível
            </p>
          )}
          {phase === 'result' && (
            <p className={styles.resultLabel}>
              Média: <span className={styles.accent}>{avg} ms</span>
            </p>
          )}
        </div>

        {avg !== null && phase === 'playing' && (
          <span className={styles.liveAvg}>avg {avg} ms</span>
        )}
      </div>

      {/* ── Arena de jogo ──────────────────────────────── */}
      <div
        ref={arenaRef}
        className={`${styles.arena} ${phase === 'playing' ? styles.arena_playing : ''}`}
        onClick={handleArenaClick}
      >
        {phase === 'idle' && (
          <div className={styles.idleContent}>
            <span className={styles.idleIcon}>🎯</span>
            <Button size="lg" onClick={handleStart}>Começar</Button>
          </div>
        )}

        {phase === 'result' && (
          <div className={styles.resultContent}>
            <p className={styles.doneLabel}>Rodada encerrada</p>
            <p className={styles.doneAvg}>{avg} <span className={styles.doneUnit}>ms</span></p>
            {bestAvg !== null && avg === bestAvg && (
              <p className={styles.newRecord}>↑ Novo recorde!</p>
            )}
          </div>
        )}

        {/* Alvo clicável */}
        {phase === 'playing' && target && (
          <button
            key={`${target.x}-${target.y}`}          // força re-mount com animação
            className={styles.target}
            style={{
              left: target.x - TARGET_RADIUS,
              top:  target.y - TARGET_RADIUS,
              width:  TARGET_RADIUS * 2,
              height: TARGET_RADIUS * 2,
            }}
            onClick={(e) => { e.stopPropagation(); handleTargetClick() }}
            aria-label="Alvo — clique!"
          />
        )}
      </div>

      {/* ── Estatísticas ───────────────────────────────── */}
      {records.length > 0 && (
        <div className={styles.stats}>
          <StatCard label="Cliques"     value={clicked} />
          <StatCard label="Média atual" value={avg}     unit="ms" />
          <StatCard label="Mais rápido" value={fastest} unit="ms" highlight />
          <StatCard label="Recorde"     value={bestAvg} unit="ms" />
        </div>
      )}

      {/* ── Ações ──────────────────────────────────────── */}
      <div className={styles.actions}>
        <Button variant="ghost" size="sm" onClick={onBack}>← Voltar</Button>
        {phase === 'result' && (
          <>
            <Button variant="ghost" size="sm" onClick={handleReset}>Reiniciar</Button>
            <Button size="sm" onClick={handleFinish}>Salvar resultado</Button>
          </>
        )}
      </div>

    </div>
  )
}