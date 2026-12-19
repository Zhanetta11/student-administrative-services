import type { ButtonHTMLAttributes } from 'react'

type Variant = 'primary' | 'secondary' | 'danger'

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-brand-700 text-white hover:bg-brand-800',
  secondary: 'border border-neutral-300 bg-white text-navy-800 hover:border-neutral-400 hover:bg-neutral-50',
  danger: 'bg-red-700 text-white hover:bg-red-800',
}

export function buttonStyles(variant: Variant = 'primary') {
  return `inline-flex min-h-10 items-center justify-center gap-2 rounded-md px-4 py-2 text-center font-semibold whitespace-nowrap transition-colors disabled:pointer-events-none disabled:opacity-60 [&_svg]:size-4.5 [&_svg]:shrink-0 ${VARIANTS[variant]}`
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
}

export function Button({ variant, className = '', type = 'button', ...props }: ButtonProps) {
  return <button type={type} className={`${buttonStyles(variant)} ${className}`} {...props} />
}