import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { publicAPI } from '../services/api'

interface BracketData {
  tournamentId?: string
  tournamentName?: string
  status?: string
  totalRounds?: number
  rounds?: Record<string, any[]>
  championNickname?: string
  playerCount?: number
}

interface TournamentData {
  id?: string
  name?: string
  description?: string
  status?: string
  currentPlayers?: number
  bracket?: BracketData | null
  players?: Array<{
    id?: string
    player?: { nickname?: string; city?: string }
    seed?: number
    eliminated?: boolean
  }>
  matches?: Array<{
    id?: string
    roundName?: string
    playerA?: string
    playerB?: string
    playerAScore?: string
    playerBScore?: string
    finished?: boolean
    winner?: string
  }>
  champion?: string
}

export default function PublicTournamentPage() {
  const { id } = useParams<{ id: string }>()
  const [data, setData] = useState<TournamentData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'bracket' | 'matches' | 'players'>('bracket')

  useEffect(() => {
    if (!id) return
    setLoading(true)
    publicAPI.getPublicTournament(id)
      .then((res) => setData(res.data))
      .catch(() => setError('Torneio nao encontrado'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="text-2xl font-title text-neon animate-pulse-neon">Carregando...</div>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl font-title text-danger mb-4">Torneio nao encontrado</div>
          <Link to="/" className="text-neon hover:underline text-xl">Voltar ao inicio</Link>
        </div>
      </div>
    )
  }

  const isFinished = data.status === 'FINISHED'

  return (
    <div className="min-h-screen bg-bg">
      {/* Header */}
      <header className="glass border-b border-border sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-title text-neon tracking-wider uppercase">{data.name}</h1>
              {data.description && (
                <p className="text-sm text-muted mt-1">{data.description}</p>
              )}
            </div>
            <div className="flex items-center gap-3">
              <span className={`px-3 py-1 rounded-full text-sm font-body font-semibold ${
                isFinished ? 'bg-gold/20 text-gold' : 'bg-neon/20 text-neon'
              }`}>
                {isFinished ? 'FINALIZADO' : data.status === 'IN_PROGRESS' ? 'EM ANDAMENTO' : data.status}
              </span>
              {data.currentPlayers !== undefined && (
                <span className="text-sm text-muted">{data.currentPlayers} jogadores</span>
              )}
            </div>
          </div>

          {/* Champion banner */}
          {isFinished && data.champion && (
            <div className="mt-3 p-3 rounded-lg bg-gold/10 border border-gold/30 text-center">
              <span className="text-lg font-title text-gold">
                CAMPEAO: {data.champion}
              </span>
            </div>
          )}
        </div>
      </header>

      {/* Tab navigation */}
      <div className="max-w-4xl mx-auto px-4 mt-6">
        <div className="flex gap-2 mb-6">
          {(['bracket', 'matches', 'players'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-2 rounded-lg text-sm font-body font-semibold transition-all ${
                activeTab === tab
                  ? 'bg-neon/10 text-neon neon-border'
                  : 'text-muted hover:text-text hover:bg-white/5'
              }`}
            >
              {tab === 'bracket' ? 'Chaveamento' : tab === 'matches' ? 'Partidas' : 'Jogadores'}
            </button>
          ))}
        </div>

        {/* Bracket */}
        {activeTab === 'bracket' && (
          <div className="space-y-4 pb-8">
            {data.bracket?.rounds ? (
              Object.entries(data.bracket.rounds)
                .sort(([a], [b]) => Number(a) - Number(b))
                .map(([roundNum, matches]) => {
                  const roundName = matches[0]?.roundName || `Rodada ${Number(roundNum) + 1}`
                  return (
                    <div key={roundNum} className="glass rounded-xl p-4">
                      <h3 className="text-lg font-title text-neon2 mb-3 uppercase tracking-wider">{roundName}</h3>
                      <div className="space-y-2">
                        {matches
                          .filter((m: any) => m.playerA || m.playerB)
                          .map((match: any, idx: number) => (
                            <div key={match.id || idx} className="flex items-center justify-between bg-card/50 rounded-lg px-4 py-3">
                              <div className="flex-1">
                                <span className={`text-lg font-body ${match.finished && match.winner === match.playerA ? 'text-gold font-bold' : 'text-text'}`}>
                                  {match.playerA || '-'}
                                </span>
                              </div>
                              <div className="px-4 text-xl font-title font-bold text-neon">
                                {match.finished ? `${match.playerAScore || '0'} x ${match.playerBScore || '0'}` : 'VS'}
                              </div>
                              <div className="flex-1 text-right">
                                <span className={`text-lg font-body ${match.finished && match.winner === match.playerB ? 'text-gold font-bold' : 'text-text'}`}>
                                  {match.playerB || '-'}
                                </span>
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  )
                })
            ) : (
              <div className="glass rounded-xl p-8 text-center">
                <div className="text-xl text-muted">Chaveamento ainda nao foi gerado</div>
              </div>
            )}
          </div>
        )}

        {/* Matches */}
        {activeTab === 'matches' && (
          <div className="space-y-3 pb-8">
            {data.matches && data.matches.length > 0 ? (
              data.matches.map((match, idx) => (
                <div key={match.id || idx} className="glass rounded-xl p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <span className={`text-lg font-body ${match.finished && match.winner === match.playerA ? 'text-gold font-bold' : 'text-text'}`}>
                        {match.playerA || '-'}
                      </span>
                    </div>
                    <div className="px-4 text-center">
                      <div className="text-xs text-muted uppercase tracking-wider mb-1">{match.roundName}</div>
                      <div className="text-xl font-title font-bold text-neon">
                        {match.finished ? `${match.playerAScore || '0'} x ${match.playerBScore || '0'}` : 'VS'}
                      </div>
                    </div>
                    <div className="flex-1 text-right">
                      <span className={`text-lg font-body ${match.finished && match.winner === match.playerB ? 'text-gold font-bold' : 'text-text'}`}>
                        {match.playerB || '-'}
                      </span>
                    </div>
                  </div>
                  {match.finished && match.winner && (
                    <div className="mt-2 text-xs text-gold text-center">
                      Vencedor: {match.winner}
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="glass rounded-xl p-8 text-center">
                <div className="text-xl text-muted">Nenhuma partida registrada</div>
              </div>
            )}
          </div>
        )}

        {/* Players */}
        {activeTab === 'players' && (
          <div className="pb-8">
            {data.players && data.players.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {data.players.map((tp, idx) => (
                  <div key={tp.id || idx} className={`glass rounded-xl p-4 text-center ${
                    tp.eliminated ? 'opacity-50' : ''
                  }`}>
                    <div className="text-lg font-title font-bold text-text">
                      {tp.player?.nickname || 'Desconhecido'}
                    </div>
                    {tp.player?.city && (
                      <div className="text-xs text-muted">{tp.player.city}</div>
                    )}
                    <div className="text-xs text-muted mt-1">Seed #{tp.seed}</div>
                    {tp.eliminated && (
                      <div className="text-xs text-danger mt-1">Eliminado</div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="glass rounded-xl p-8 text-center">
                <div className="text-xl text-muted">Nenhum jogador inscrito</div>
              </div>
            )}
          </div>
        )}

        {/* Spacer for bottom */}
        <div className="h-16" />
      </div>

      {/* Footer */}
      <footer className="glass border-t border-border py-6 mt-auto">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <p className="text-sm text-muted">
            BILHAR ARENA — Acompanhe o torneio em tempo real
          </p>
        </div>
      </footer>
    </div>
  )
}
