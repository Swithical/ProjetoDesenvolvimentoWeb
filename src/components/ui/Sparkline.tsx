import styles from './Sparkline.module.css'
 
interface SparklineProps {
  /** Valores em ordem cronológica (mais antigo → mais recente) */
  values:        number[]
  /** Se menor é melhor (reação/mira), inverte a leitura de "melhora" */
  lowerIsBetter?: boolean
  width?:        number
  height?:       number
}
 
export default function Sparkline({
  values,
  lowerIsBetter = false,
  width  = 160,
  height = 40,
}: SparklineProps) {
  if (values.length < 2) {
    return <div className={styles.empty}>dados insuficientes</div>
  }
 
  const min = Math.min(...values)
  const max = Math.max(...values)
  const range = max - min || 1   // evita divisão por zero se todos iguais
 
  // Mapeia cada valor para coordenadas SVG.
  // y invertido: valor maior fica mais em cima (y menor).
  const points = values.map((v, i) => {
    const x = (i / (values.length - 1)) * width
    const y = height - ((v - min) / range) * height
    return `${x.toFixed(1)},${y.toFixed(1)}`
  })
 
  const polyline = points.join(' ')
 
  // Compara primeiro e último para colorir a tendência
  const first = values[0]
  const last  = values[values.length - 1]
  const improved = lowerIsBetter ? last < first : last > first
  const trendColor = improved ? 'var(--accent)' : '#ff6b6b'
 
  // Ponto final destacado
  const [lastX, lastY] = points[points.length - 1].split(',').map(Number)
 
  return (
    <svg
      className={styles.svg}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
    >
      <polyline
        points={polyline}
        fill="none"
        stroke={trendColor}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={lastX} cy={lastY} r={2.5} fill={trendColor} />
    </svg>
  )
}
