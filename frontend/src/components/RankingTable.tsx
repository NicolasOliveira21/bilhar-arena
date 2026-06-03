import GlassCard from './GlassCard'

interface RankingEntry {
  position: number
  playerId: number
  playerName: string
  points: number
  matchesPlayed: number
  wins: number
  losses: number
  winRate: number
  lastResult?: string
}

interface RankingTableProps {
  data: RankingEntry[]
  type: string
  loading?: boolean
}

export default function RankingTable({ data, type, loading }: RankingTableProps) {
  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="glass rounded-xl p-4 animate-pulse">
            <div className="h-4 bg-border rounded w-3/4" />
          </div>
        ))}
      </div>
    )
  }

  if (!data.length) {
    return (
      <GlassCard className="text-center py-12">
        <p className="text-muted font-body text-lg">Nenhum dado disponível</p>
        <p className="text-muted/50 text-sm mt-1">As estatísticas aparecerão após as primeiras partidas.</p>
      </GlassCard>
    )
  }

  const getRankBadge = (pos: number) => {
    if (pos === 1) return '🥇'
    if (pos === 2) return '🥈'
    if (pos === 3) return '🥉'
    return `#${pos}`
  }

  const getResultColor = (result?: string) => {
    if (result === 'V') return 'text-neon'
    if (result === 'D') return 'text-danger'
    return 'text-muted'
  }

  const labels: Record<string, string> = {
    GERAL: 'Ranking Geral',
    MENSAL: 'Ranking Mensal',
    TORNEIO: 'Ranking de Torneios',
  }

  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr>
              <th className="text-left">#</th>
              <th className="text-left">Jogador</th>
              <th className="text-center">Pontos</th>
              <th className="text-center">P</th>
              <th className="text-center">V</th>
              <th className="text-center">D</th>
              <th className="text-center">%</th>
              <th className="text-center">Último</th>
            </tr>
          </thead>
          <tbody>
            {data.map((entry) => (
              <tr
                key={entry.playerId}
                className="hover:bg-white/5 transition-colors cursor-pointer"
                onClick={() => window.location.href = `/players/${entry.playerId}`}
              >
                <td className="font-mono text-sm">
                  <span className={`font-bold ${entry.position <= 3 ? 'text-lg' : ''}`}>
                    {getRankBadge(entry.position)}
                  </span>
                </td>
                <td>
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-title text-sm font-bold ${
                      entry.position === 1 ? 'bg-gold/20 text-gold' :
                      entry.position === 2 ? 'bg-white/10 text-text' :
                      entry.position === 3 ? 'bg-neon4/20 text-neon4' :
                      'bg-surface text-muted'
                    }`}>
                      {entry.playerName[0]}
                    </div>
                    <span className="font-body font-semibold text-text">{entry.playerName}</span>
                  </div>
                </td>
                <td className="text-center font-mono text-neon font-bold">{entry.points}</td>
                <td className="text-center font-mono text-muted">{entry.matchesPlayed}</td>
                <td className="text-center font-mono text-neon2">{entry.wins}</td>
                <td className="text-center font-mono text-danger">{entry.losses}</td>
                <td className="text-center font-mono text-text">{entry.winRate}%</td>
                <td className="text-center">
                  <span className={`font-mono font-bold text-lg ${getResultColor(entry.lastResult)}`}>
                    {entry.lastResult || '-'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
