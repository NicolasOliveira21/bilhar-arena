import { ButtonHTMLAttributes } from 'react'

interface NeonButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'neon' | 'neon2' | 'neon3' | 'neon4' | 'danger' | 'gold' | 'warning'
  size?: 'sm' | 'md' | 'lg'
  block?: boolean
  loading?: boolean
}

const variantClasses: Record<string, string> = {
  neon: 'bg-neon/10 text-neon border-neon/30 hover:bg-neon/20 hover:shadow-neon',
  neon2: 'bg-neon2/10 text-neon2 border-neon2/30 hover:bg-neon2/20 hover:shadow-neon2',
  neon3: 'bg-neon3/10 text-neon3 border-neon3/30 hover:bg-neon3/20 hover:shadow-neon3',
  neon4: 'bg-neon4/10 text-neon4 border-neon4/30 hover:bg-neon4/20 hover:shadow-neon4',
  danger: 'bg-danger/10 text-danger border-danger/30 hover:bg-danger/20',
  gold: 'bg-gold/10 text-gold border-gold/30 hover:bg-gold/20 hover:shadow-[0_0_10px_rgba(255,215,0,0.3)]',
  warning: 'bg-amber-500/10 text-amber-400 border-amber-500/30 hover:bg-amber-500/20 hover:shadow-[0_0_10px_rgba(245,158,11,0.3)]',
}

const sizeClasses: Record<string, string> = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-8 py-3.5 text-base',
}

export default function NeonButton({
  variant = 'neon',
  size = 'md',
  block = false,
  loading = false,
  disabled,
  className = '',
  children,
  ...props
}: NeonButtonProps) {
  return (
    <button
      className={`
        relative inline-flex items-center justify-center gap-2
        font-body font-semibold tracking-wider uppercase
        border rounded-lg transition-all duration-200
        disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:shadow-none
        ${variantClasses[variant] || variantClasses.neon}
        ${sizeClasses[size] || sizeClasses.md}
        ${block ? 'w-full' : ''}
        ${className}
      `}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      )}
      {children}
    </button>
  )
}
