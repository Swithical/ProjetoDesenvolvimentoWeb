import type { MouseEventHandler } from 'react'
import styles from './TestCard.module.css'

interface TestCardProps {
  title:       string
  description: string
  icon:        string
  category:    string
  onClick:     MouseEventHandler<HTMLButtonElement>
  bestScore?:  number | null
  scoreUnit?:  string
}

export default function TestCard({
  title, description, icon, category, onClick, bestScore, scoreUnit,
}: TestCardProps) {
  return (
    <button className={styles.card} onClick={onClick}>
      <div className={styles.header}>
        <span className={styles.icon}>{icon}</span>
        <span className={styles.category}>{category}</span>
      </div>
      <h3 className={styles.title}>{title}</h3>
      <p  className={styles.description}>{description}</p>
      {bestScore != null && (
        <div className={styles.score}>
          <span className={styles.scoreLabel}>Seu recorde</span>
          <span className={styles.scoreValue}>
            {bestScore}
            {scoreUnit && <span className={styles.scoreUnit}> {scoreUnit}</span>}
          </span>
        </div>
      )}
      <span className={styles.cta}>Iniciar →</span>
    </button>
  )
}