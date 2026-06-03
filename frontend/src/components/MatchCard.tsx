import { Link } from 'react-router-dom'
import GlassCard from './GlassCard'

interface MatchSummary {
  id: number
  player1Name: string
  player2Name: string
  score1: number
  score2: number
  status: string
  mode?: string
  createdAt: string
  winnerName?: string
}

interface MatchCardProps {
  match: MatchSummary
}

export default function MatchCard({ match }: MatchCardProps) {
  const statusColors: Record<string, string> = {
    EM_ANDAMENTO: 'border-l-neon',
    FINALIZADA: 'border-l-muted',
    CANCELADA: 'border-l-danger',
  }

  const statusLabels: Record<string, string> = {
    EM_ANDAMENTO: 'Ao Vivo',
    FINALIZADA: 'Finalizada',
    CANCELADA: 'Cancelada',
  }

  const borderColor = statusColors[match.status] || 'border-l-border'
  const isLive = match.status === 'EM_ANDAMENTO'

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr)
    return d.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <Link to={`/matches/${match.id}`}>
      <GlassCard
        className={`border-l-4 ${borderColor} hover:border-l-neon transition-all`}
        hover
      >
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              {isLive && (
                <span className="px-2 py-0.5 text-[10px] font-mono font-bold text-bg bg-neon rounded animate-pulse-neon">
                  LIVE
                </span>
              )}
              <span className="text-xs text-muted font-mono">{formatDate(match.createdAt)}</span>
              {match.mode && (
                <span className="text-xs text-muted/50 font-body">{match.mode}</span>
              )}
            </div>
            <div className="flex items-center gap-4">
              {/* Player 1 */}
              <div className="flex-1 text-right">
                <p className={`font-body font-semibold text-sm ${match.score1 > match.score2 ? 'text-neon' : 'text-text'}`}>
                  {match.player1Name}
                </p>
              </div>
              {/* Score */}
              <div className="flex items-center gap-2 px-4">
                <span className={`font-mono text-2xl font-bold ${match.score1 > match.score2 ? 'text-neon' : 'text-text'}`}>
                  {match.score1}
                </span>
                <span className="text-muted font-mono text-sm">x</span>
                <span className={`font-mono text-2xl font-bold ${match.score2 > match.score1 ? 'text-neon' : 'text-text'}`}>
                  {match.score2}
                </span>
              </div>
              {/* Player 2 */}
              <div className="flex-1 text-left">
                <p className={`font-body font-semibold text-sm ${match.score2 > match.score1 ? 'text-neon' : 'text-text'}`}>
                  {match.player2Name}
                </p>
              </div>
            </div>
          </div>
          <div className="ml-4">
            <svg className="w-5 h-5 text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </div>
      </GlassCard>
    </Link>
  )
}
