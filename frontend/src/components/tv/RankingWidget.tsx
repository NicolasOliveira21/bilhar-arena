interface RankingWidgetProps {
  ranking: Array<{
    nickname?: string
    city?: string
    points?: number
    wins?: number
    losses?: number
  }> | null
}

export default function RankingWidget({ ranking }: RankingWidgetProps) {
  if (!ranking || ranking.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-5xl font-title text-muted">Ranking indisponivel</div>
      </div>
    )
  }

  const medals = ['#FFD700', '#C0C0C0', '#CD7F32']

  return (
    <div className="flex flex-col items-center justify-center h-full px-12">
      <div className="text-5xl font-title text-neon mb-10 uppercase tracking-wider">
        Ranking Top 5
      </div>

      <div className="w-full max-w-4xl space-y-4">
        {ranking.map((entry, index) => (
          <div
            key={index}
            className="flex items-center justify-between bg-card/80 border border-border rounded-xl px-8 py-5"
          >
            <div className="flex items-center gap-6">
              <div
                className="w-14 h-14 rounded-full flex items-center justify-center text-3xl font-title font-black"
                style={{
                  backgroundColor: index < 3 ? medals[index] + '33' : 'rgba(90,90,122,0.3)',
                  color: index < 3 ? medals[index] : '#5a5a7a',
                  border: `2px solid ${index < 3 ? medals[index] : '#1e1e35'}`
                }}
              >
                {index + 1}
              </div>
              <div>
                <div className="text-4xl font-title font-bold text-text">
                  {entry.nickname}
                </div>
                {entry.city && (
                  <div className="text-xl text-muted font-body">{entry.city}</div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-10">
              <div className="text-center">
                <div className="text-3xl font-title font-black text-neon">{entry.points}</div>
                <div className="text-sm text-muted uppercase tracking-wider">pts</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-title font-bold text-neon2">{entry.wins}</div>
                <div className="text-sm text-muted uppercase tracking-wider">V</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-title font-bold text-danger">{entry.losses}</div>
                <div className="text-sm text-muted uppercase tracking-wider">D</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
