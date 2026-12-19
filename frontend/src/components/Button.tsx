import type { ButtonHTMLAttributes } from 'react'

type Variant = 'primary' | 'secondary' | 'danger'

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-navy-800 text-white hover:bg-navy-700',
  secondary: 'border border-neutral-300 bg-white text-navy-800 hover:border-navy-300 hover:bg-navy-50',
  danger: 'bg-red-700 text-white hover:bg-red-800',
}

export function buttonStyles(variant: Variant = 'primary') {
  return `inline-flex min-h-10 items-center justify-center rounded-md px-4 py-2 text-center font-semibold whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTS[variant]}`
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
}

export function Button({ variant, className = '', type = 'button', ...props }: ButtonProps) {
  return <button type={type} className={`${buttonStyles(variant)} ${className}`} {...props} />
}