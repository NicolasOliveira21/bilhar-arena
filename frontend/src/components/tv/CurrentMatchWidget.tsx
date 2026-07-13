interface CurrentMatchWidgetProps {
  match: {
    playerA?: string
    playerB?: string
    playerAScore?: string
    playerBScore?: string
    roundName?: string
    finished?: boolean
    winner?: string
  } | null
  tournamentName?: string
}

export default function CurrentMatchWidget({ match, tournamentName }: CurrentMatchWidgetProps) {
  if (!match || (!match.playerA && !match.playerB)) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="text-6xl font-title text-muted mb-6">AGUARDANDO</div>
          <div className="text-3xl text-muted">Nenhuma partida em andamento</div>
        </div>
      </div>
    )
  }

  const isFinished = match.finished
  const scoreA = match.playerAScore || '0'
  const scoreB = match.playerBScore || '0'

  return (
    <div className="flex flex-col items-center justify-center h-full px-12">
      {/* Tournament Name */}
      <div className="text-4xl font-title text-neon mb-8 tracking-wider uppercase">
        {tournamentName}
      </div>

      {/* Round Name */}
      <div className="text-2xl text-neon2 mb-10 font-body uppercase tracking-widest">
        {match.roundName || 'Partida'}
      </div>

      {/* Match */}
      <div className="flex items-center justify-center gap-16 w-full max-w-6xl">
        {/* Player A */}
        <div className="flex-1 text-right">
          <div className={`text-7xl font-title font-bold mb-4 ${isFinished && match.winner === match.playerA ? 'text-gold' : 'text-text'}`}>
            {match.playerA}
          </div>
          <div className="text-8xl font-title font-black text-neon">
            {scoreA}
          </div>
        </div>

        {/* VS */}
        <div className="text-6xl font-title font-black text-muted px-8">VS</div>

        {/* Player B */}
        <div className="flex-1 text-left">
          <div className={`text-7xl font-title font-bold mb-4 ${isFinished && match.winner === match.playerB ? 'text-gold' : 'text-text'}`}>
            {match.playerB}
          </div>
          <div className="text-8xl font-title font-black text-neon2">
            {scoreB}
          </div>
        </div>
      </div>

      {/* Status */}
      {isFinished && match.winner && (
        <div className="mt-12 text-4xl text-gold font-title animate-pulse-neon">
          VENCEDOR: {match.winner}
        </div>
      )}
    </div>
  )
}
