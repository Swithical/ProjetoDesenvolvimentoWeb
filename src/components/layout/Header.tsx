import styles from './Header.module.css'

/** Páginas acessíveis pela navegação do Header */
export type NavPage = 'home' | 'stats'

interface NavItem {
  id:    NavPage
  label: string
}

interface HeaderProps {
  /** Recebe qualquer string — o Header compara internamente com os ids de nav */
  activePage:  string
  onNavigate?: (page: NavPage) => void
}

const NAV_ITEMS: NavItem[] = [
  { id: 'home',  label: 'Testes' },
  { id: 'stats', label: 'Estatísticas' },
]

export default function Header({ activePage, onNavigate }: HeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <button className={styles.logo} onClick={() => onNavigate?.('home')}>
          <span className={styles.logoAccent}>{'>'}</span>
          <span className={styles.logoText}>benchlab</span>
        </button>
        <nav className={styles.nav}>
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              className={`${styles.navItem} ${activePage === item.id ? styles.active : ''}`}
              onClick={() => onNavigate?.(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </div>
    </header>
  )
}