import styles from './StatCard.module.css'

interface StatCardProps {
  label:      string
  value:      string | number | null | undefined
  unit?:      string
  highlight?: boolean
}

export default function StatCard({ label, value, unit, highlight = false }: StatCardProps) {
  return (
    <div className={`${styles.card} ${highlight ? styles.highlight : ''}`}>
      <span className={styles.label}>{label}</span>
      <div className={styles.valueRow}>
        <span className={styles.value}>{value ?? '—'}</span>
        {unit && <span className={styles.unit}>{unit}</span>}
      </div>
    </div>
  )
}