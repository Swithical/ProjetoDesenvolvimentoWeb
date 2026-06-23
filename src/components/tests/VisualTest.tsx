import { useState, useEffect, useRef, useCallback } from 'react'
import Button from '../ui/Button'
import StatCard from '../ui/StatCard'
import type { TestProps } from '../../types'
import styles from './VisualTest.module.css'

type Phase = 'idle' | 'memorize' | 'recall' | 'feedback' | 'gameover'

const GRID_COLS   = 5
const GRID_ROWS   = 5
const TOTAL_CELLS = GRID_COLS * GRID_ROWS
const SHOW_MS     = 2000

export default function VisualTest({ onComplete, onBack }: TestProps) {
  const [phase, setPhase]             = useState<Phase>('idle')
  const [targetCells, setTargetCells] = useState<Set<number>>(new Set())
  const [selected, setSelected]       = useState<Set<number>>(new Set())
  const [cellCount, setCellCount]     = useState<number>(3)
  const [score, setScore]             = useState<number>(0)
  const [bestScore, setBestScore]     = useState<number>(0)
  const [countdown, setCountdown]     = useState<number | null>(null)

  const timerRef     = useRef<ReturnType<typeof setTimeout>  | null>(null)
  const intervalRef  = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => () => {
    if (timerRef.current)    clearTimeout(timerRef.current)
    if (intervalRef.current) clearInterval(intervalRef.current)
  }, [])

  const startRound = useCallback((count: number) => {
    const cells = new Set<number>()
    while (cells.size < count) cells.add(Math.floor(Math.random() * TOTAL_CELLS))
    setTargetCells(cells)
    setSelected(new Set())
    setPhase('memorize')
    setCountdown(SHOW_MS)

    intervalRef.current = setInterval(() => {
      setCountdown((p) => {
        if (p === null || p <= 100) { clearInterval(intervalRef.current!); return 0 }
        return p - 100
      })
    }, 100)

    timerRef.current = setTimeout(() => {
      setPhase('recall')
      setCountdown(null)
    }, SHOW_MS)
  }, [])

  function handleStart() { setCellCount(3); setScore(0); startRound(3) }

  function handleCellClick(idx: number) {
    if (phase !== 'recall') return
    setSelected((prev) => {
      const next = new Set(prev)
      next.has(idx) ? next.delete(idx) : next.add(idx)
      return next
    })
  }

  function handleConfirm() {
    if (phase !== 'recall') return
    let hits = 0
    targetCells.forEach((c) => { if (selected.has(c)) hits++ })
    const perfect = hits === targetCells.size && selected.size === targetCells.size
    const newScore = score + hits
    setScore(newScore)
    setPhase('feedback')

    setTimeout(() => {
      if (perfect && cellCount + 1 <= TOTAL_CELLS) {
        const next = cellCount + 1
        setCellCount(next)
        startRound(next)
      } else {
        setBestScore((p) => Math.max(p, newScore))
        setPhase('gameover')
      }
    }, 1200)
  }

  function handleReset() {
    if (timerRef.current)    clearTimeout(timerRef.current)
    if (intervalRef.current) clearInterval(intervalRef.current)
    setPhase('idle'); setTargetCells(new Set()); setSelected(new Set())
    setCellCount(3); setScore(0); setCountdown(null)
  }

  function handleFinish() { onComplete(bestScore); onBack() }

  function getCellState(idx: number): 'default' | 'target' | 'selected' | 'correct' | 'missed' | 'wrong' {
    if (phase === 'memorize') return targetCells.has(idx) ? 'target'   : 'default'
    if (phase === 'recall')   return selected.has(idx)   ? 'selected' : 'default'
    if (phase === 'feedback') {
      if (targetCells.has(idx) && selected.has(idx)) return 'correct'
      if (targetCells.has(idx))                       return 'missed'
      if (selected.has(idx))                          return 'wrong'
    }
    return 'default'
  }

  const statusText: Record<Phase, string> = {
    idle:     'Memorize os quadrados destacados',
    memorize: `Memorize ${cellCount} posições`,
    recall:   'Selecione as posições que viu',
    feedback: 'Verificando...',
    gameover: `Fim de jogo — ${score} acertos`,
  }

  const showConfirm = phase === 'recall' && selected.size === cellCount

  return (
    <div className={styles.wrapper}>
      <div className={styles.statusRow}>
        <span className={`${styles.status} ${styles[`status_${phase}`]}`}>
          {statusText[phase]}
        </span>
        {countdown !== null && (
          <span className={styles.countdown}>{(countdown / 1000).toFixed(1)}s</span>
        )}
        {phase === 'recall' && (
          <span className={styles.selectInfo}>{selected.size}/{cellCount} selecionados</span>
        )}
      </div>

      <div className={styles.grid} style={{ '--cols': GRID_COLS } as React.CSSProperties}>
        {Array.from({ length: TOTAL_CELLS }, (_, i) => {
          const state = getCellState(i)
          return (
            <button
              key={i}
              className={`${styles.cell} ${styles[`cell_${state}`]}`}
              onClick={() => handleCellClick(i)}
              disabled={phase !== 'recall'}
              aria-label={`Célula ${i + 1}`}
            />
          )
        })}
      </div>

      {score > 0 && (
        <div className={styles.stats}>
          <StatCard label="Acertos"          value={score} />
          <StatCard label="Células / rodada" value={cellCount} />
          <StatCard label="Recorde"          value={bestScore} unit="acertos" highlight />
        </div>
      )}

      <div className={styles.actions}>
        <Button variant="ghost" size="sm" onClick={onBack}>← Voltar</Button>
        {phase === 'idle'     && <Button size="sm" onClick={handleStart}>Começar</Button>}
        {showConfirm          && <Button size="sm" onClick={handleConfirm}>Confirmar →</Button>}
        {phase === 'gameover' && (
          <>
            <Button variant="ghost" size="sm" onClick={handleReset}>Reiniciar</Button>
            <Button size="sm" onClick={handleFinish}>Salvar resultado</Button>
          </>
        )}
      </div>
    </div>
  )
}