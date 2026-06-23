import { useState, useEffect, useRef, useCallback } from 'react'
import type { ChangeEvent, KeyboardEvent } from 'react'
import Button from '../ui/Button'
import StatCard from '../ui/StatCard'
import type { TestProps } from '../../types'
import styles from './NumbersTest.module.css'

type Phase = 'idle' | 'showing' | 'input' | 'correct' | 'wrong'

const SHOW_MS  = 1200
const PAUSE_MS = 200

export default function NumbersTest({ onComplete, onBack }: TestProps) {
  const [phase, setPhase]           = useState<Phase>('idle')
  const [sequence, setSequence]     = useState<number[]>([])
  const [currentDigit, setCurrentDigit] = useState<number | null>(null)
  const [typed, setTyped]           = useState<string>('')
  const [digitCount, setDigitCount] = useState<number>(3)
  const [bestDigits, setBestDigits] = useState<number>(0)

  const timeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([])
  const inputRef    = useRef<HTMLInputElement>(null)

  useEffect(() => () => timeoutsRef.current.forEach(clearTimeout), [])

  useEffect(() => { if (phase === 'input') inputRef.current?.focus() }, [phase])

  function push(id: ReturnType<typeof setTimeout>) { timeoutsRef.current.push(id) }
  function clearAll() { timeoutsRef.current.forEach(clearTimeout); timeoutsRef.current = [] }

  const startRound = useCallback((count: number) => {
    clearAll()
    const seq = Array.from({ length: count }, () => Math.floor(Math.random() * 10))
    setSequence(seq)
    setTyped('')
    setPhase('showing')

    seq.forEach((digit, i) => {
      push(setTimeout(() => setCurrentDigit(digit), i * (SHOW_MS + PAUSE_MS)))
      push(setTimeout(() => {
        setCurrentDigit(null)
        if (i === seq.length - 1) push(setTimeout(() => setPhase('input'), PAUSE_MS + 100))
      }, i * (SHOW_MS + PAUSE_MS) + SHOW_MS))
    })
  }, [])

  function handleStart() { setDigitCount(3); setBestDigits(0); startRound(3) }

  function handleInput(e: ChangeEvent<HTMLInputElement>) {
    setTyped(e.target.value.replace(/\D/g, ''))
  }

  function handleSubmit() {
    if (typed === sequence.join('')) {
      setPhase('correct')
      setBestDigits((p) => Math.max(p, digitCount))
      push(setTimeout(() => {
        const next = digitCount + 1
        setDigitCount(next)
        startRound(next)
      }, 800))
    } else {
      setBestDigits((p) => Math.max(p, digitCount - 1))
      setPhase('wrong')
    }
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' && typed.length === sequence.length) handleSubmit()
  }

  function handleReset() {
    clearAll()
    setPhase('idle'); setSequence([]); setCurrentDigit(null)
    setTyped(''); setDigitCount(3)
  }

  function handleFinish() { onComplete(bestDigits); onBack() }

  const statusText: Record<Phase, string> = {
    idle:    'Memorize os dígitos na ordem exibida',
    showing: `Memorize ${digitCount} dígitos`,
    input:   'Digite a sequência',
    correct: '✓ Correto!',
    wrong:   `Errado — sequência era: ${sequence.join(' ')}`,
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.statusRow}>
        <span className={`${styles.status} ${styles[`status_${phase}`]}`}>
          {statusText[phase]}
        </span>
        {bestDigits > 0 && (
          <span className={styles.badge}>{bestDigits} dígitos</span>
        )}
      </div>

      <div className={styles.arena}>
        {phase === 'idle' && (
          <div className={styles.idleContent}>
            <p className={styles.idleHint}>
              Ex: <span className={styles.accentText}>4 · 7 · 2 · 9</span>
            </p>
            <Button size="lg" onClick={handleStart}>Começar</Button>
          </div>
        )}

        {phase === 'showing' && (
          <div className={styles.digitDisplay}>
            {currentDigit !== null
              ? <span key={`${currentDigit}-${Date.now()}`} className={styles.bigDigit}>{currentDigit}</span>
              : <span className={styles.blankDigit}>·</span>
            }
            <span className={styles.progress}>
              {sequence.indexOf(currentDigit!) + 1 || ''} / {sequence.length}
            </span>
          </div>
        )}

        {phase === 'input' && (
          <div className={styles.inputArea}>
            <div className={styles.dots}>
              {sequence.map((_, i) => (
                <span key={i} className={`${styles.dot} ${typed[i] !== undefined ? styles.dot_filled : ''}`} />
              ))}
            </div>
            <input
              ref={inputRef}
              className={styles.textInput}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={sequence.length}
              value={typed}
              onChange={handleInput}
              onKeyDown={handleKeyDown}
              placeholder="Digite aqui..."
              aria-label="Digite a sequência"
            />
            {typed.length === sequence.length && (
              <Button size="md" onClick={handleSubmit}>Confirmar →</Button>
            )}
          </div>
        )}

        {phase === 'correct' && (
          <div className={styles.feedbackCorrect}>
            <span className={styles.feedbackIcon}>✓</span>
            <span className={styles.feedbackLabel}>Avançando para {digitCount + 1} dígitos</span>
          </div>
        )}

        {phase === 'wrong' && (
          <div className={styles.feedbackWrong}>
            <span className={styles.feedbackIcon}>✗</span>
            <span className={styles.wrongSeq}>{sequence.join(' · ')}</span>
            <span className={styles.wrongTyped}>Você digitou: {typed || '—'}</span>
          </div>
        )}
      </div>

      {bestDigits > 0 && (
        <div className={styles.stats}>
          <StatCard label="Nível atual" value={digitCount} unit="dígitos" />
          <StatCard label="Recorde"     value={bestDigits} unit="dígitos" highlight />
        </div>
      )}

      <div className={styles.actions}>
        <Button variant="ghost" size="sm" onClick={onBack}>← Voltar</Button>
        {phase === 'wrong' && (
          <>
            <Button variant="ghost" size="sm" onClick={handleReset}>Reiniciar</Button>
            <Button size="sm" onClick={handleFinish}>Salvar resultado</Button>
          </>
        )}
      </div>
    </div>
  )
}