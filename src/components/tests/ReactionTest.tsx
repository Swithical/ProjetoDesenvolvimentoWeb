import { useState, useEffect, useRef, useCallback } from 'react'
import type { KeyboardEvent, ReactElement } from 'react'
import Button from '../ui/Button'
import StatCard from '../ui/StatCard'
import type { TestProps } from '../../types'
import styles from './ReactionTest.module.css'

type Phase = 'idle' | 'waiting' | 'go' | 'toosoon' | 'result'

export default function ReactionTest({ onComplete, onBack }: TestProps) {
  const [phase, setPhase]               = useState<Phase>('idle')
  const [reactionTime, setReactionTime] = useState<number | null>(null)
  const [attempts, setAttempts]         = useState<number[]>([])
  const [bestTime, setBestTime]         = useState<number | null>(null)

  const startTimeRef = useRef<number | null>(null)
  const timerRef     = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current) }, [])

  const startWaiting = useCallback(() => {
    setPhase('waiting')
    setReactionTime(null)
    const delay = 1500 + Math.random() * 3500
    timerRef.current = setTimeout(() => {
      startTimeRef.current = Date.now()
      setPhase('go')
    }, delay)
  }, [])

  const handleClick = useCallback(() => {
    if (phase === 'idle' || phase === 'result') { startWaiting(); return }

    if (phase === 'waiting') {
      if (timerRef.current) clearTimeout(timerRef.current)
      setPhase('toosoon')
      return
    }

    if (phase === 'go') {
      const elapsed = Date.now() - (startTimeRef.current ?? Date.now())
      setReactionTime(elapsed)
      setAttempts((prev) => [...prev, elapsed])
      setBestTime((prev) => (prev === null || elapsed < prev ? elapsed : prev))
      setPhase('result')
      return
    }

    if (phase === 'toosoon') startWaiting()
  }, [phase, startWaiting])

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === ' ' || e.key === 'Enter') handleClick()
  }

  function handleFinish() {
    if (bestTime !== null) onComplete(bestTime)
    onBack()
  }

  function handleReset() {
    if (timerRef.current) clearTimeout(timerRef.current)
    setPhase('idle')
    setReactionTime(null)
    setAttempts([])
    setBestTime(null)
  }

  const avg = attempts.length
    ? Math.round(attempts.reduce((a, b) => a + b, 0) / attempts.length)
    : null

  const phaseContent: Record<Phase, ReactElement> = {
    idle: (
      <div className={styles.center}>
        <p className={styles.instruction}>
          Clique quando a tela ficar <span className={styles.greenWord}>verde</span>
        </p>
        <Button size="lg" onClick={handleClick}>Começar</Button>
      </div>
    ),
    waiting: (
      <div className={styles.center}>
        <p className={styles.waitLabel}>Aguarde...</p>
        <p className={styles.hint}>Não clique ainda!</p>
      </div>
    ),
    go: (
      <div className={styles.center}>
        <p className={styles.goLabel}>CLIQUE!</p>
      </div>
    ),
    toosoon: (
      <div className={styles.center}>
        <p className={styles.tooSoonLabel}>Cedo demais!</p>
        <p className={styles.hint}>Clique para tentar novamente</p>
      </div>
    ),
    result: (
      <div className={styles.center}>
        <p className={styles.resultLabel}>
          {reactionTime} <span className={styles.unit}>ms</span>
        </p>
        <p className={styles.hint}>Clique para tentar novamente</p>
      </div>
    ),
  }

  return (
    <div className={styles.wrapper}>
      <div
        className={`${styles.arena} ${styles[`arena_${phase}`]}`}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        role="button"
        tabIndex={0}
        aria-label="Área de teste de reação — clique quando ficar verde"
      >
        {phaseContent[phase]}
      </div>

      {attempts.length > 0 && (
        <div className={styles.stats}>
          <StatCard label="Último"     value={attempts.at(-1) ?? null} unit="ms" />
          <StatCard label="Melhor"     value={bestTime}                unit="ms" highlight />
          <StatCard label="Média"      value={avg}                     unit="ms" />
          <StatCard label="Tentativas" value={attempts.length} />
        </div>
      )}

      <div className={styles.actions}>
        <Button variant="ghost" size="sm" onClick={onBack}>← Voltar</Button>
        {attempts.length > 0 && (
          <>
            <Button variant="ghost" size="sm" onClick={handleReset}>Reiniciar</Button>
            <Button size="sm" onClick={handleFinish}>Salvar resultado</Button>
          </>
        )}
      </div>
    </div>
  )
}