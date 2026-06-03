/**
 * StatusBadge — badge de status consolidado do design system.
 *
 * Centraliza todos os status inline esparramados em MatchCard, Tournaments,
 * TournamentDetail, etc. Mapeia status → cor + label automaticamente.
 *
 * Status conhecidos (em qualquer idioma — EN/PT):
 *   EM_ANDAMENTO / IN_PROGRESS → neon (verde, pulsing)
 *   ABERTO / OPEN              → neon3 (roxo)
 *   AGENDADO / SCHEDULED        → neon2 (azul)
 *   FINALIZADA / FINALIZADO / FINISHED → muted
 *   CANCELADA / CANCELADO / CANCELLED  → danger
 *   DRAFT                      → muted
 *
 * @example
 * ```tsx
 * <StatusBadge status="EM_ANDAMENTO" />
 * <StatusBadge status="OPEN" label="Aberto" />
 * <StatusBadge status="IN_PROGRESS" />
 * ```
 */

type StatusColor = 'neon' | 'neon2' | 'neon3' | 'neon4' | 'danger' | 'muted' | 'gold'

interface StatusBadgeProps {
  /** String bruta do status (ex: "EM_ANDAMENTO", "IN_PROGRESS") */
  status: string
  /** Label customizado — se omitido, usa o mapeamento interno */
  label?: string
  /** Força animação pulse — padrão: true para status "ao vivo" */
  pulse?: boolean
  /** Força a cor — se omitido, usa o mapeamento interno */
  color?: StatusColor
  className?: string
}

/* ─── Mapeamento de status → label ─── */
const STATUS_LABELS: Record<string, string> = {
  /* PT */
  EM_ANDAMENTO: 'Ao Vivo',
  FINALIZADA: 'Finalizada',
  FINALIZADO: 'Finalizado',
  CANCELADA: 'Cancelada',
  CANCELADO: 'Cancelado',
  ABERTO: 'Inscrições Abertas',
  AGENDADO: 'Agendado',
  /* EN */
  IN_PROGRESS: 'Em Andamento',
  FINISHED: 'Finalizado',
  CANCELLED: 'Cancelado',
  OPEN: 'Inscrições Abertas',
  SCHEDULED: 'Agendado',
  DRAFT: 'Rascunho',
}

/* ─── Mapeamento de status → cor ─── */
const STATUS_COLORS: Record<string, StatusColor> = {
  /* Ao vivo / Em andamento */
  EM_ANDAMENTO: 'neon',
  IN_PROGRESS: 'neon',
  /* Aberto / Inscrições */
  ABERTO: 'neon3',
  OPEN: 'neon3',
  /* Agendado */
  AGENDADO: 'neon2',
  SCHEDULED: 'neon2',
  /* Cancelado */
  CANCELADA: 'danger',
  CANCELADO: 'danger',
  CANCELLED: 'danger',
  /* Finalizado / Rascunho */
  FINALIZADA: 'muted',
  FINALIZADO: 'muted',
  FINISHED: 'muted',
  DRAFT: 'muted',
}

/* ─── Status que merecem pulse ─── */
const PULSE_STATUSES = new Set(['EM_ANDAMENTO', 'IN_PROGRESS'])

/* ─── Classes Tailwind por cor ─── */
const COLOR_CLASSES: Record<StatusColor, string> = {
  neon: 'text-bg bg-neon',
  neon2: 'text-bg bg-neon2',
  neon3: 'text-bg bg-neon3',
  neon4: 'text-bg bg-neon4',
  danger: 'text-bg bg-danger',
  gold: 'text-bg bg-gold',
  muted: 'text-muted bg-white/10',
}

/**
 * Badge de status tipográfico inline.
 *
 * Usa a família mono (JetBrains Mono) com tracking wide,
 * seguindo o padrão visual dos badges inline existentes no projeto.
 */
export default function StatusBadge({
  status,
  label,
  pulse,
  color,
  className = '',
}: StatusBadgeProps) {
  const resolvedLabel = label ?? STATUS_LABELS[status] ?? status
  const resolvedColor = color ?? STATUS_COLORS[status] ?? 'muted'
  const shouldPulse = pulse ?? PULSE_STATUSES.has(status)

  return (
    <span
      className={`
        inline-flex items-center px-2 py-0.5
        text-[10px] font-mono font-bold tracking-wider
        rounded
        ${COLOR_CLASSES[resolvedColor]}
        ${shouldPulse ? 'animate-pulse-neon' : ''}
        ${className}
      `}
    >
      {resolvedLabel}
    </span>
  )
}
