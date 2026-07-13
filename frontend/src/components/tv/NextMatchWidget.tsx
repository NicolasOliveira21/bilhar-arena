interface NextMatchWidgetProps {
  match: {
    playerA?: string
    playerB?: string
    roundName?: string
  } | null
}

export default function NextMatchWidget({ match }: NextMatchWidgetProps) {
  if (!match) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="text-5xl font-title text-muted mb-6">PROXIMA PARTIDA</div>
          <div className="text-3xl text-muted">Aguardando definicao</div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center justify-center h-full px-12">
      <div className="text-5xl font-title text-neon2 mb-8 uppercase tracking-widest">
        Proxima Partida
      </div>

      {match.roundName && (
        <div className="text-3xl text-muted mb-12 font-body uppercase tracking-widest">
          {match.roundName}
        </div>
      )}

      <div className="flex items-center justify-center gap-16 w-full max-w-5xl">
        <div className="flex-1 text-right">
          <div className="text-7xl font-title font-bold text-text">
            {match.playerA || 'A definir'}
          </div>
        </div>

        <div className="text-5xl font-title font-black text-neon px-8">VS</div>

        <div className="flex-1 text-left">
          <div className="text-7xl font-title font-bold text-text">
            {match.playerB || 'A definir'}
          </div>
        </div>
      </div>

      <div className="mt-16 text-2xl text-muted animate-pulse-neon">
        PREPARANDO...
      </div>
    </div>
  )
}
