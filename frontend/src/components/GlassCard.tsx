interface GlassCardProps {
  children: React.ReactNode
  className?: string
  glow?: 'neon' | 'neon2' | 'neon3' | 'neon4' | 'gold' | 'none'
  hover?: boolean
  onClick?: () => void
}

const glowClasses: Record<string, string> = {
  neon: 'hover:border-neon/30',
  neon2: 'hover:border-neon2/30',
  neon3: 'hover:border-neon3/30',
  neon4: 'hover:border-neon4/30',
  gold: 'hover:border-gold/30',
  none: '',
}

export default function GlassCard({
  children,
  className = '',
  glow = 'none',
  hover = false,
  onClick,
}: GlassCardProps) {
  return (
    <div
      onClick={onClick}
      className={`
        glass rounded-xl p-6 transition-all duration-200
        ${hover ? 'glass-hover cursor-pointer' : ''}
        ${glow !== 'none' ? glowClasses[glow] : ''}
        ${className}
      `}
    >
      {children}
    </div>
  )
}
