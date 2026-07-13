interface BracketViewerProps {
  bracket: {
    rounds?: Record<string, Array<{
      id?: string
      playerA?: string
      playerB?: string
      playerAScore?: string
      playerBScore?: string
      roundName?: string
      finished?: boolean
    }>>
    totalRounds?: number
  } | null
}

export default function BracketViewer({ bracket }: BracketViewerProps) {
  if (!bracket?.rounds || Object.keys(bracket.rounds).length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-5xl font-title text-muted">Chaveamento indisponivel</div>
      </div>
    )
  }

  const rounds = Object.entries(bracket.rounds) as [string, Array<any>][]
  const maxMatches = Math.max(...rounds.map(([, matches]) => matches.length))
  // Calculate if we need a condensed view
  const needsCondensed = rounds.length > 4 || maxMatches > 4

  return (
    <div className="flex flex-col h-full px-8 py-6">
      <div className="text-4xl font-title text-neon mb-6 text-center uppercase tracking-wider">
        Chaveamento
      </div>
      <div className="flex-1 flex items-center justify-center overflow-hidden">
        <div className={`flex gap-4 ${needsCondensed ? 'overflow-x-auto' : ''} justify-center items-center w-full`}>
          {rounds
            .sort(([a], [b]) => Number(a) - Number(b))
            .map(([roundNum, matches]) => {
              const roundIndex = Number(roundNum)
              const roundName = matches[0]?.roundName || `Rodada ${roundIndex + 1}`
              const matchHeight = needsCondensed ? 'min-h-[60px]' : 'min-h-[80px]'
              const playerFont = needsCondensed ? 'text-xl' : 'text-2xl'
              const scoreFont = needsCondensed ? 'text-xl' : 'text-2xl'

              return (
                <div key={roundNum} className="flex flex-col items-center min-w-[200px]">
                  <div className="text-lg font-title text-neon2 mb-3 uppercase tracking-wider text-center">
                    {roundName}
                  </div>
                  <div className="flex flex-col gap-3 items-center">
                    {matches
                      .filter((m: any) => m.playerA || m.playerB)
                      .map((match: any, idx: number) => (
                        <div
                          key={match.id || idx}
                          className={`${matchHeight} bg-card/80 border border-border rounded-lg px-4 py-2 w-full min-w-[180px] flex flex-col justify-center`}
                        >
                          <div className={`flex items-center justify-between gap-2 ${playerFont} font-body ${match.finished && match.winner === match.playerA ? 'text-gold' : 'text-text'}`}>
                            <span className="truncate">{match.playerA || '-'}</span>
                            <span className={`${scoreFont} font-title font-bold ${match.finished ? 'text-neon' : 'text-muted'}`}>
                              {match.finished ? match.playerAScore || '0' : ''}
                            </span>
                          </div>
                          <div className={`flex items-center justify-between gap-2 ${playerFont} font-body ${match.finished && match.winner === match.playerB ? 'text-gold' : 'text-text'}`}>
                            <span className="truncate">{match.playerB || '-'}</span>
                            <span className={`${scoreFont} font-title font-bold ${match.finished ? 'text-neon2' : 'text-muted'}`}>
                              {match.finished ? match.playerBScore || '0' : ''}
                            </span>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )
            })}
        </div>
      </div>
    </div>
  )
}
