import type { ReactNode, MouseEventHandler } from 'react'
import styles from './Button.module.css'

type Variant = 'primary' | 'ghost' | 'danger'
type Size    = 'sm' | 'md' | 'lg'

interface ButtonProps {
  children:   ReactNode
  variant?:   Variant
  size?:      Size
  disabled?:  boolean
  fullWidth?: boolean
  onClick?:   MouseEventHandler<HTMLButtonElement>
  type?:      'button' | 'submit' | 'reset'
}

export default function Button({
  children,
  variant   = 'primary',
  size      = 'md',
  disabled  = false,
  fullWidth = false,
  onClick,
  type      = 'button',
}: ButtonProps) {
  const cls = [
    styles.btn,
    styles[variant],
    styles[size],
    fullWidth ? styles.fullWidth : '',
  ].join(' ')

  return (
    <button type={type} className={cls} disabled={disabled} onClick={onClick}>
      {children}
    </button>
  )
}